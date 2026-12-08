import { CatalogService } from '../../src/modules/catalog/catalog.service';
import { TenantContext, ProductMode, ProductStatus } from '@simply/types';

describe('Bulk Product Import Local Media & Updates (Unit Tests)', () => {
  const tenant: TenantContext = {
    tenantId: 'tenant-1',
    storeId: 'store-1',
  };

  function createMocks() {
    const prisma: any = {
      subscription: {
        findFirst: jest.fn().mockResolvedValue({
          plan: { name: 'Growth', bulkImportAllowed: true, maxProducts: 10 },
        }),
      },
      product: {
        count: jest.fn().mockResolvedValue(2),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'prod-new-1', name: 'Assam Chai' }),
        update: jest.fn().mockResolvedValue({ id: 'prod-existing-1' }),
      },
      category: {
        findMany: jest.fn().mockResolvedValue([]),
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'cat-1' }),
      },
      productVariant: {
        findFirst: jest.fn().mockResolvedValue(null),
        create: jest.fn().mockResolvedValue({ id: 'var-new-1', sku: 'TEA-001' }),
        update: jest.fn().mockResolvedValue({ id: 'var-existing-1' }),
      },
      inventory: {
        create: jest.fn().mockResolvedValue({}),
        upsert: jest.fn().mockResolvedValue({}),
      },
      mediaAsset: {
        findFirst: jest.fn(),
      },
      productMedia: {
        create: jest.fn().mockResolvedValue({}),
        deleteMany: jest.fn().mockResolvedValue({ count: 1 }),
      },
      auditLog: {
        create: jest.fn().mockResolvedValue({}),
      },
      $transaction: jest.fn(async (cb: any) => cb(prisma)),
    };

    const service = new CatalogService(prisma);
    return { prisma, service };
  }

  it('1. Attaches uploaded local mediaAssetIds (up to 3) to newly bulk-imported products', async () => {
    const { prisma, service } = createMocks();

    prisma.mediaAsset.findFirst
      .mockResolvedValueOnce({
        id: 'asset-1',
        storageKey: 'products/tenant-1/img1.jpg',
        publicUrl: 'http://localhost:4000/media/products/tenant-1/img1.jpg',
        mimeType: 'image/jpeg',
        sizeBytes: 20480,
        altText: 'Assam Chai Front',
      })
      .mockResolvedValueOnce({
        id: 'asset-2',
        storageKey: 'products/tenant-1/img2.png',
        publicUrl: 'http://localhost:4000/media/products/tenant-1/img2.png',
        mimeType: 'image/png',
        sizeBytes: 30480,
        altText: 'Assam Chai Back',
      });

    const res = await service.bulkImportProducts(tenant, {
      updateExisting: false,
      products: [
        {
          name: 'Assam Chai',
          sku: 'TEA-001',
          pricePaise: 34900,
          stock: 25,
          mode: ProductMode.SELL_ONLINE,
          status: ProductStatus.PUBLISHED,
          mediaAssetIds: ['asset-1', 'asset-2'],
        },
      ],
    });

    expect(res.successful).toBe(1);
    expect(res.failed).toBe(0);
    expect(prisma.mediaAsset.findFirst).toHaveBeenCalledWith({
      where: { id: 'asset-1', tenantId: 'tenant-1', storeId: 'store-1' },
    });
    expect(prisma.productMedia.create).toHaveBeenCalledTimes(2);
    expect(prisma.productMedia.create).toHaveBeenNthCalledWith(1, {
      data: expect.objectContaining({
        mediaAssetId: 'asset-1',
        publicUrl: 'http://localhost:4000/media/products/tenant-1/img1.jpg',
        sortOrder: 0,
      }),
    });
    expect(prisma.productMedia.create).toHaveBeenNthCalledWith(2, {
      data: expect.objectContaining({
        mediaAssetId: 'asset-2',
        publicUrl: 'http://localhost:4000/media/products/tenant-1/img2.png',
        sortOrder: 1,
      }),
    });
  });

  it('2. Rejects cross-tenant or missing mediaAssetIds cleanly per row', async () => {
    const { prisma, service } = createMocks();
    prisma.mediaAsset.findFirst.mockResolvedValue(null);

    const res = await service.bulkImportProducts(tenant, {
      updateExisting: false,
      products: [
        {
          name: 'Foreign Asset Tea',
          sku: 'TEA-FOREIGN',
          pricePaise: 19900,
          mediaAssetIds: ['asset-from-other-store'],
        },
      ],
    });

    expect(res.successful).toBe(0);
    expect(res.failed).toBe(1);
    expect(res.results[0].error).toContain('Uploaded product image is unavailable');
  });

  it('3. Replaces ProductMedia when updating existing SKU at full plan product quota', async () => {
    const { prisma, service } = createMocks();
    // Store is already at 10/10 maxProducts, yet updating an existing SKU should still succeed!
    prisma.product.count.mockResolvedValue(10);
    prisma.productVariant.findFirst.mockResolvedValue({
      id: 'var-existing-1',
      productId: 'prod-existing-1',
      sku: 'TEA-001',
      product: {
        description: 'Old desc',
        categoryId: null,
        minOrderQuantity: 1,
        leadTimeDays: 2,
      },
    });
    prisma.mediaAsset.findFirst.mockResolvedValue({
      id: 'asset-new',
      storageKey: 'products/tenant-1/updated.webp',
      publicUrl: 'http://localhost:4000/media/products/tenant-1/updated.webp',
      mimeType: 'image/webp',
      sizeBytes: 15000,
      altText: 'Updated Photo',
    });

    const res = await service.bulkImportProducts(tenant, {
      updateExisting: true,
      products: [
        {
          name: 'Assam Chai Updated',
          sku: 'TEA-001',
          pricePaise: 39900,
          stock: 40,
          mediaAssetIds: ['asset-new'],
        },
      ],
    });

    expect(res.successful).toBe(1);
    expect(res.results[0].action).toBe('UPDATED');
    expect(prisma.productMedia.deleteMany).toHaveBeenCalledWith({
      where: { productId: 'prod-existing-1', tenantId: 'tenant-1', storeId: 'store-1' },
    });
    expect(prisma.productMedia.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        productId: 'prod-existing-1',
        mediaAssetId: 'asset-new',
      }),
    });
  });

  it('4. Allows re-importing SKUs whose previous product was soft-deleted', async () => {
    const { prisma, service } = createMocks();
    // Active lookup returns null; stale soft-deleted variant still occupies SKU in DB
    prisma.productVariant.findFirst
      .mockResolvedValueOnce(null)
      .mockResolvedValueOnce({ id: 'var-deleted-old', sku: 'TEA-CTC-001' });

    const res = await service.bulkImportProducts(tenant, {
      updateExisting: false,
      products: [
        {
          name: 'Assam CTC Golden Chai',
          sku: 'TEA-CTC-001',
          pricePaise: 34900,
          stock: 50,
        },
      ],
    });

    expect(res.successful).toBe(1);
    expect(res.skipped).toBe(0);
    expect(prisma.productVariant.update).toHaveBeenCalledWith({
      where: { id: 'var-deleted-old' },
      data: { sku: expect.stringMatching(/^TEA-CTC-001__deleted_/) },
    });
    expect(prisma.product.create).toHaveBeenCalledTimes(1);
  });
});
