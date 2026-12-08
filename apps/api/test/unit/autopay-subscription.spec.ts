import * as crypto from 'crypto';
import { BadRequestException } from '@nestjs/common';
import { SubscriptionStatus, StoreStatus } from '@prisma/client';
import { RazorpaySubscriptionService } from '../../src/modules/subscriptions/razorpay-subscription.service';
import { SubscriptionSchedulerService } from '../../src/modules/subscriptions/subscription-scheduler.service';

describe('Autopay Subscription Lifecycle & Security (Unit Tests)', () => {
  const originalEnv = { ...process.env };

  afterEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  function createMocks() {
    const prisma: any = {
      plan: {
        findUnique: jest.fn(),
        update: jest.fn(),
      },
      subscription: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
      },
      subscriptionPayment: {
        findFirst: jest.fn(),
        create: jest.fn(),
      },
      subscriptionInvoice: {
        create: jest.fn(),
      },
      subscriptionEvent: {
        create: jest.fn(),
      },
      store: {
        updateMany: jest.fn(),
      },
      auditLog: {
        create: jest.fn(),
      },
      platformSetting: {
        findUnique: jest.fn().mockResolvedValue(null),
      },
      tenant: {
        findUnique: jest.fn().mockResolvedValue({
          id: 'tenant-1',
          name: 'Test Tenant',
          stores: [{ id: 'store-1', name: 'Aurelia Store', supportEmail: 'owner@test.com' }],
          memberships: [{ user: { fullName: 'Owner Name', email: 'owner@test.com' } }],
        }),
      },
      $transaction: jest.fn(async (cb: any) => cb(prisma)),
    };

    const subscriptionService: any = {
      activateOrRenewSubscription: jest.fn(),
      expireSubscription: jest.fn().mockResolvedValue({ id: 'sub-1', status: SubscriptionStatus.EXPIRED }),
    };

    const mailService: any = {
      sendSubscriptionAutopayEmail: jest.fn().mockResolvedValue(true),
    };

    process.env.RAZORPAY_PLATFORM_KEY_ID = 'rzp_test_dummy_key';
    process.env.RAZORPAY_PLATFORM_KEY_SECRET = 'secret_test_12345';
    process.env.NODE_ENV = 'test';

    const service = new RazorpaySubscriptionService(prisma, subscriptionService, undefined, mailService);
    const scheduler = new SubscriptionSchedulerService(prisma, subscriptionService, service);

    return { prisma, subscriptionService, mailService, service, scheduler };
  }

  it('1. Computes GST-inclusive totalPaise and syncs Razorpay Plan with tax included', async () => {
    const { prisma, service } = createMocks();
    const plan: any = {
      id: 'plan-1',
      code: 'STARTER_MONTHLY',
      name: 'Starter',
      pricePaise: 99900,
      billingCycle: 'MONTHLY',
      gstEnabled: true,
      gstPercent: 18,
      paymentType: 'ONLINE_INSTANT',
      status: 'ACTIVE',
      isPublic: true,
      razorpayPlanId: null,
    };

    expect(service.calculatePlanAmounts(plan)).toEqual({
      basePaise: 99900,
      taxPaise: 17982,
      totalPaise: 117882,
    });

    const apiSpy = jest.spyOn(service, 'callRazorpayApi').mockResolvedValue({ id: 'plan_rzp_gst' });
    prisma.plan.update.mockResolvedValue({ ...plan, razorpayPlanId: 'plan_rzp_gst' });

    const rzpPlanId = await service.syncPlanWithRazorpay(plan);
    expect(rzpPlanId).toBe('plan_rzp_gst');
    expect(apiSpy).toHaveBeenCalledWith(
      '/plans',
      'POST',
      expect.objectContaining({
        period: 'monthly',
        item: expect.objectContaining({ amount: 117882, currency: 'INR' }),
      })
    );
  });

  it('2. Supports YEARLY billing cycle (365 days) and prefers Razorpay current_end on renewal', () => {
    const { service } = createMocks();
    const base = new Date('2026-01-01T00:00:00Z');

    const yearlyEnd = service.computeNextPeriodEnd(base, 'YEARLY');
    expect(Math.round((yearlyEnd.getTime() - base.getTime()) / 86400000)).toBe(365);

    const gatewayUnix = Math.floor(new Date('2026-02-01T00:00:00Z').getTime() / 1000);
    const syncedEnd = service.computeNextPeriodEnd(base, 'MONTHLY', gatewayUnix);
    expect(syncedEnd.toISOString()).toBe('2026-02-01T00:00:00.000Z');
  });

  it('3. Blocks duplicate active Autopay on same plan & preserves existing LIVE mandate when switching plans', async () => {
    const { prisma, service } = createMocks();
    const futureEnd = new Date(Date.now() + 20 * 86400000);

    prisma.plan.findUnique.mockResolvedValue({
      id: 'plan-1',
      code: 'STARTER_MONTHLY',
      name: 'Starter',
      pricePaise: 99900,
      billingCycle: 'MONTHLY',
      gstEnabled: false,
      gstPercent: 0,
      paymentType: 'ONLINE_INSTANT',
      status: 'ACTIVE',
      isPublic: true,
      razorpayPlanId: 'plan_rzp_1',
    });

    prisma.subscription.findFirst.mockResolvedValue({
      id: 'sub-db-1',
      tenantId: 'tenant-1',
      planId: 'plan-1',
      status: SubscriptionStatus.ACTIVE,
      autopayEnabled: true,
      mandateStatus: 'ACTIVE',
      cancelAtPeriodEnd: false,
      currentPeriodEnd: futureEnd,
      razorpaySubscriptionId: 'sub_live_existing',
    });

    await expect(service.createAutopaySubscription('tenant-1', 'plan-1')).rejects.toThrow(BadRequestException);

    // Switching to plan-2 must NOT overwrite sub_live_existing before checkout succeeds
    prisma.plan.findUnique.mockResolvedValue({
      id: 'plan-2',
      code: 'PRO_YEARLY',
      name: 'Pro Yearly',
      pricePaise: 999900,
      billingCycle: 'YEARLY',
      gstEnabled: false,
      gstPercent: 0,
      paymentType: 'ONLINE_INSTANT',
      status: 'ACTIVE',
      isPublic: true,
      razorpayPlanId: 'plan_rzp_2',
    });

    const result = await service.createAutopaySubscription('tenant-1', 'plan-2');
    expect(result.subscriptionId).toMatch(/^sub_/);
    expect(prisma.subscription.update).not.toHaveBeenCalled();
    expect(prisma.subscriptionEvent.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          subscriptionId: 'sub-db-1',
          eventType: 'AUTOPAY_CHECKOUT_INITIATED',
        }),
      })
    );
  });

  it('4. Rejects forged signatures in non-mock mode & deduplicates repeated verifyAutopayMandate calls', async () => {
    const { prisma, subscriptionService, service } = createMocks();
    process.env.RAZORPAY_PLATFORM_KEY_ID = 'rzp_test_liveish_key';
    process.env.NODE_ENV = 'development';

    await expect(
      service.verifyAutopayMandate({
        razorpay_payment_id: 'pay_123',
        razorpay_subscription_id: 'sub_123',
        razorpay_signature: 'invalid_sig',
        tenantId: 'tenant-1',
      })
    ).rejects.toThrow(BadRequestException);

    // Valid signature + already processed payment -> returns cached result cleanly without duplicating invoice
    const validSig = crypto
      .createHmac('sha256', 'secret_test_12345')
      .update('pay_dup|sub_dup')
      .digest('hex');

    prisma.subscriptionPayment.findFirst.mockResolvedValue({
      id: 'sp-1',
      invoiceId: 'inv-1',
      invoice: {
        id: 'inv-1',
        tenantId: 'tenant-1',
        invoiceNumber: 'INV-100',
        subscription: { id: 'sub-db-1', status: SubscriptionStatus.ACTIVE },
      },
    });

    const res = await service.verifyAutopayMandate({
      razorpay_payment_id: 'pay_dup',
      razorpay_subscription_id: 'sub_dup',
      razorpay_signature: validSig,
      tenantId: 'tenant-1',
    });

    expect(res.alreadyVerified).toBe(true);
    expect(res.invoiceNumber).toBe('INV-100');
    expect(subscriptionService.activateOrRenewSubscription).not.toHaveBeenCalled();
    expect(prisma.subscriptionInvoice.create).not.toHaveBeenCalled();
  });

  it('5. Handles subscription.halted webhook by moving Subscription to PAST_DUE, pausing stores, and emailing merchant', async () => {
    const { prisma, mailService, service } = createMocks();

    prisma.subscription.findFirst.mockResolvedValue({
      id: 'sub-db-1',
      tenantId: 'tenant-1',
      razorpaySubscriptionId: 'sub_rzp_1',
      currentPeriodEnd: new Date(),
      plan: { name: 'Starter', pricePaise: 99900, billingCycle: 'MONTHLY', gstEnabled: false, gstPercent: 0 },
    });

    const res = await service.processSubscriptionWebhook('subscription.halted', 'evt_halt_1', {
      payload: { subscription: { entity: { id: 'sub_rzp_1' } } },
    });

    expect(res.status).toBe('success');
    expect(prisma.subscription.update).toHaveBeenCalledWith({
      where: { id: 'sub-db-1' },
      data: {
        status: SubscriptionStatus.PAST_DUE,
        mandateStatus: 'HALTED',
        autopayEnabled: false,
      },
    });
    expect(prisma.store.updateMany).toHaveBeenCalledWith({
      where: { tenantId: 'tenant-1', deletedAt: null },
      data: { status: StoreStatus.PRIVATE_PREVIEW, isPubliclyAccessible: false },
    });
    expect(mailService.sendSubscriptionAutopayEmail).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'HALTED', to: 'owner@test.com' })
    );
  });

  it('6. SubscriptionSchedulerService expires overdue cancelled subscriptions past grace period', async () => {
    const { prisma, subscriptionService, mailService, scheduler } = createMocks();
    const pastEnd = new Date(Date.now() - 2 * 86400000);

    prisma.subscription.findMany.mockResolvedValue([
      {
        id: 'sub-expired-1',
        tenantId: 'tenant-1',
        status: SubscriptionStatus.ACTIVE,
        autopayEnabled: false,
        cancelAtPeriodEnd: true,
        mandateStatus: 'CANCELLED',
        currentPeriodEnd: pastEnd,
        razorpaySubscriptionId: 'sub_old',
        plan: { name: 'Starter' },
      },
    ]);

    const stats = await scheduler.processExpiredSubscriptions();
    expect(stats).toEqual({ checked: 1, expired: 1, synced: 0 });
    expect(subscriptionService.expireSubscription).toHaveBeenCalledWith(
      'sub-expired-1',
      'Cancelled Autopay billing cycle ended'
    );
    expect(mailService.sendSubscriptionAutopayEmail).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'EXPIRED', to: 'owner@test.com' })
    );
  });
});
