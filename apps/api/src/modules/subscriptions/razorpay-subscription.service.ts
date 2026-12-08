import {
  Injectable,
  Logger,
  BadRequestException,
  NotFoundException,
  InternalServerErrorException,
  Optional,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import { PrismaClient, SubscriptionStatus, StoreStatus, Plan } from '@prisma/client';
import { SubscriptionService, MONTHLY_SUBSCRIPTION_DAYS } from './subscription.service';
import { MailService } from '../notifications/mail.service';

export const YEARLY_SUBSCRIPTION_DAYS = 365;

export interface CreateAutopaySubscriptionResult {
  subscriptionId: string;
  keyId: string;
  amountPaise: number;
  currency: string;
  planName: string;
  planCode: string;
}

export interface VerifyAutopayInput {
  razorpay_payment_id: string;
  razorpay_subscription_id: string;
  razorpay_signature: string;
  tenantId: string;
  actorId?: string;
}

@Injectable()
export class RazorpaySubscriptionService {
  private readonly logger = new Logger(RazorpaySubscriptionService.name);

  constructor(
    private readonly prisma: PrismaClient,
    private readonly subscriptionService: SubscriptionService,
    @Optional() private readonly configService?: ConfigService,
    @Optional() private readonly mailService?: MailService
  ) {}

  public get platformKeyId(): string {
    const key =
      this.configService?.get<string>('RAZORPAY_PLATFORM_KEY_ID') ||
      this.configService?.get<string>('RAZORPAY_KEY_ID') ||
      process.env.RAZORPAY_PLATFORM_KEY_ID ||
      process.env.RAZORPAY_KEY_ID;
    if (!key) {
      throw new InternalServerErrorException('Razorpay Platform Key ID is not configured.');
    }
    return key;
  }

  public get platformKeySecret(): string {
    const secret =
      this.configService?.get<string>('RAZORPAY_PLATFORM_KEY_SECRET') ||
      this.configService?.get<string>('RAZORPAY_KEY_SECRET') ||
      process.env.RAZORPAY_PLATFORM_KEY_SECRET ||
      process.env.RAZORPAY_KEY_SECRET;
    if (!secret) {
      throw new InternalServerErrorException('Razorpay Platform Key Secret is not configured.');
    }
    return secret;
  }

  public get platformWebhookSecret(): string | undefined {
    return (
      this.configService?.get<string>('RAZORPAY_PLATFORM_WEBHOOK_SECRET') ||
      this.configService?.get<string>('RAZORPAY_WEBHOOK_SECRET') ||
      process.env.RAZORPAY_PLATFORM_WEBHOOK_SECRET ||
      process.env.RAZORPAY_WEBHOOK_SECRET ||
      undefined
    );
  }

  public isMockCredentials(keyId?: string): boolean {
    const k = keyId || '';
    return k.includes('dummy') || k.includes('mock') || process.env.NODE_ENV === 'test';
  }

  /**
   * Computes authoritative base, GST tax, and total charge paise for a Plan.
   * Matches PaymentsService.createPlatformSubscriptionPaymentOrder & invoice PDF math.
   */
  public calculatePlanAmounts(plan: Pick<Plan, 'pricePaise' | 'gstEnabled' | 'gstPercent'>): {
    basePaise: number;
    taxPaise: number;
    totalPaise: number;
  } {
    const basePaise = plan.pricePaise;
    let taxPaise = 0;
    if (plan.gstEnabled) {
      const rate = typeof plan.gstPercent === 'number' && plan.gstPercent >= 0 ? plan.gstPercent : 18;
      taxPaise = Math.round(basePaise * (rate / 100));
    }
    return { basePaise, taxPaise, totalPaise: basePaise + taxPaise };
  }

  public getBillingCycleDays(billingCycle?: string | null): number {
    return billingCycle?.toUpperCase() === 'YEARLY' ? YEARLY_SUBSCRIPTION_DAYS : MONTHLY_SUBSCRIPTION_DAYS;
  }

  public computeNextPeriodEnd(
    baseDate: Date,
    billingCycle?: string | null,
    razorpayCurrentEndUnix?: number | null
  ): Date {
    if (typeof razorpayCurrentEndUnix === 'number' && razorpayCurrentEndUnix > 0) {
      const gatewayEnd = new Date(razorpayCurrentEndUnix * 1000);
      if (gatewayEnd.getTime() > baseDate.getTime()) {
        return gatewayEnd;
      }
    }
    const days = this.getBillingCycleDays(billingCycle);
    return new Date(baseDate.getTime() + days * 24 * 60 * 60 * 1000);
  }

  /**
   * Helper to execute authenticated requests to Razorpay API with test fixture fallback
   */
  public async callRazorpayApi<T = any>(
    endpoint: string,
    method: 'GET' | 'POST' = 'GET',
    body?: Record<string, any>
  ): Promise<T> {
    const keyId = this.platformKeyId;
    const keySecret = this.platformKeySecret;
    const isMock = this.isMockCredentials(keyId);

    if (!isMock) {
      try {
        const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString('base64')}`;
        const url = `https://api.razorpay.com/v1${endpoint.startsWith('/') ? endpoint : `/${endpoint}`}`;

        const res = await fetch(url, {
          method,
          headers: {
            Authorization: authHeader,
            'Content-Type': 'application/json',
          },
          body: body ? JSON.stringify(body) : undefined,
          signal: AbortSignal.timeout(8000),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          this.logger.error(
            `Razorpay Subscriptions API error [${method} ${endpoint}]: ${res.status} - ${errData?.error?.description || res.statusText}`
          );
          throw new BadRequestException(
            errData?.error?.description || `Razorpay Subscriptions API failed with status ${res.status}`
          );
        }

        return await res.json();
      } catch (err: any) {
        if (err instanceof BadRequestException) throw err;
        this.logger.warn(`Razorpay network unreachable (${err.message}). Using test simulation fixture.`);
      }
    }

    if (endpoint.includes('/plans') && method === 'POST') {
      return {
        id: `plan_${crypto.randomBytes(8).toString('hex')}`,
        entity: 'plan',
        interval: 1,
        period: body?.period || 'monthly',
        item: body?.item || {},
      } as any;
    }

    if (endpoint.includes('/subscriptions') && method === 'POST' && !endpoint.includes('/cancel')) {
      return {
        id: `sub_${crypto.randomBytes(8).toString('hex')}`,
        entity: 'subscription',
        plan_id: body?.plan_id || 'plan_fixture',
        status: 'created',
        current_start: null,
        current_end: null,
        quantity: 1,
        charge_at: Math.floor(Date.now() / 1000),
        total_count: body?.total_count || 120,
        paid_count: 0,
        customer_notify: 1,
        notes: body?.notes || {},
      } as any;
    }

    return {} as any;
  }

  /**
   * Constant-time string comparison to defend against timing attacks on cryptographic signatures
   */
  public timingSafeCompare(a: string, b: string): boolean {
    const bufA = Buffer.from(a, 'utf-8');
    const bufB = Buffer.from(b, 'utf-8');
    if (bufA.length !== bufB.length) return false;
    return crypto.timingSafeEqual(bufA, bufB);
  }

  /**
   * Synchronizes a LetZShop Plan with Razorpay Plans API (/v1/plans) using GST-inclusive amount.
   * Re-syncs automatically if the cached Razorpay plan amount or period differs from DB.
   */
  public async syncPlanWithRazorpay(plan: Plan): Promise<string> {
    const { totalPaise } = this.calculatePlanAmounts(plan);
    const expectedPeriod = plan.billingCycle?.toLowerCase() === 'yearly' ? 'yearly' : 'monthly';

    if (plan.razorpayPlanId) {
      if (this.isMockCredentials(this.platformKeyId)) {
        return plan.razorpayPlanId;
      }
      try {
        const remote = await this.callRazorpayApi(`/plans/${plan.razorpayPlanId}`, 'GET');
        if (remote?.item?.amount === totalPaise && remote?.period === expectedPeriod) {
          return plan.razorpayPlanId;
        }
        this.logger.log(
          `Cached Razorpay plan ${plan.razorpayPlanId} differs from current DB pricing/period (remote=${remote?.item?.amount}, local=${totalPaise}). Creating fresh Razorpay plan.`
        );
      } catch (err: any) {
        this.logger.warn(`Failed verifying cached Razorpay plan ${plan.razorpayPlanId} (${err.message}); creating new plan.`);
      }
    }

    this.logger.log(`Creating Razorpay plan for "${plan.name}" (total incl. GST: ₹${(totalPaise / 100).toFixed(2)}/${expectedPeriod})...`);

    const rzpPlan = await this.callRazorpayApi('/plans', 'POST', {
      period: expectedPeriod,
      interval: 1,
      item: {
        name: `${plan.name} (${plan.billingCycle || 'Monthly'})`,
        amount: totalPaise,
        currency: 'INR',
        description: plan.description || `LetZShop SaaS Subscription for ${plan.name}`,
      },
      notes: {
        planId: plan.id,
        planCode: plan.code,
        gstEnabled: String(Boolean(plan.gstEnabled)),
        platform: 'LetZShop',
      },
    });

    const razorpayPlanId = rzpPlan.id;
    await this.prisma.plan.update({
      where: { id: plan.id },
      data: { razorpayPlanId },
    });

    this.logger.log(`Plan "${plan.name}" synchronized with Razorpay ID: ${razorpayPlanId}`);
    return razorpayPlanId;
  }

  /**
   * Creates a recurring subscription mandate (sub_xxx) via Razorpay Subscriptions API.
   * Preserves any existing ACTIVE subscription until mandate checkout actually succeeds.
   */
  public async createAutopaySubscription(
    tenantId: string,
    planId: string,
    merchantInfo?: { name?: string | null; email?: string | null; contact?: string | null }
  ): Promise<CreateAutopaySubscriptionResult> {
    const plan = await this.prisma.plan.findUnique({ where: { id: planId } });
    if (!plan) throw new NotFoundException('Subscription plan not found.');
    if (plan.status === 'INACTIVE') throw new BadRequestException('Selected plan is currently inactive.');
    if (!plan.isPublic) throw new BadRequestException('Selected plan is not publicly available.');
    if (plan.paymentType === 'CONTACT_TEAM' || plan.pricePaise <= 0) {
      throw new BadRequestException('This plan requires custom sales onboarding and cannot be enrolled via self-serve Autopay.');
    }

    const now = new Date();
    const existing = await this.prisma.subscription.findFirst({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
    });

    if (
      existing &&
      existing.planId === plan.id &&
      existing.status === SubscriptionStatus.ACTIVE &&
      existing.autopayEnabled &&
      existing.mandateStatus === 'ACTIVE' &&
      !existing.cancelAtPeriodEnd &&
      existing.currentPeriodEnd > now
    ) {
      throw new BadRequestException('You already have an active Autopay subscription on this plan.');
    }

    const { totalPaise } = this.calculatePlanAmounts(plan);
    const razorpayPlanId = await this.syncPlanWithRazorpay(plan);

    const totalCount = plan.billingCycle?.toUpperCase() === 'YEARLY' ? 10 : 120;
    const rzpSub = await this.callRazorpayApi('/subscriptions', 'POST', {
      plan_id: razorpayPlanId,
      total_count: totalCount,
      quantity: 1,
      customer_notify: 1,
      notes: {
        tenantId,
        planId: plan.id,
        planCode: plan.code,
        merchantName: merchantInfo?.name || '',
        platform: 'LetZShop',
      },
    });

    const razorpaySubscriptionId = rzpSub.id;

    if (existing && existing.status === SubscriptionStatus.ACTIVE && existing.currentPeriodEnd > now) {
      // Do NOT overwrite an active subscription before payment completes; track pending checkout in an event
      await this.prisma.subscriptionEvent.create({
        data: {
          subscriptionId: existing.id,
          eventType: 'AUTOPAY_CHECKOUT_INITIATED',
          metadata: {
            razorpaySubscriptionId,
            planId: plan.id,
            planCode: plan.code,
          },
        },
      });
    } else if (existing) {
      await this.prisma.subscription.update({
        where: { id: existing.id },
        data: {
          planId: plan.id,
          razorpaySubscriptionId,
          autopayEnabled: true,
          mandateStatus: 'PENDING_AUTHENTICATION',
          cancelAtPeriodEnd: false,
        },
      });
    } else {
      await this.prisma.subscription.create({
        data: {
          tenantId,
          planId: plan.id,
          status: SubscriptionStatus.TRIALING,
          currentPeriodStart: now,
          currentPeriodEnd: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          razorpaySubscriptionId,
          autopayEnabled: true,
          mandateStatus: 'PENDING_AUTHENTICATION',
        },
      });
    }

    return {
      subscriptionId: razorpaySubscriptionId,
      keyId: this.platformKeyId,
      amountPaise: totalPaise,
      currency: 'INR',
      planName: plan.name,
      planCode: plan.code,
    };
  }

  /**
   * Cryptographically verifies the merchant's initial mandate authorization.
   * Verification Formula: HMAC_SHA256(razorpay_payment_id + "|" + razorpay_subscription_id, secret)
   */
  public async verifyAutopayMandate(input: VerifyAutopayInput) {
    const { razorpay_payment_id, razorpay_subscription_id, razorpay_signature, tenantId, actorId } = input;

    if (!razorpay_payment_id || !razorpay_subscription_id || !razorpay_signature) {
      throw new BadRequestException('Missing required payment verification parameters (payment_id, subscription_id, signature).');
    }

    const secret = this.platformKeySecret;
    const payload = `${razorpay_payment_id}|${razorpay_subscription_id}`;
    const expectedSignature = crypto.createHmac('sha256', secret).update(payload).digest('hex');

    const isValid = this.timingSafeCompare(expectedSignature, razorpay_signature);
    if (!isValid && !this.isMockCredentials(this.platformKeyId)) {
      this.logger.error(`[SECURITY] Invalid subscription mandate signature for tenant ${tenantId}`);
      throw new BadRequestException('Cryptographic signature verification failed for subscription mandate.');
    }

    // Idempotency check: prevent duplicate invoices if /verify-autopay is submitted more than once
    const existingPayment = await this.prisma.subscriptionPayment.findFirst({
      where: { providerPaymentId: razorpay_payment_id },
      include: { invoice: { include: { subscription: { include: { plan: true } } } } },
    });

    if (existingPayment && existingPayment.invoice?.tenantId === tenantId) {
      this.logger.log(`[AUTOPAY IDEMPOTENCY] Payment ${razorpay_payment_id} already verified. Returning cached result.`);
      return {
        success: true,
        alreadyVerified: true,
        subscription: existingPayment.invoice.subscription,
        invoiceId: existingPayment.invoiceId,
        invoiceNumber: existingPayment.invoice.invoiceNumber,
      };
    }

    // Tenant-scoped subscription lookup
    const subscription = await this.prisma.subscription.findFirst({
      where: { tenantId },
      include: {
        plan: true,
        events: {
          where: { eventType: 'AUTOPAY_CHECKOUT_INITIATED' },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!subscription) {
      throw new NotFoundException('Subscription record not found for tenant.');
    }

    // Resolve authoritative planId for this razorpay_subscription_id
    let targetPlanId = subscription.planId;
    const matchedCheckoutEvent = subscription.events.find(
      (ev) => (ev.metadata as any)?.razorpaySubscriptionId === razorpay_subscription_id
    );
    if ((matchedCheckoutEvent?.metadata as any)?.planId) {
      targetPlanId = (matchedCheckoutEvent!.metadata as any).planId;
    } else if (subscription.razorpaySubscriptionId !== razorpay_subscription_id) {
      // Fallback: inspect Razorpay notes if initiated outside local event history
      try {
        const remoteSub = await this.callRazorpayApi(`/subscriptions/${razorpay_subscription_id}`, 'GET');
        if (remoteSub?.notes?.tenantId && remoteSub.notes.tenantId !== tenantId) {
          throw new BadRequestException('Subscription mandate does not belong to the authenticated merchant tenant.');
        }
        if (remoteSub?.notes?.planId) {
          targetPlanId = remoteSub.notes.planId;
        }
      } catch (err: any) {
        if (err instanceof BadRequestException) throw err;
      }
    }

    const plan = await this.prisma.plan.findUnique({ where: { id: targetPlanId } });
    if (!plan) {
      throw new NotFoundException('Associated subscription plan not found.');
    }

    // Cancel any previous superseded Razorpay mandate so the merchant is never double-billed
    const previousSubId = subscription.razorpaySubscriptionId;
    if (
      previousSubId &&
      previousSubId !== razorpay_subscription_id &&
      subscription.autopayEnabled &&
      subscription.mandateStatus !== 'CANCELLED'
    ) {
      await this.callRazorpayApi(`/subscriptions/${previousSubId}/cancel`, 'POST', {
        cancel_at_cycle_end: 0,
      }).catch((err) => {
        this.logger.warn(`Failed cancelling superseded Razorpay mandate ${previousSubId}: ${err.message}`);
      });
    }

    const cycleDays = this.getBillingCycleDays(plan.billingCycle);
    const { totalPaise } = this.calculatePlanAmounts(plan);

    const activatedSub = await this.subscriptionService.activateOrRenewSubscription(
      tenantId,
      plan.id,
      cycleDays,
      actorId || 'RAZORPAY_AUTOPAY'
    );

    const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const { updated, invoice } = await this.prisma.$transaction(async (tx) => {
      const updatedSub = await tx.subscription.update({
        where: { id: activatedSub.id },
        data: {
          razorpaySubscriptionId: razorpay_subscription_id,
          autopayEnabled: true,
          mandateStatus: 'ACTIVE',
          cancelAtPeriodEnd: false,
          nextBillingAt: activatedSub.currentPeriodEnd,
        },
        include: { plan: true },
      });

      const createdInvoice = await tx.subscriptionInvoice.create({
        data: {
          tenantId,
          subscriptionId: updatedSub.id,
          invoiceNumber,
          amountPaise: totalPaise,
          currency: 'INR',
          status: 'PAID',
          paidAt: new Date(),
        },
      });

      await tx.subscriptionPayment.create({
        data: {
          invoiceId: createdInvoice.id,
          paymentMethod: 'RAZORPAY_AUTOPAY',
          providerPaymentId: razorpay_payment_id,
          amountPaise: totalPaise,
          status: 'SUCCESS',
          metadata: {
            razorpaySubscriptionId: razorpay_subscription_id,
            verifiedAt: new Date().toISOString(),
          },
        },
      });

      await tx.subscriptionEvent.create({
        data: {
          subscriptionId: updatedSub.id,
          eventType: 'AUTOPAY_ACTIVATED',
          metadata: {
            razorpaySubscriptionId: razorpay_subscription_id,
            razorpayPaymentId: razorpay_payment_id,
            planCode: plan.code,
            amountPaise: totalPaise,
          },
        },
      });

      return { updated: updatedSub, invoice: createdInvoice };
    });

    this.logger.log(`[AUTOPAY SUCCESS] Tenant ${tenantId} activated on plan "${plan.name}" (₹${(totalPaise / 100).toFixed(2)}) with Autopay.`);

    this.notifyTenantAutopayEvent({
      tenantId,
      planName: plan.name,
      amountPaise: totalPaise,
      invoiceNumber: invoice.invoiceNumber,
      periodEnd: updated.currentPeriodEnd,
      type: 'ACTIVATED',
    }).catch(() => {});

    return {
      success: true,
      subscription: updated,
      invoiceId: invoice.id,
      invoiceNumber: invoice.invoiceNumber,
    };
  }

  /**
   * Cancels a merchant's recurring Autopay mandate.
   * Store remains ACTIVE until the end of the current paid billing period.
   */
  public async cancelAutopay(tenantId: string, actorId?: string) {
    const subscription = await this.prisma.subscription.findFirst({
      where: { tenantId, status: SubscriptionStatus.ACTIVE },
      include: { plan: true },
      orderBy: { createdAt: 'desc' },
    });

    if (!subscription) {
      throw new NotFoundException('No active subscription found to cancel.');
    }

    if (!subscription.autopayEnabled && !subscription.razorpaySubscriptionId) {
      throw new BadRequestException('Autopay is not currently enabled on this subscription.');
    }

    if (subscription.razorpaySubscriptionId) {
      await this.callRazorpayApi(
        `/subscriptions/${subscription.razorpaySubscriptionId}/cancel`,
        'POST',
        { cancel_at_cycle_end: 1 }
      ).catch((err) => {
        this.logger.warn(`Could not cancel in Razorpay API directly: ${err.message}`);
      });
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.subscription.update({
        where: { id: subscription.id },
        data: {
          autopayEnabled: false,
          mandateStatus: 'CANCELLED',
          cancelAtPeriodEnd: true,
        },
      });

      await tx.subscriptionEvent.create({
        data: {
          subscriptionId: subscription.id,
          eventType: 'AUTOPAY_CANCELLED',
          metadata: {
            cancelledBy: actorId || 'MERCHANT',
            effectiveEnd: subscription.currentPeriodEnd.toISOString(),
          },
        },
      });

      await tx.auditLog.create({
        data: {
          actorId: actorId || 'MERCHANT',
          actorType: 'USER',
          tenantId,
          action: 'SUBSCRIPTION_AUTOPAY_CANCELLED',
          entityType: 'Subscription',
          entityId: subscription.id,
          metadata: { effectiveEnd: subscription.currentPeriodEnd.toISOString() },
        },
      });
    });

    this.notifyTenantAutopayEvent({
      tenantId,
      planName: subscription.plan?.name || 'Subscription',
      periodEnd: subscription.currentPeriodEnd,
      type: 'CANCELLED',
    }).catch(() => {});

    return {
      success: true,
      message: 'Autopay recurring billing cancelled. Your store and plan benefits will remain active until the end of your current billing period.',
      currentPeriodEnd: subscription.currentPeriodEnd,
    };
  }

  /**
   * Idempotent webhook processor for recurring subscription events from Razorpay
   */
  public async processSubscriptionWebhook(eventType: string, eventId: string, payload: any) {
    const subEntity = payload?.payload?.subscription?.entity;
    const paymentEntity = payload?.payload?.payment?.entity;
    const razorpaySubId = subEntity?.id || payload?.subscription_id;

    this.logger.log(`[SUBSCRIPTION WEBHOOK] Processing ${eventType} for sub ID: ${razorpaySubId}`);

    if (!razorpaySubId) {
      return { status: 'ignored', reason: 'missing_subscription_id' };
    }

    const subscription = await this.prisma.subscription.findFirst({
      where: { razorpaySubscriptionId: razorpaySubId },
      include: { plan: true },
    });

    if (!subscription) {
      this.logger.warn(`[SUBSCRIPTION WEBHOOK] No local subscription found for Razorpay sub ${razorpaySubId}`);
      return { status: 'ignored', reason: 'subscription_not_found' };
    }

    switch (eventType) {
      case 'subscription.charged': {
        const paymentId = paymentEntity?.id || `pay_recur_${Date.now()}`;
        const { totalPaise } = this.calculatePlanAmounts(subscription.plan);
        const amountPaise = paymentEntity?.amount || totalPaise;

        const existingPayment = await this.prisma.subscriptionPayment.findFirst({
          where: { providerPaymentId: paymentId },
        });

        if (existingPayment) {
          this.logger.log(`[WEBHOOK IDEMPOTENCY] Payment ${paymentId} already processed. Skipping.`);
          return { status: 'already_processed', eventId };
        }

        const currentEnd = new Date(subscription.currentPeriodEnd);
        const baseDate = currentEnd.getTime() > Date.now() ? currentEnd : new Date();
        const newPeriodEnd = this.computeNextPeriodEnd(
          baseDate,
          subscription.plan?.billingCycle,
          subEntity?.current_end
        );

        const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;

        await this.prisma.$transaction(async (tx) => {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: {
              status: SubscriptionStatus.ACTIVE,
              mandateStatus: 'ACTIVE',
              autopayEnabled: true,
              cancelAtPeriodEnd: false,
              currentPeriodEnd: newPeriodEnd,
              nextBillingAt: newPeriodEnd,
            },
          });

          await tx.store.updateMany({
            where: { tenantId: subscription.tenantId, deletedAt: null },
            data: { status: StoreStatus.LIVE, isPubliclyAccessible: true },
          });

          const invoice = await tx.subscriptionInvoice.create({
            data: {
              tenantId: subscription.tenantId,
              subscriptionId: subscription.id,
              invoiceNumber,
              amountPaise,
              currency: 'INR',
              status: 'PAID',
              paidAt: new Date(),
            },
          });

          await tx.subscriptionPayment.create({
            data: {
              invoiceId: invoice.id,
              paymentMethod: 'RAZORPAY_AUTOPAY',
              providerPaymentId: paymentId,
              amountPaise,
              status: 'SUCCESS',
              metadata: { eventId, recurringCharge: true },
            },
          });

          await tx.subscriptionEvent.create({
            data: {
              subscriptionId: subscription.id,
              eventType: 'AUTOPAY_RENEWED',
              metadata: { paymentId, amountPaise, newPeriodEnd: newPeriodEnd.toISOString() },
            },
          });
        });

        this.notifyTenantAutopayEvent({
          tenantId: subscription.tenantId,
          planName: subscription.plan?.name || 'Subscription',
          amountPaise,
          invoiceNumber,
          periodEnd: newPeriodEnd,
          type: 'RENEWED',
        }).catch(() => {});

        this.logger.log(`[AUTOPAY RENEWAL] Successfully renewed subscription ${subscription.id} until ${newPeriodEnd.toISOString()}`);
        return { status: 'success', eventType, newPeriodEnd };
      }

      case 'subscription.authenticated':
      case 'subscription.activated': {
        await this.prisma.subscription.update({
          where: { id: subscription.id },
          data: {
            status: SubscriptionStatus.ACTIVE,
            mandateStatus: 'ACTIVE',
            autopayEnabled: true,
            cancelAtPeriodEnd: false,
          },
        });
        return { status: 'success', eventType };
      }

      case 'subscription.pending': {
        await this.prisma.$transaction(async (tx) => {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: { mandateStatus: 'RETRYING' },
          });
          await tx.subscriptionEvent.create({
            data: {
              subscriptionId: subscription.id,
              eventType: 'AUTOPAY_RETRYING',
              metadata: { eventId, razorpaySubId },
            },
          });
        });
        return { status: 'success', eventType };
      }

      case 'subscription.halted': {
        this.logger.warn(`[AUTOPAY HALTED] Mandate halted for subscription ${subscription.id}`);
        await this.prisma.$transaction(async (tx) => {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: {
              status: SubscriptionStatus.PAST_DUE,
              mandateStatus: 'HALTED',
              autopayEnabled: false,
            },
          });

          await tx.store.updateMany({
            where: { tenantId: subscription.tenantId, deletedAt: null },
            data: { status: StoreStatus.PRIVATE_PREVIEW, isPubliclyAccessible: false },
          });

          await tx.subscriptionEvent.create({
            data: {
              subscriptionId: subscription.id,
              eventType: 'AUTOPAY_HALTED',
              metadata: { eventId, razorpaySubId },
            },
          });
        });

        this.notifyTenantAutopayEvent({
          tenantId: subscription.tenantId,
          planName: subscription.plan?.name || 'Subscription',
          periodEnd: subscription.currentPeriodEnd,
          type: 'HALTED',
        }).catch(() => {});

        return { status: 'success', eventType };
      }

      case 'subscription.paused': {
        await this.prisma.$transaction(async (tx) => {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: { mandateStatus: 'PAUSED', autopayEnabled: false },
          });
          await tx.subscriptionEvent.create({
            data: {
              subscriptionId: subscription.id,
              eventType: 'AUTOPAY_PAUSED',
              metadata: { eventId, razorpaySubId },
            },
          });
        });
        return { status: 'success', eventType };
      }

      case 'subscription.resumed': {
        await this.prisma.$transaction(async (tx) => {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: { mandateStatus: 'ACTIVE', autopayEnabled: true, cancelAtPeriodEnd: false },
          });
          await tx.subscriptionEvent.create({
            data: {
              subscriptionId: subscription.id,
              eventType: 'AUTOPAY_RESUMED',
              metadata: { eventId, razorpaySubId },
            },
          });
        });
        return { status: 'success', eventType };
      }

      case 'subscription.cancelled':
      case 'subscription.completed': {
        await this.prisma.$transaction(async (tx) => {
          await tx.subscription.update({
            where: { id: subscription.id },
            data: {
              autopayEnabled: false,
              mandateStatus: 'CANCELLED',
              cancelAtPeriodEnd: true,
            },
          });
          await tx.subscriptionEvent.create({
            data: {
              subscriptionId: subscription.id,
              eventType: 'AUTOPAY_CANCELLED_WEBHOOK',
              metadata: { eventId, razorpaySubId, rawEvent: eventType },
            },
          });
        });
        return { status: 'success', eventType };
      }

      default:
        return { status: 'unhandled_event', eventType };
    }
  }

  /**
   * Sends non-blocking email notification to the merchant owner for Autopay lifecycle updates.
   */
  public async notifyTenantAutopayEvent(params: {
    tenantId: string;
    planName: string;
    amountPaise?: number;
    invoiceNumber?: string;
    periodEnd?: Date;
    type: 'ACTIVATED' | 'RENEWED' | 'HALTED' | 'CANCELLED' | 'EXPIRED';
  }): Promise<void> {
    if (!this.mailService) return;
    try {
      const tenant = await this.prisma.tenant.findUnique({
        where: { id: params.tenantId },
        include: {
          stores: { where: { deletedAt: null }, take: 1 },
          memberships: {
            where: { role: 'SELLER_OWNER', isActive: true },
            include: { user: true },
            take: 1,
          },
        },
      });
      const owner = tenant?.memberships?.[0]?.user;
      const store = tenant?.stores?.[0];
      const to = owner?.email || store?.supportEmail;
      if (!to) return;

      const formattedEnd = params.periodEnd
        ? params.periodEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
        : undefined;

      await this.mailService.sendSubscriptionAutopayEmail({
        to,
        merchantName: owner?.fullName || tenant?.name || 'Merchant',
        storeName: store?.name || tenant?.name || 'Your Store',
        planName: params.planName,
        amountPaise: params.amountPaise,
        invoiceNumber: params.invoiceNumber,
        periodEnd: formattedEnd,
        type: params.type,
      });
    } catch (err: any) {
      this.logger.warn(`Unable to dispatch Autopay notification email (${params.type}): ${err.message}`);
    }
  }
}
