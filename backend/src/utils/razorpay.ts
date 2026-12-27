import Razorpay from 'razorpay';
import crypto from 'crypto';

export const razorpay = new Razorpay({
  key_id: process.env.RAZORPAY_KEY_ID!,
  key_secret: process.env.RAZORPAY_KEY_SECRET!,
});

export interface CreateOrderOptions {
  amount: number;
  currency?: string;
  receipt?: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  entity: string;
  amount: number;
  amount_paid: number;
  amount_due: number;
  currency: string;
  receipt: string;
  offer_id: string | null;
  status: string;
  attempts: number;
  notes: Record<string, string>;
  created_at: number;
}

export const createRazorpayOrder = async (
  options: CreateOrderOptions
): Promise<RazorpayOrderResponse> => {
  try {
    console.log('Creating Razorpay order with options:', options);
    console.log('Razorpay credentials check:', {
      key_id: process.env.RAZORPAY_KEY_ID ? 'Present' : 'Missing',
      key_secret: process.env.RAZORPAY_KEY_SECRET ? 'Present' : 'Missing'
    });

    const orderOptions = {
      amount: Math.round(options.amount * 100), // Convert to paise
      currency: options.currency || 'INR',
      receipt: options.receipt || `receipt_${Date.now()}`,
      notes: options.notes || {},
    };

    console.log('Razorpay order options:', orderOptions);
    
    const order = await razorpay.orders.create(orderOptions);
    console.log('Razorpay order created successfully:', order.id);
    return order as RazorpayOrderResponse;
  } catch (error: any) {
    console.error('Razorpay order creation failed - Full error:', error);
    console.error('Error details:', {
      message: error.message,
      statusCode: error.statusCode,
      description: error.description,
      source: error.source,
      step: error.step,
      reason: error.reason,
      metadata: error.metadata
    });
    throw new Error(`Failed to create Razorpay order: ${error.message || JSON.stringify(error)}`);
  }
};

export const verifyRazorpayPayment = (
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string
): boolean => {
  try {
    const body = razorpayOrderId + '|' + razorpayPaymentId;
    const expectedSignature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET!)
      .update(body.toString())
      .digest('hex');

    return expectedSignature === razorpaySignature;
  } catch (error) {
    console.error('Razorpay payment verification failed:', error);
    return false;
  }
};

export const fetchPaymentDetails = async (paymentId: string) => {
  try {
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
  } catch (error: any) {
    console.error('Failed to fetch payment details:', error);
    throw new Error(`Failed to fetch payment details: ${error.message}`);
  }
};

export const refundPayment = async (
  paymentId: string,
  amount?: number,
  notes?: Record<string, string>
) => {
  try {
    const refundOptions: any = {
      notes: notes || {},
    };

    if (amount) {
      refundOptions.amount = Math.round(amount * 100); // Convert to paise
    }

    const refund = await razorpay.payments.refund(paymentId, refundOptions);
    return refund;
  } catch (error: any) {
    console.error('Razorpay refund failed:', error);
    throw new Error(`Failed to process refund: ${error.message}`);
  }
};

export const calculateTax = (amount: number, taxRate: number = 18): number => {
  return Math.round(amount * (taxRate / 100) * 100) / 100;
};

export const calculateShipping = (
  totalAmount: number,
  country: string = 'IN',
  state?: string
): number => {
  if (country === 'IN') {
    return totalAmount >= 50000 ? 0 : 500; // Free shipping above ₹50,000
  } else {
    return 2500; // International shipping
  }
};

export const formatRazorpayAmount = (amount: number): number => {
  return Math.round(amount * 100);
};

export const formatDisplayAmount = (amountInPaise: number): number => {
  return Math.round(amountInPaise) / 100;
};