import { Global, Module } from '@nestjs/common';
import { SubscriptionService } from './subscription.service';
import { SubscriptionVisibilityService } from './subscription-visibility.service';
import { RazorpaySubscriptionService } from './razorpay-subscription.service';
import { SubscriptionSchedulerService } from './subscription-scheduler.service';
import { SubscriptionController } from './subscription.controller';
import { NotificationsModule } from '../notifications/notifications.module';

@Global()
@Module({
  imports: [NotificationsModule],
  controllers: [SubscriptionController],
  providers: [
    SubscriptionService,
    SubscriptionVisibilityService,
    RazorpaySubscriptionService,
    SubscriptionSchedulerService,
  ],
  exports: [
    SubscriptionService,
    SubscriptionVisibilityService,
    RazorpaySubscriptionService,
    SubscriptionSchedulerService,
  ],
})
export class SubscriptionModule {}
