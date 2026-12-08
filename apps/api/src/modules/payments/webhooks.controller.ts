import {
  Controller,
  Post,
  Body,
  Headers,
  Req,
  RawBodyRequest,
  HttpCode,
  HttpStatus,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { FastifyRequest } from 'fastify';
import { PaymentsService } from './payments.service';
import { RazorpayPaymentProvider } from './providers/razorpay-payment.provider';
import { RazorpaySubscriptionService } from '../subscriptions/razorpay-subscription.service';
import { PrismaClient } from '@prisma/client';
import { Public } from '../../common/decorators';

@ApiTags('Webhooks')
@Public()
@Controller('webhooks')
export class WebhooksController {
  private readonly logger = new Logger(WebhooksController.name);

  constructor(
    private readonly paymentsService: PaymentsService,
    private readonly razorpayProvider: RazorpayPaymentProvider,
    private readonly razorpaySubService: RazorpaySubscriptionService,
    private readonly prisma: PrismaClient
  ) {}

  @Post('razorpay/subscriptions')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Dedicated webhook endpoint for Razorpay recurring subscription & Autopay events' })
  async handleRazorpaySubscriptionWebhook(
    @Req() req: RawBodyRequest<FastifyRequest>,
    @Body() payload: any,
    @Headers('x-razorpay-signature') signature?: string,
    @Headers('x-razorpay-event-id') rzpEventId?: string
  ) {
    return this.handleRazorpayWebhook(req, payload, signature, rzpEventId);
  }

  @Post('razorpay')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Public reprocessable webhook endpoint for Razorpay payment & subscription events' })
  async handleRazorpayWebhook(
    @Req() req: RawBodyRequest<FastifyRequest>,
    @Body() payload: any,
    @Headers('x-razorpay-signature') signature?: string,
    @Headers('x-razorpay-event-id') rzpEventId?: string
  ) {
    if (!signature) {
      this.logger.warn('Received Razorpay webhook missing signature header.');
      throw new BadRequestException('Missing x-razorpay-signature header');
    }

    const webhookSecret =
      this.razorpaySubService.platformWebhookSecret || this.razorpayProvider.platformWebhookSecret;
    if (!webhookSecret) {
      this.logger.error(
        'Razorpay platform webhook secret is not configured in environment (RAZORPAY_PLATFORM_WEBHOOK_SECRET). Failing closed.'
      );
      throw new BadRequestException('Webhook verification disabled: secret not configured');
    }

    // Capture the original raw byte buffer or string as sent over HTTP to verify HMAC
    const rawPayload: string | Buffer =
      req.rawBody ??
      (typeof req.body === 'string'
        ? req.body
        : typeof payload === 'string'
        ? payload
        : JSON.stringify(payload));

    const isValid = this.razorpayProvider.verifyWebhookSignature(
      rawPayload,
      signature,
      webhookSecret
    );

    if (!isValid) {
      this.logger.warn(`Invalid Razorpay webhook signature for request`);
      throw new BadRequestException('Invalid webhook signature');
    }

    const data = typeof payload === 'string' ? JSON.parse(payload) : payload;
    const eventType = data?.event || 'payment.captured';
    const eventId =
      rzpEventId ||
      data?.id ||
      (data?.payload?.payment?.entity?.id ? `${eventType}:${data.payload.payment.entity.id}` : null) ||
      (data?.payload?.subscription?.entity?.id ? `${eventType}:${data.payload.subscription.entity.id}:${data?.created_at || Date.now()}` : null) ||
      `rzp_evt_${Date.now()}`;

    // Route recurring Autopay subscription events with idempotency
    if (eventType.startsWith('subscription.')) {
      const existing = await this.prisma.paymentWebhookEvent.findUnique({
        where: { eventId },
      });

      if (existing && existing.isProcessed) {
        this.logger.log(`[AUTOPAY WEBHOOK DEDUPLICATION] Event ${eventId} already processed. Skipping.`);
        return { status: 'already_processed', eventId };
      }

      const webhookRecord = await this.prisma.paymentWebhookEvent.upsert({
        where: { eventId },
        update: {},
        create: {
          provider: 'RAZORPAY',
          eventId,
          eventType,
          payload: data,
          status: 'RECEIVED',
          isProcessed: false,
        },
      });

      try {
        const result = await this.razorpaySubService.processSubscriptionWebhook(eventType, eventId, data);
        await this.prisma.paymentWebhookEvent.update({
          where: { id: webhookRecord.id },
          data: { isProcessed: true, status: 'PROCESSED', processedAt: new Date() },
        });
        return result;
      } catch (err: any) {
        await this.prisma.paymentWebhookEvent.update({
          where: { id: webhookRecord.id },
          data: { status: 'FAILED', error: err.message },
        });
        throw err;
      }
    }

    return this.paymentsService.handleWebhook('RAZORPAY', eventId, eventType, data, signature);
  }
}
