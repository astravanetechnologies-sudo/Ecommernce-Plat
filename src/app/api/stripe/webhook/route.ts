import { NextRequest, NextResponse } from 'next/server';
import { stripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

// Disable body parsing for webhooks
export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
  const body = await req.text();
  const signature = req.headers.get('stripe-signature');

  if (!signature) {
    return NextResponse.json({ error: 'No signature' }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    // Verify webhook signature
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (error: any) {
    console.error('Webhook signature verification failed:', error.message);
    return NextResponse.json({ error: 'Invalid signature' }, { status: 400 });
  }

  // Handle the event
  try {
    switch (event.type) {
      case 'checkout.session.completed':
        await handleCheckoutSessionCompleted(event.data.object as Stripe.Checkout.Session);
        break;

      case 'payment_intent.succeeded':
        await handlePaymentIntentSucceeded(event.data.object as Stripe.PaymentIntent);
        break;

      case 'payment_intent.payment_failed':
        await handlePaymentIntentFailed(event.data.object as Stripe.PaymentIntent);
        break;

      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error: any) {
    console.error('Webhook handler error:', error);
    return NextResponse.json(
      { error: 'Webhook handler failed' },
      { status: 500 }
    );
  }
}

async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  console.log('Checkout session completed:', session.id);

  const metadata = session.metadata;
  if (!metadata) {
    console.error('No metadata in session');
    return;
  }

  try {
    const items = JSON.parse(metadata.items);
    const shippingAddress = JSON.parse(metadata.shippingAddress);

    // Generate unique order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Create order in database
    const order = await prisma.order.create({
      data: {
        userId: metadata.userId,
        orderNumber,
        status: 'paid', // Stripe payment successful
        total: session.amount_total! / 100, // Convert from cents
        paymentMethod: 'stripe',
        paymentStatus: 'paid',
        transactionId: session.payment_intent as string,
        items: items.map((item: any) => ({
          productId: item.id,
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          sellerId: item.sellerId,
          variantId: item.variantId,
          variantName: item.variantName,
        })),
        shippingAddress,
        customerName: metadata.customerName,
        customerEmail: metadata.customerEmail,
        customerPhone: metadata.customerPhone,
        placedAt: new Date(),
      },
    });

    console.log('Order created:', order.id);

    // TODO: Send order confirmation email
    // TODO: Notify sellers about new orders
  } catch (error) {
    console.error('Error creating order:', error);
    throw error;
  }
}

async function handlePaymentIntentSucceeded(paymentIntent: Stripe.PaymentIntent) {
  console.log('Payment intent succeeded:', paymentIntent.id);
  
  // Update order status if needed
  await prisma.order.updateMany({
    where: { transactionId: paymentIntent.id },
    data: { paymentStatus: 'paid' },
  });
}

async function handlePaymentIntentFailed(paymentIntent: Stripe.PaymentIntent) {
  console.log('Payment intent failed:', paymentIntent.id);
  
  // Update order status
  await prisma.order.updateMany({
    where: { transactionId: paymentIntent.id },
    data: { 
      paymentStatus: 'failed',
      status: 'cancelled',
    },
  });
}
