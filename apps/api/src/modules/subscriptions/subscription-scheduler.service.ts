import { Injectable, Logger, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient, SubscriptionStatus } from '@prisma/client';
import { SubscriptionService } from './subscription.service';
import { RazorpaySubscriptionService } from './razorpay-subscription.service';

const CHECK_INTERVAL_MS = 15 * 60 * 1000; // Every 15 minutes
const INITIAL_DELAY_MS = 10 * 1000;
const AUTOPAY_SETTLEMENT_BUFFER_MS = 24 * 60 * 60 * 1000; // 24h buffer for batch webhook delivery

@Injectable()
export class SubscriptionSchedulerService implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(SubscriptionSchedulerService.name);
  private intervalHandle: NodeJS.Timeout | null = null;
  private bootTimeoutHandle: NodeJS.Timeout | null = null;
  private isRunning = false;

  constructor(
    private readonly prisma: PrismaClient,
    private readonly subscriptionService: SubscriptionService,
    private readonly razorpaySubService: RazorpaySubscriptionService
  ) {}

  onModuleInit() {
    if (process.env.NODE_ENV === 'test') {
      return;
    }
    this.bootTimeoutHandle = setTimeout(() => {
      this.processExpiredSubscriptions().catch((err) =>
        this.logger.error(`Initial subscription expiry sweep failed: ${err.message}`)
      );
    }, INITIAL_DELAY_MS);
    this.bootTimeoutHandle.unref?.();

    this.intervalHandle = setInterval(() => {
      this.processExpiredSubscriptions().catch((err) =>
        this.logger.error(`Scheduled subscription expiry sweep failed: ${err.message}`)
      );
    }, CHECK_INTERVAL_MS);
    this.intervalHandle.unref?.();
  }

  onModuleDestroy() {
    if (this.bootTimeoutHandle) clearTimeout(this.bootTimeoutHandle);
    if (this.intervalHandle) clearInterval(this.intervalHandle);
  }

  /**
   * Sweeps overdue subscriptions past the platform grace period and moves stores to PRIVATE_PREVIEW.
   * For active Autopay mandates, verifies gateway state first so delayed webhooks never interrupt live stores.
   */
  public async processExpiredSubscriptions(): Promise<{ checked: number; expired: number; synced: number }> {
    if (this.isRunning) {
      return { checked: 0, expired: 0, synced: 0 };
    }
    this.isRunning = true;

    let checked = 0;
    let expired = 0;
    let synced = 0;

    try {
      let graceDays = 0;
      try {
        const commerceSetting = await this.prisma.platformSetting.findUnique({
          where: { key: 'commerce' },
        });
        const configured = Number((commerceSetting?.value as any)?.subscriptionGracePeriodDays ?? 0);
        if (configured > 0) graceDays = configured;
      } catch {
        // Fallback to 0 grace days
      }

      const graceMs = graceDays * 24 * 60 * 60 * 1000;
      const cutoff = new Date(Date.now() - graceMs);

      const overdueSubs = await this.prisma.subscription.findMany({
        where: {
          status: { in: [SubscriptionStatus.ACTIVE, SubscriptionStatus.PAST_DUE] },
          currentPeriodEnd: { lt: cutoff },
        },
        include: { plan: true },
        take: 100,
      });

      checked = overdueSubs.length;

      for (const sub of overdueSubs) {
        const isActiveAutopay =
          sub.autopayEnabled &&
          sub.mandateStatus === 'ACTIVE' &&
          !sub.cancelAtPeriodEnd &&
          Boolean(sub.razorpaySubscriptionId);

        if (isActiveAutopay) {
          // Verify with Razorpay API before expiring active Autopay in case webhook delivery was delayed
          try {
            const remoteSub = await this.razorpaySubService.callRazorpayApi(
              `/subscriptions/${sub.razorpaySubscriptionId}`,
              'GET'
            );

            if (
              remoteSub?.status === 'active' &&
              typeof remoteSub.current_end === 'number' &&
              remoteSub.current_end * 1000 > Date.now()
            ) {
              const syncedEnd = new Date(remoteSub.current_end * 1000);
              await this.prisma.subscription.update({
                where: { id: sub.id },
                data: {
                  status: SubscriptionStatus.ACTIVE,
                  currentPeriodEnd: syncedEnd,
                  nextBillingAt: syncedEnd,
                },
              });
              synced++;
              continue;
            }

            const isTerminalRemote = ['halted', 'cancelled', 'expired', 'completed'].includes(
              String(remoteSub?.status || '').toLowerCase()
            );
            const pastBuffer = sub.currentPeriodEnd.getTime() + graceMs + AUTOPAY_SETTLEMENT_BUFFER_MS < Date.now();
            if (!isTerminalRemote && !pastBuffer) {
              continue;
            }
          } catch {
            const pastBuffer = sub.currentPeriodEnd.getTime() + graceMs + AUTOPAY_SETTLEMENT_BUFFER_MS < Date.now();
            if (!pastBuffer) continue;
          }
        }

        const reason = sub.cancelAtPeriodEnd
          ? 'Cancelled Autopay billing cycle ended'
          : sub.mandateStatus === 'HALTED'
            ? 'Autopay mandate halted and grace period ended'
            : 'Subscription billing cycle expired';

        await this.subscriptionService.expireSubscription(sub.id, reason);
        expired++;

        await this.razorpaySubService
          .notifyTenantAutopayEvent({
            tenantId: sub.tenantId,
            planName: sub.plan?.name || 'Subscription',
            periodEnd: sub.currentPeriodEnd,
            type: 'EXPIRED',
          })
          .catch(() => {});
      }
    } finally {
      this.isRunning = false;
    }

    if (expired > 0 || synced > 0) {
      this.logger.log(`[SUBSCRIPTION SWEEP] Checked: ${checked}, Synced: ${synced}, Expired: ${expired}`);
    }

    return { checked, expired, synced };
  }
}
