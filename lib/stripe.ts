import Stripe from 'stripe';

if (!process.env.STRIPE_SECRET_KEY) {
  throw new Error('STRIPE_SECRET_KEY is not set in environment variables');
}

// Initialize Stripe with your secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
  apiVersion: '2024-12-18.acacia',
  typescript: true,
});

// Stripe configuration constants
export const STRIPE_CONFIG = {
  currency: 'pkr', // Pakistani Rupee
  paymentMethods: ['card'], // Can add more: 'alipay', 'wechat_pay', etc.
  successUrl: `${process.env.NEXTAUTH_URL}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
  cancelUrl: `${process.env.NEXTAUTH_URL}/checkout/cancel`,
};

// Helper function to format amount for Stripe (convert to smallest currency unit)
export function formatAmountForStripe(amount: number, currency: string = 'pkr'): number {
  // PKR doesn't use decimal places, so multiply by 1
  // For USD, you'd multiply by 100 (cents)
  return Math.round(amount);
}

// Helper function to format amount from Stripe (convert from smallest currency unit)
export function formatAmountFromStripe(amount: number, currency: string = 'pkr'): number {
  return amount;
}
