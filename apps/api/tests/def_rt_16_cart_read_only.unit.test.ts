import { describe, it, expect, vi, beforeEach } from 'vitest';
import { CartService } from '../src/modules/cart/cart.service';

function makeMockPrisma() {
  const client = {
    user: {
      findUnique: vi.fn(),
    },
    cart: {
      findUnique: vi.fn(),
      create: vi.fn(),
    },
    cartItem: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      findFirst: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    product: {
      findUnique: vi.fn(),
    },
    $queryRaw: vi.fn(async () => [{ id: BigInt(55) }]),
    $transaction: vi.fn(async (cb: (tx: unknown) => Promise<unknown>) => cb(client)),
  };
  return client;
}

describe('WAVE 1 — DEF-RT-16: Cart GET Read-Only Behavior', () => {
  let mockPrisma: ReturnType<typeof makeMockPrisma>;
  let service: CartService;

  beforeEach(() => {
    mockPrisma = makeMockPrisma();
    service = new CartService(mockPrisma as never);
  });

  it('guest GET with no existing cart returns empty summary and does NOT call cart.create', async () => {
    mockPrisma.cart.findUnique.mockResolvedValue(null);

    const res = await service.getCartSummary(undefined, 'guest_abc123');
    expect(res).toEqual({ items: [], totalItems: 0, subtotal: '0' });
    expect(mockPrisma.cart.findUnique).toHaveBeenCalledWith({
      where: { guestSessionId: 'guest_abc123' },
    });
    expect(mockPrisma.cart.create).not.toHaveBeenCalled();
  });

  it('guest GET with existing cart returns items and does NOT call cart.create', async () => {
    mockPrisma.cart.findUnique.mockResolvedValue({ id: 99, guestSessionId: 'guest_abc123' });
    mockPrisma.cartItem.findMany.mockResolvedValue([
      {
        id: BigInt(1),
        productId: 10,
        quantity: 2,
        product: {
          id: 10,
          categoryId: 1,
          brandId: 1,
          name: 'RAM 16GB',
          slug: 'ram-16gb',
          sku: 'RAM-16',
          price: '1000000',
          salePrice: null,
          stockQuantity: 5,
          thumbnailUrl: null,
          shortDescription: null,
          specs: null,
          isFeatured: false,
          isHot: false,
          status: 'ACTIVE',
          category: { id: 1, name: 'RAM', slug: 'ram' },
          brand: { id: 1, name: 'Corsair', slug: 'corsair' },
        },
      },
    ]);

    const res = await service.getCartSummary(undefined, 'guest_abc123');
    expect(res.totalItems).toBe(2);
    expect(res.subtotal).toBe('2000000');
    expect(mockPrisma.cart.create).not.toHaveBeenCalled();
  });

  it('customer GET with no existing cart returns empty summary and does NOT call cart.create', async () => {
    mockPrisma.user.findUnique.mockResolvedValue({ id: 42 });
    mockPrisma.cart.findUnique.mockResolvedValue(null);

    const res = await service.getCartSummary(42, undefined);
    expect(res).toEqual({ items: [], totalItems: 0, subtotal: '0' });
    expect(mockPrisma.cart.create).not.toHaveBeenCalled();
  });

  it('customer GET with invalid user still throws 401 UNAUTHORIZED', async () => {
    mockPrisma.user.findUnique.mockResolvedValue(null);

    await expect(service.getCartSummary(999, undefined)).rejects.toMatchObject({
      statusCode: 401,
      code: 'UNAUTHORIZED',
    });
    expect(mockPrisma.cart.create).not.toHaveBeenCalled();
  });

  it('concurrent/repeated GET calls never execute cart.create', async () => {
    mockPrisma.cart.findUnique.mockResolvedValue(null);

    const results = await Promise.all([
      service.getCartSummary(undefined, 'guest_concurrent_1'),
      service.getCartSummary(undefined, 'guest_concurrent_1'),
      service.getCartSummary(undefined, 'guest_concurrent_2'),
    ]);

    expect(results).toHaveLength(3);
    expect(mockPrisma.cart.create).not.toHaveBeenCalled();
  });

  it('addItem write path creates guest cart when none exists', async () => {
    mockPrisma.product.findUnique.mockResolvedValue({
      id: 10,
      name: 'RAM 16GB',
      status: 'ACTIVE',
      stockQuantity: 10,
      price: '1000000',
      salePrice: null,
      category: { id: 1, name: 'RAM', isActive: true },
      brand: { id: 1, name: 'Corsair', isActive: true },
    });
    mockPrisma.cart.findUnique
      .mockResolvedValueOnce(null)
      .mockResolvedValue({ id: 55, guestSessionId: 'guest_write' });
    mockPrisma.cart.create.mockResolvedValue({ id: 55, guestSessionId: 'guest_write' });
    mockPrisma.cartItem.findUnique.mockResolvedValue(null);
    mockPrisma.cartItem.create.mockResolvedValue({ id: BigInt(1) });
    mockPrisma.cartItem.findMany.mockResolvedValue([]);

    await service.addItem({
      guestSessionId: 'guest_write',
      productId: 10,
      quantity: 1,
    });
    expect(mockPrisma.cart.create).toHaveBeenCalledTimes(1);
  });
});
