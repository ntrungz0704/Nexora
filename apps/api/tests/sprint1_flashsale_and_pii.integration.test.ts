import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import request from 'supertest';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';
import type { Express } from 'express';
import { createApp } from '../src/app.js';
import { getEnv } from '../src/config/env.js';

const prisma = new PrismaClient();

describe('Sprint 1 Integration: Flash Sale Pricing & STAFF PII Masking (MySQL 8.4)', () => {
  let app: Express;
  let adminToken: string;
  let staffToken: string;
  let customerEmail: string;
  const customerPhone = '0912345678';

  let categoryId: number;
  let brandId: number;
  let productId: number;
  let flashSaleId: number;
  let flashSaleItemId: number;

  const createdOrderCodes: string[] = [];
  const createdUserIds: number[] = [];

  const regularPrice = 2000000;
  const flashPrice = 1500000;

  beforeAll(async () => {
    app = createApp({
      rateLimitOverrides: {
        commerceWrite: { limit: 200 },
        orderLookup: { limit: 200 },
      },
    });
    const env = getEnv();
    const ts = Date.now();
    const passwordHash = await bcrypt.hash('Password123!', 10);

    customerEmail = `s1-cust-${ts}@nexora.io.vn`;
    const customer = await prisma.user.create({
      data: {
        email: customerEmail,
        fullName: 'Sprint1 Customer',
        phone: customerPhone,
        passwordHash,
        role: 'CUSTOMER',
        status: 'ACTIVE',
      },
    });
    createdUserIds.push(customer.id);

    const staff = await prisma.user.create({
      data: {
        email: `s1-staff-${ts}@nexora.io.vn`,
        fullName: 'Sprint1 Staff',
        phone: '0987654321',
        passwordHash,
        role: 'STAFF',
        status: 'ACTIVE',
      },
    });
    createdUserIds.push(staff.id);
    staffToken = jwt.sign(
      { sub: staff.id, email: staff.email, role: staff.role },
      env.AUTH_SECRET,
      { expiresIn: '1h' },
    );

    const admin = await prisma.user.create({
      data: {
        email: `s1-admin-${ts}@nexora.io.vn`,
        fullName: 'Sprint1 Admin',
        phone: '0909090909',
        passwordHash,
        role: 'ADMIN',
        status: 'ACTIVE',
      },
    });
    createdUserIds.push(admin.id);
    adminToken = jwt.sign(
      { sub: admin.id, email: admin.email, role: admin.role },
      env.AUTH_SECRET,
      { expiresIn: '1h' },
    );

    const cat = await prisma.category.create({
      data: { name: `S1 Cat ${ts}`, slug: `s1-cat-${ts}`, isActive: true },
    });
    categoryId = cat.id;

    const brand = await prisma.brand.create({
      data: { name: `S1 Brand ${ts}`, slug: `s1-brand-${ts}`, isActive: true },
    });
    brandId = brand.id;

    const prod = await prisma.product.create({
      data: {
        categoryId,
        brandId,
        name: `S1 Flash Product ${ts}`,
        slug: `s1-flash-product-${ts}`,
        sku: `S1-SKU-${ts}`,
        price: 2500000,
        salePrice: regularPrice,
        stockQuantity: 20,
        status: 'ACTIVE',
      },
    });
    productId = prod.id;

    const now = Date.now();
    const flashSale = await prisma.flashSale.create({
      data: {
        name: `S1 Flash Sale ${ts}`,
        startTime: new Date(now - 60 * 60 * 1000),
        endTime: new Date(now + 60 * 60 * 1000),
        isActive: true,
        items: {
          create: {
            productId,
            flashSalePrice: flashPrice,
            quantityLimit: 3,
            quantitySold: 0,
            sortOrder: 1,
          },
        },
      },
      include: { items: true },
    });
    flashSaleId = flashSale.id;
    flashSaleItemId = flashSale.items[0]!.id;
  });

  afterAll(async () => {
    if (createdOrderCodes.length > 0) {
      await prisma.inventoryLog.deleteMany({
        where: { referenceId: { in: createdOrderCodes } },
      });
      await prisma.order.deleteMany({
        where: { orderCode: { in: createdOrderCodes } },
      });
    }
    if (flashSaleId) {
      await prisma.flashSaleItem.deleteMany({ where: { flashSaleId } });
      await prisma.flashSale.deleteMany({ where: { id: flashSaleId } });
    }
    if (productId) {
      await prisma.product.deleteMany({ where: { id: productId } });
    }
    if (brandId) {
      await prisma.brand.deleteMany({ where: { id: brandId } });
    }
    if (categoryId) {
      await prisma.category.deleteMany({ where: { id: categoryId } });
    }
    if (createdUserIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } });
    }
    await prisma.$disconnect();
  });

  it('uses Flash Sale price and atomically increments flash_sale_items.quantity_sold', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        customerName: 'Sprint1 Buyer',
        customerEmail,
        customerPhone,
        shippingAddress: '123 Duong Le Loi, Quan 1, TP.HCM',
        paymentMethod: 'COD',
        items: [{ productId, quantity: 2 }],
      })
      .expect(201);

    createdOrderCodes.push(res.body.data.orderCode);
    expect(Number(res.body.data.items[0].unitPrice)).toBe(flashPrice);
    expect(Number(res.body.data.subtotal)).toBe(flashPrice * 2);

    const updatedItem = await prisma.flashSaleItem.findUniqueOrThrow({
      where: { id: flashSaleItemId },
    });
    expect(updatedItem.quantitySold).toBe(2);
  });

  it('rejects order with 400 FLASH_SALE_LIMIT_EXCEEDED when qty exceeds remaining quota', async () => {
    const res = await request(app)
      .post('/api/v1/orders')
      .send({
        customerName: 'Sprint1 Buyer',
        customerEmail,
        customerPhone,
        shippingAddress: '123 Duong Le Loi, Quan 1, TP.HCM',
        paymentMethod: 'COD',
        items: [{ productId, quantity: 2 }],
      })
      .expect(400);

    expect(res.body.error.code).toBe('FLASH_SALE_LIMIT_EXCEEDED');
  });

  it('falls back to regular salePrice when Flash Sale quota is exhausted', async () => {
    const lastFlashOrder = await request(app)
      .post('/api/v1/orders')
      .send({
        customerName: 'Sprint1 Buyer',
        customerEmail,
        customerPhone,
        shippingAddress: '123 Duong Le Loi, Quan 1, TP.HCM',
        paymentMethod: 'COD',
        items: [{ productId, quantity: 1 }],
      })
      .expect(201);
    createdOrderCodes.push(lastFlashOrder.body.data.orderCode);
    expect(Number(lastFlashOrder.body.data.items[0].unitPrice)).toBe(flashPrice);

    const regularOrder = await request(app)
      .post('/api/v1/orders')
      .send({
        customerName: 'Sprint1 Buyer',
        customerEmail,
        customerPhone,
        shippingAddress: '123 Duong Le Loi, Quan 1, TP.HCM',
        paymentMethod: 'COD',
        items: [{ productId, quantity: 1 }],
      })
      .expect(201);
    createdOrderCodes.push(regularOrder.body.data.orderCode);
    expect(Number(regularOrder.body.data.items[0].unitPrice)).toBe(regularPrice);
  });

  it('masks email and phone for STAFF and returns full PII for ADMIN on GET /api/v1/admin/users', async () => {
    const staffRes = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${staffToken}`)
      .expect(200);
    const maskedUser = (staffRes.body.data as Array<{ email: string; phone: string | null }>).find(
      (u) => u.email === 's1***@nexora.io.vn' && u.phone === '091****678',
    );
    expect(maskedUser).toBeDefined();
    expect(
      (staffRes.body.data as Array<{ email: string }>).some((u) => u.email === customerEmail),
    ).toBe(false);

    const adminRes = await request(app)
      .get('/api/v1/admin/users')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
    const fullUser = (adminRes.body.data as Array<{ email: string; phone: string | null }>).find(
      (u) => u.email === customerEmail,
    );
    expect(fullUser).toBeDefined();
    expect(fullUser?.phone).toBe(customerPhone);
  });
});
