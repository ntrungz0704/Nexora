import { describe, it, expect, vi, beforeEach } from 'vitest';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import type { PrismaClient } from '@prisma/client';

process.env.NODE_ENV ??= 'test';
process.env.DATABASE_URL ??= 'mysql://test:test@127.0.0.1:3306/nexora_unit_test';
process.env.AUTH_SECRET ??= 'unit-test-auth-secret-minimum-32-characters-long';

import { recordAuditLog } from '../src/common/audit.js';
import { AppError } from '../src/common/errors.js';
import { getEnv } from '../src/config/env.js';
import { errorHandler } from '../src/middleware/errorHandler.js';
import { AdminService } from '../src/modules/admin/admin.service.js';
import { AdminController } from '../src/modules/admin/admin.controller.js';
import { createAdminRouter } from '../src/modules/admin/admin.routes.js';

function signToken(sub: number, role: 'CUSTOMER' | 'STAFF' | 'ADMIN'): string {
  return jwt.sign(
    { sub, email: `${role.toLowerCase()}@nexora.local`, role },
    getEnv().AUTH_SECRET,
    {
      expiresIn: '1h',
    },
  );
}

describe('recordAuditLog helper (unit)', () => {
  it('serializes BigInt/Date values and redacts sensitive metadata keys', async () => {
    const createMock = vi.fn().mockResolvedValue({ id: 1n });
    const db = { auditLog: { create: createMock } };
    const createdAt = new Date('2026-12-24T12:00:00.000Z');

    await recordAuditLog(db, {
      actorId: 7,
      action: 'ORDER_STATUS_UPDATED',
      entityType: 'ORDER',
      entityId: 9007199254740993n,
      metadata: {
        orderId: 9007199254740993n,
        updatedAt: createdAt,
        password: 'plain-password',
        passwordHash: 'hash',
        accessToken: 'jwt-value',
        apiSecret: 'secret-value',
        authorization: 'Bearer abc',
        cookie: 'sid=xyz',
        nested: {
          note: 'ok',
          token: 'nested-secret',
        },
      },
    });

    expect(createMock).toHaveBeenCalledTimes(1);
    expect(createMock).toHaveBeenCalledWith({
      data: {
        actorId: 7,
        action: 'ORDER_STATUS_UPDATED',
        entityType: 'ORDER',
        entityId: '9007199254740993',
        metadata: {
          orderId: '9007199254740993',
          updatedAt: '2026-12-24T12:00:00.000Z',
          password: '[REDACTED]',
          passwordHash: '[REDACTED]',
          accessToken: '[REDACTED]',
          apiSecret: '[REDACTED]',
          authorization: '[REDACTED]',
          cookie: '[REDACTED]',
          nested: {
            note: 'ok',
            token: '[REDACTED]',
          },
        },
      },
    });
  });

  it('swallows DB write errors so primary operations never fail', async () => {
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const db = { auditLog: { create: vi.fn().mockRejectedValue(new Error('DB write failed')) } };

    await expect(
      recordAuditLog(db, {
        actorId: 1,
        action: 'PRODUCT_UPDATED',
        entityType: 'PRODUCT',
        entityId: 42,
      }),
    ).resolves.toBeUndefined();

    expect(consoleSpy).toHaveBeenCalledWith('[Nexora AuditLog Error]', 'DB write failed');
    consoleSpy.mockRestore();
  });
});

describe('AdminService store_settings & audit_logs (unit)', () => {
  const sampleDate = new Date('2026-12-24T14:00:00.000Z');

  let mockDb: {
    storeSetting: { findMany: ReturnType<typeof vi.fn>; upsert: ReturnType<typeof vi.fn> };
    auditLog: {
      create: ReturnType<typeof vi.fn>;
      findMany: ReturnType<typeof vi.fn>;
      count: ReturnType<typeof vi.fn>;
    };
    product: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    inventoryLog: { create: ReturnType<typeof vi.fn> };
    user: { findUnique: ReturnType<typeof vi.fn>; update: ReturnType<typeof vi.fn> };
    $transaction: ReturnType<typeof vi.fn>;
  };

  let service: AdminService;

  beforeEach(() => {
    mockDb = {
      storeSetting: {
        findMany: vi.fn(),
        upsert: vi.fn(),
      },
      auditLog: {
        create: vi.fn().mockResolvedValue({ id: 100n }),
        findMany: vi.fn(),
        count: vi.fn(),
      },
      product: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      inventoryLog: {
        create: vi.fn(),
      },
      user: {
        findUnique: vi.fn(),
        update: vi.fn(),
      },
      $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(mockDb)),
    };
    service = new AdminService(mockDb as unknown as PrismaClient);
  });

  it('returns sorted store settings DTOs with ISO timestamps', async () => {
    mockDb.storeSetting.findMany.mockResolvedValue([
      {
        id: 1,
        settingKey: 'store.email',
        settingValue: 'hotro@nexora.vn',
        description: 'Email',
        updatedAt: sampleDate,
      },
      {
        id: 2,
        settingKey: 'store.name',
        settingValue: 'Nexora Tech Store',
        description: 'Name',
        updatedAt: sampleDate,
      },
    ]);

    const result = await service.getStoreSettings();

    expect(mockDb.storeSetting.findMany).toHaveBeenCalledWith({ orderBy: { settingKey: 'asc' } });
    expect(result).toEqual([
      {
        id: 1,
        settingKey: 'store.email',
        settingValue: 'hotro@nexora.vn',
        description: 'Email',
        updatedAt: '2026-12-24T14:00:00.000Z',
      },
      {
        id: 2,
        settingKey: 'store.name',
        settingValue: 'Nexora Tech Store',
        description: 'Name',
        updatedAt: '2026-12-24T14:00:00.000Z',
      },
    ]);
  });

  it('upserts settings inside a transaction and records STORE_SETTINGS_UPDATED audit log', async () => {
    mockDb.storeSetting.upsert.mockResolvedValue({});
    mockDb.storeSetting.findMany.mockResolvedValue([
      {
        id: 1,
        settingKey: 'store.hotline',
        settingValue: '1900 9999',
        description: 'Hotline moi',
        updatedAt: sampleDate,
      },
    ]);

    const result = await service.updateStoreSettings(
      {
        settings: [
          { settingKey: 'store.hotline', settingValue: '1800 0000' },
          {
            settingKey: 'store.hotline',
            settingValue: '1900 9999',
            description: 'Hotline moi',
          },
        ],
      },
      9,
    );

    expect(mockDb.$transaction).toHaveBeenCalledTimes(1);
    expect(mockDb.storeSetting.upsert).toHaveBeenCalledTimes(1);
    expect(mockDb.storeSetting.upsert).toHaveBeenCalledWith({
      where: { settingKey: 'store.hotline' },
      update: { settingValue: '1900 9999', description: 'Hotline moi' },
      create: {
        settingKey: 'store.hotline',
        settingValue: '1900 9999',
        description: 'Hotline moi',
      },
    });
    expect(mockDb.auditLog.create).toHaveBeenCalledWith({
      data: {
        actorId: 9,
        action: 'STORE_SETTINGS_UPDATED',
        entityType: 'STORE_SETTING',
        entityId: 'store.hotline',
        metadata: { keys: ['store.hotline'], count: 1 },
      },
    });
    expect(result[0]?.settingValue).toBe('1900 9999');
  });

  it('blocks changing store.business_model away from single-vendor', async () => {
    await expect(
      service.updateStoreSettings(
        {
          settings: [{ settingKey: 'store.business_model', settingValue: 'marketplace' }],
        },
        1,
      ),
    ).rejects.toMatchObject({
      statusCode: 400,
      code: 'IMMUTABLE_BUSINESS_MODEL',
    });
    expect(mockDb.$transaction).not.toHaveBeenCalled();
  });

  it('filters audit logs and converts BigInt id to string', async () => {
    mockDb.auditLog.findMany.mockResolvedValue([
      {
        id: 42n,
        actorId: 1,
        actor: { id: 1, email: 'admin@nexora.local', fullName: 'Admin', role: 'ADMIN' },
        action: 'USER_ROLE_CHANGED',
        entityType: 'USER',
        entityId: '15',
        metadata: { previousRole: 'CUSTOMER', newRole: 'STAFF' },
        createdAt: sampleDate,
      },
    ]);
    mockDb.auditLog.count.mockResolvedValue(1);

    const res = await service.getAuditLogs({
      action: 'USER_ROLE_CHANGED',
      entityType: 'USER',
      actorId: 1,
      from: '2026-12-01T00:00:00.000Z',
      to: '2026-12-31T23:59:59.000Z',
      limit: 10,
      offset: 0,
    });

    expect(res.total).toBe(1);
    expect(res.limit).toBe(10);
    expect(res.offset).toBe(0);
    expect(res.items[0]).toEqual({
      id: '42',
      actorId: 1,
      actor: { id: 1, email: 'admin@nexora.local', fullName: 'Admin', role: 'ADMIN' },
      action: 'USER_ROLE_CHANGED',
      entityType: 'USER',
      entityId: '15',
      metadata: { previousRole: 'CUSTOMER', newRole: 'STAFF' },
      createdAt: '2026-12-24T14:00:00.000Z',
    });
    expect(mockDb.auditLog.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: expect.objectContaining({
          action: 'USER_ROLE_CHANGED',
          entityType: 'USER',
          actorId: 1,
          createdAt: {
            gte: new Date('2026-12-01T00:00:00.000Z'),
            lte: new Date('2026-12-31T23:59:59.000Z'),
          },
        }),
        take: 10,
        skip: 0,
      }),
    );
  });

  it('throws 400 INVALID_DATE_RANGE on malformed or inverted date ranges', async () => {
    await expect(
      service.getAuditLogs({ from: 'not-a-date', limit: 20, offset: 0 }),
    ).rejects.toBeInstanceOf(AppError);
    await expect(
      service.getAuditLogs({
        from: '2026-12-31T00:00:00.000Z',
        to: '2026-12-01T00:00:00.000Z',
        limit: 20,
        offset: 0,
      }),
    ).rejects.toMatchObject({ statusCode: 400, code: 'INVALID_DATE_RANGE' });
  });

  it('writes audit logs for adjustStock, toggleUserStatus, and changeUserRole', async () => {
    mockDb.product.findUnique.mockResolvedValue({
      id: 10,
      stockQuantity: 5,
      status: 'ACTIVE',
    });
    mockDb.product.update.mockResolvedValue({
      id: 10,
      stockQuantity: 15,
      status: 'ACTIVE',
    });
    mockDb.inventoryLog.create.mockResolvedValue({ id: 1n });

    await service.adjustStock(10, 10, 'Nhap bo sung', 3);
    expect(mockDb.auditLog.create).toHaveBeenCalledWith({
      data: {
        actorId: 3,
        action: 'INVENTORY_ADJUSTED',
        entityType: 'INVENTORY',
        entityId: '10',
        metadata: {
          quantity: 10,
          reason: 'Nhap bo sung',
          balanceBefore: 5,
          balanceAfter: 15,
        },
      },
    });

    mockDb.user.findUnique.mockResolvedValue({
      id: 22,
      email: 'cust@nexora.local',
      role: 'CUSTOMER',
      status: 'ACTIVE',
    });
    mockDb.user.update.mockResolvedValue({
      id: 22,
      email: 'cust@nexora.local',
      role: 'CUSTOMER',
      status: 'INACTIVE',
    });

    await service.toggleUserStatus(22, 1, 'ADMIN');
    expect(mockDb.auditLog.create).toHaveBeenCalledWith({
      data: {
        actorId: 1,
        action: 'USER_STATUS_TOGGLED',
        entityType: 'USER',
        entityId: '22',
        metadata: { newStatus: 'INACTIVE' },
      },
    });

    mockDb.user.update.mockResolvedValue({
      id: 22,
      email: 'cust@nexora.local',
      role: 'STAFF',
      status: 'ACTIVE',
    });

    await service.changeUserRole(22, 'STAFF', 1, 'ADMIN');
    expect(mockDb.auditLog.create).toHaveBeenCalledWith({
      data: {
        actorId: 1,
        action: 'USER_ROLE_CHANGED',
        entityType: 'USER',
        entityId: '22',
        metadata: { previousRole: 'CUSTOMER', newRole: 'STAFF' },
      },
    });
  });
});

describe('Admin settings & audit-logs HTTP RBAC and validation', () => {
  const sampleSettings = [
    {
      id: 1,
      settingKey: 'store.name',
      settingValue: 'Nexora Tech Store',
      description: 'Ten cua hang',
      updatedAt: '2026-12-24T14:00:00.000Z',
    },
  ];

  const sampleAuditPage = {
    items: [
      {
        id: '10',
        actorId: 1,
        actor: { id: 1, email: 'admin@nexora.local', fullName: 'Admin', role: 'ADMIN' as const },
        action: 'STORE_SETTINGS_UPDATED',
        entityType: 'STORE_SETTING',
        entityId: 'store.name',
        metadata: { keys: ['store.name'], count: 1 },
        createdAt: '2026-12-24T14:00:00.000Z',
      },
    ],
    total: 1,
    limit: 20,
    offset: 0,
  };

  const mockService = {
    getStoreSettings: vi.fn().mockResolvedValue(sampleSettings),
    updateStoreSettings: vi.fn().mockResolvedValue(sampleSettings),
    getAuditLogs: vi.fn().mockResolvedValue(sampleAuditPage),
  };

  const app = express();
  app.use(express.json());
  app.use(
    '/api/v1/admin',
    createAdminRouter(new AdminController(mockService as unknown as AdminService)),
  );
  app.use(errorHandler);

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('rejects unauthenticated requests with 401', async () => {
    await request(app).get('/api/v1/admin/settings').expect(401);
    await request(app).put('/api/v1/admin/settings').send({ settings: [] }).expect(401);
    await request(app).get('/api/v1/admin/audit-logs').expect(401);
  });

  it('rejects CUSTOMER role with 403 on all 3 endpoints', async () => {
    const token = signToken(100, 'CUSTOMER');
    await request(app)
      .get('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
    await request(app)
      .put('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ settings: [{ settingKey: 'store.name', settingValue: 'X' }] })
      .expect(403);
    await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('allows STAFF to read settings but forbids updating settings and reading audit logs', async () => {
    const token = signToken(200, 'STAFF');
    const getRes = await request(app)
      .get('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(getRes.body.success).toBe(true);
    expect(getRes.body.data).toEqual(sampleSettings);

    await request(app)
      .put('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ settings: [{ settingKey: 'store.name', settingValue: 'Hack' }] })
      .expect(403);
    await request(app)
      .get('/api/v1/admin/audit-logs')
      .set('Authorization', `Bearer ${token}`)
      .expect(403);
  });

  it('allows ADMIN to read/update settings, validates payload, and queries audit logs', async () => {
    const token = signToken(1, 'ADMIN');

    await request(app)
      .get('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);

    const emptyRes = await request(app)
      .put('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ settings: [] })
      .expect(400);
    expect(emptyRes.body.error.code).toBe('VALIDATION_ERROR');

    const badKeyRes = await request(app)
      .put('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ settings: [{ settingKey: 'bad key!', settingValue: 'val' }] })
      .expect(400);
    expect(badKeyRes.body.error.code).toBe('VALIDATION_ERROR');

    const putRes = await request(app)
      .put('/api/v1/admin/settings')
      .set('Authorization', `Bearer ${token}`)
      .send({ settings: [{ settingKey: 'store.name', settingValue: 'Nexora Store' }] })
      .expect(200);
    expect(putRes.body.success).toBe(true);
    expect(mockService.updateStoreSettings).toHaveBeenCalledWith(
      { settings: [{ settingKey: 'store.name', settingValue: 'Nexora Store' }] },
      1,
    );

    const auditRes = await request(app)
      .get('/api/v1/admin/audit-logs?action=STORE_SETTINGS_UPDATED&limit=5&offset=0')
      .set('Authorization', `Bearer ${token}`)
      .expect(200);
    expect(auditRes.body.success).toBe(true);
    expect(mockService.getAuditLogs).toHaveBeenCalledWith({
      action: 'STORE_SETTINGS_UPDATED',
      limit: 5,
      offset: 0,
    });
  });
});
