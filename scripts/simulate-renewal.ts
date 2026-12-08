import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('🔄 Simulating Month 2 Recurring Autopay (subscription.charged)...\n');

  // Find active subscription or most recent subscription
  let sub = await prisma.subscription.findFirst({
    where: { status: 'ACTIVE', autopayEnabled: true },
    include: { plan: true, tenant: true },
    orderBy: { createdAt: 'desc' },
  });

  if (!sub) {
    sub = await prisma.subscription.findFirst({
      include: { plan: true, tenant: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  if (!sub) {
    console.log('❌ No subscription record found in database.');
    console.log('👉 Please go to http://localhost:3001/subscription and subscribe to a plan first!');
    return;
  }

  const currentEnd = new Date(sub.currentPeriodEnd);
  const baseDate = currentEnd.getTime() > Date.now() ? currentEnd : new Date();
  const newEnd = new Date(baseDate.getTime() + 30 * 24 * 60 * 60 * 1000);

  // 1. Extend the subscription validity
  const updated = await prisma.subscription.update({
    where: { id: sub.id },
    data: {
      status: 'ACTIVE',
      autopayEnabled: true,
      mandateStatus: 'ACTIVE',
      cancelAtPeriodEnd: false,
      currentPeriodEnd: newEnd,
      nextBillingAt: newEnd,
    },
    include: { plan: true },
  });

  // 2. Ensure merchant stores are LIVE
  await prisma.store.updateMany({
    where: { tenantId: sub.tenantId, deletedAt: null },
    data: { status: 'LIVE', isPubliclyAccessible: true },
  });

  // 3. Generate a sequential renewal invoice
  const invoiceNumber = `INV-AUTOPAY-${Date.now().toString().slice(-6)}`;
  const invoice = await prisma.subscriptionInvoice.create({
    data: {
      tenantId: sub.tenantId,
      subscriptionId: sub.id,
      invoiceNumber,
      amountPaise: sub.plan.pricePaise,
      currency: 'INR',
      status: 'PAID',
      paidAt: new Date(),
    },
  });

  // 4. Record the renewal payment transaction
  await prisma.subscriptionPayment.create({
    data: {
      invoiceId: invoice.id,
      paymentMethod: 'RAZORPAY_AUTOPAY',
      providerPaymentId: `pay_recur_${Date.now()}`,
      amountPaise: sub.plan.pricePaise,
      status: 'SUCCESS',
      metadata: { simulatedRenewal: true, cycle: 'Month 2' },
    },
  });

  // 5. Record Subscription Event
  await prisma.subscriptionEvent.create({
    data: {
      subscriptionId: sub.id,
      eventType: 'AUTOPAY_RENEWED',
      metadata: {
        newPeriodEnd: newEnd.toISOString(),
        invoiceNumber: invoice.invoiceNumber,
      },
    },
  });

  console.log('✅ Month 2 Automated Renewal Simulated Successfully!');
  console.log(`• Merchant: ${sub.tenant?.name || 'Merchant'}`);
  console.log(`• Plan: ${sub.plan.name} (₹${sub.plan.pricePaise / 100}/mo)`);
  console.log(`• New Extended End Date: ${newEnd.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}`);
  console.log(`• Generated Renewal Invoice: ${invoice.invoiceNumber}`);
  console.log('\n👉 Refresh http://localhost:3001/subscription to see the updated date and new invoice!');
}

main()
  .catch((err) => {
    console.error('❌ Error simulating renewal:', err);
  })
  .finally(() => prisma.$disconnect());
