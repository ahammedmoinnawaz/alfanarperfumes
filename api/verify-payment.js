import crypto from 'crypto';

export default async function verifyPaymentHandler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keySecret) {
    return res.status(503).json({
      verified: false,
      error: 'Razorpay secret key is not configured on the server.',
    });
  }

  const {
    razorpay_order_id: orderId,
    razorpay_payment_id: paymentId,
    razorpay_signature: signature,
  } = req.body || {};

  if (
    typeof orderId !== 'string' ||
    typeof paymentId !== 'string' ||
    typeof signature !== 'string' ||
    !orderId.trim() ||
    !paymentId.trim() ||
    !signature.trim() ||
    orderId.length > 100 ||
    paymentId.length > 100 ||
    signature.length > 256
  ) {
    return res.status(400).json({
      verified: false,
      error: 'Missing or invalid payment verification parameters.',
    });
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${orderId.trim()}|${paymentId.trim()}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const providedBuf = Buffer.from(signature.trim(), 'utf8');

  const isValid =
    expectedBuf.length === providedBuf.length &&
    crypto.timingSafeEqual(expectedBuf, providedBuf);

  if (!isValid) {
    return res.status(400).json({
      verified: false,
      error: 'Payment signature verification failed.',
    });
  }

  return res.status(200).json({
    verified: true,
    orderId: orderId.trim(),
    paymentId: paymentId.trim(),
    message: 'Payment verified successfully.',
  });
}
