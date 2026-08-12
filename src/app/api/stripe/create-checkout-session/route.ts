import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { STRIPE_CONFIG, formatAmountForStripe } from '@/lib/stripe';
import { prisma } from '@/lib/prisma';
import Stripe from 'stripe';

const stripeInstance: Stripe | null = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2022-11-15' }) : null;

export async function POST(req: NextRequest) {
  // Check if Stripe is configured
  if (!stripeInstance) {
    return NextResponse.json({ error: 'Stripe is not configured' }, { status: 500 });
  }

  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const { items, shippingAddress, customerInfo } = body;

    if (!items || items.length === 0) {
      return NextResponse.json({ error: 'No items in cart' }, { status: 400 });
    }

    // Calculate total and prepare line items for Stripe
    let total = 0;
    const lineItems = items.map((item: any) => {
      const itemTotal = item.price * item.quantity;
      total += itemTotal;

      return {
        price_data: {
          currency: STRIPE_CONFIG.currency,
          product_data: {
            name: item.name,
            description: item.variantName ? `Variant: ${item.variantName}` : undefined,
            images: item.image ? [item.image] : [],
          },
          unit_amount: formatAmountForStripe(item.price),
        },
        quantity: item.quantity,
      };
    });

  // Create Stripe Checkout Session
const checkoutSession = await stripeInstance.checkout.sessions.create({
  mode: 'payment',
  payment_method_types: STRIPE_CONFIG.paymentMethods,
  line_items: lineItems,
  success_url: STRIPE_CONFIG.successUrl,
  cancel_url: STRIPE_CONFIG.cancelUrl,
  customer_email: session.user.email || customerInfo.email,
  metadata: {
    userId: session.user.id,
    customerName: customerInfo.name,
    customerEmail: customerInfo.email,
    customerPhone: customerInfo.phone,
    shippingAddress: JSON.stringify(shippingAddress),
    items: JSON.stringify(items),
  },
  shipping_address_collection: {
    allowed_countries: ['PK'], // Pakistan
  },
});

    return NextResponse.json({
      sessionId: checkoutSession.id,
      url: checkoutSession.url,
    });
  } catch (error: any) {
    console.error('Stripe Checkout Error:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}
