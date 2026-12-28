import { describe, expect, it } from 'vitest';
import express from 'express';
import request from 'supertest';
import jwt from 'jsonwebtoken';
import { createAdminRouter } from '../src/modules/admin/admin.routes.js';
import type { AdminController } from '../src/modules/admin/admin.controller.js';
import { getEnv } from '../src/config/env.js';

function makeToken(role: 'ADMIN' | 'STAFF' | 'CUSTOMER', sub = 1) {
  return jwt.sign({ sub, email: `${role.toLowerCase()}@nexora.io.vn`, role }, getEnv().AUTH_SECRET, {
    expiresIn: '1h',
  });
}

function buildTestApp() {
  const ok = (_req: express.Request, res: express.Response) => {
    res.status(200).json({ success: true, data: {} });
  };
  const stubController = {
    getDashboardSummary: ok,
    getProducts: ok,
    createProduct: ok,
    updateProduct: ok,
    deleteProduct: ok,
    generateProductDescription: ok,
    getCategories: ok,
    createCategory: ok,
    updateCategory: ok,
    deleteCategory: ok,
    generateCategoryAi: ok,
    getOrders: ok,
    getOrderDetail: ok,
    updateOrderStatus: ok,
    getInventoryLogs: ok,
    adjustStock: ok,
    getCoupons: ok,
    createCoupon: ok,
    updateCoupon: ok,
    deleteCoupon: ok,
    toggleCouponStatus: ok,
    getFlashSales: ok,
    createFlashSale: ok,
    updateFlashSale: ok,
    deleteFlashSale: ok,
    toggleFlashSaleStatus: ok,
    getBanners: ok,
    createBanner: ok,
    updateBanner: ok,
    deleteBanner: ok,
    toggleBannerStatus: ok,
    getPosts: ok,
    createPost: ok,
    updatePost: ok,
    deletePost: ok,
    togglePostStatus: ok,
    getBrands: ok,
    createBrand: ok,
    updateBrand: ok,
    deleteBrand: ok,
    getUsers: ok,
    toggleUserStatus: ok,
    changeUserRole: ok,
    getReviews: ok,
    updateReviewStatus: ok,
    deleteReview: ok,
    getReturns: ok,
    getReturnDetail: ok,
    updateReturnStatus: ok,
    getStoreSettings: ok,
    updateStoreSettings: ok,
    getAuditLogs: ok,
  } as unknown as AdminController;

  const app = express();
  app.use(express.json());
  app.use('/api/v1/admin', createAdminRouter(stubController));
  return app;
}

describe('WP-RBAC-01: ADMIN read-only & STAFF operational enforcement', () => {
  const app = buildTestApp();
  const adminToken = makeToken('ADMIN', 1);
  const staffToken = makeToken('STAFF', 2);
  const customerToken = makeToken('CUSTOMER', 3);

  it('allows ADMIN GET requests across business data and audit logs', async () => {
    for (const path of ['/products', '/orders', '/returns', '/users', '/settings', '/audit-logs']) {
      const res = await request(app)
        .get(`/api/v1/admin${path}`)
        .set('Authorization', `Bearer ${adminToken}`);
      expect(res.status).toBe(200);
    }
  });

  it('denies ADMIN all POST/PUT/PATCH/DELETE mutations with 403 ADMIN_READ_ONLY', async () => {
    const mutations: [string, string][] = [
      ['post', '/products'],
      ['put', '/products/1'],
      ['delete', '/products/1'],
      ['patch', '/orders/1/status'],
      ['post', '/inventory/adjust'],
      ['patch', '/returns/1/status'],
      ['put', '/settings'],
      ['patch', '/users/3/role'],
      ['patch', '/users/3/toggle'],
    ];
    for (const [method, path] of mutations) {
      const req = request(app) as unknown as Record<
        string,
        (url: string) => request.Test
      >;
      const res = await req[method](`/api/v1/admin${path}`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({});
      expect(res.status).toBe(403);
      expect(res.body.error.code).toBe('ADMIN_READ_ONLY');
    }
  });

  it('allows STAFF operational mutations while still denying ADMIN-only settings/role/audit', async () => {
    expect(
      (
        await request(app)
          .post('/api/v1/admin/products')
          .set('Authorization', `Bearer ${staffToken}`)
          .send({})
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .patch('/api/v1/admin/orders/1/status')
          .set('Authorization', `Bearer ${staffToken}`)
          .send({})
      ).status,
    ).toBe(200);
    expect(
      (
        await request(app)
          .patch('/api/v1/admin/users/3/role')
          .set('Authorization', `Bearer ${staffToken}`)
          .send({})
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .put('/api/v1/admin/settings')
          .set('Authorization', `Bearer ${staffToken}`)
          .send({})
      ).status,
    ).toBe(403);
    expect(
      (
        await request(app)
          .get('/api/v1/admin/audit-logs')
          .set('Authorization', `Bearer ${staffToken}`)
      ).status,
    ).toBe(403);
  });

  it('blocks CUSTOMER (403) and unauthenticated GUEST (401)', async () => {
    expect((await request(app).get('/api/v1/admin/products')).status).toBe(401);
    expect(
      (
        await request(app)
          .get('/api/v1/admin/products')
          .set('Authorization', `Bearer ${customerToken}`)
      ).status,
    ).toBe(403);
  });
});
