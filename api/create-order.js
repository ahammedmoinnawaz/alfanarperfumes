import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PRODUCTS_PATH = path.resolve(__dirname, '..', 'products.json');

const MAX_NOTE_KEYS = 15;
const MAX_NOTE_LEN = 256;
const MAX_ITEMS = 50;
const MAX_QTY_PER_ITEM = 99;

function clamp(value, max = MAX_NOTE_LEN) {
  return String(value ?? '').replace(/\s+/g, ' ').trim().slice(0, max);
}

function validateCustomer(customer) {
  if (!customer || typeof customer !== 'object') {
    return { error: 'Customer details are required.' };
  }

  const name = clamp(customer.name, 100);
  const mobileRaw = clamp(customer.mobile, 25);
  const mobileDigits = mobileRaw.replace(/\D/g, '');
  const email = clamp(customer.email, 160);
  const address = clamp(customer.address, 480);
  const pincode = clamp(customer.pincode, 10).replace(/\s+/g, '');

  if (name.length < 2) {
    return { error: 'Please enter a valid full name.' };
  }
  if (mobileDigits.length < 10 || mobileDigits.length > 15) {
    return { error: 'Please enter a valid mobile number (10 to 15 digits).' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: 'Please enter a valid email address.' };
  }
  if (address.length < 5) {
    return { error: 'Please enter a complete delivery address.' };
  }
  if (!/^\d{6}$/.test(pincode)) {
    return { error: 'Please enter a valid 6-digit PIN code.' };
  }

  return {
    data: { name, mobile: mobileRaw, email, address, pincode },
  };
}

function buildRazorpayNotes(customer, verifiedItems, totalInr) {
  const notes = {};
  const setNote = (key, value) => {
    if (Object.keys(notes).length >= MAX_NOTE_KEYS) return false;
    notes[clamp(key, MAX_NOTE_LEN)] = clamp(value, MAX_NOTE_LEN);
    return true;
  };

  setNote('customer_name', customer.name);
  setNote('customer_mobile', customer.mobile);
  setNote('customer_email', customer.email);
  setNote('customer_pincode', customer.pincode);

  if (customer.address.length <= MAX_NOTE_LEN) {
    setNote('customer_address', customer.address);
  } else {
    setNote('customer_address_1', customer.address.slice(0, MAX_NOTE_LEN));
    setNote('customer_address_2', customer.address.slice(MAX_NOTE_LEN, MAX_NOTE_LEN * 2));
  }

  setNote('order_total_inr', totalInr.toFixed(2));
  setNote('item_count', String(verifiedItems.reduce((sum, item) => sum + item.qty, 0)));

  const remainingSlots = MAX_NOTE_KEYS - Object.keys(notes).length;
  if (remainingSlots > 0) {
    const chunks = [];
    let current = '';
    const parts = verifiedItems.map(
      (item) => `${item.name} (${item.size}) x${item.qty} @${item.unitPrice.toFixed(2)}`
    );

    for (const part of parts) {
      const candidate = current ? `${current}; ${part}` : part;
      if (candidate.length <= MAX_NOTE_LEN) {
        current = candidate;
      } else {
        if (current) chunks.push(current);
        current = part.length <= MAX_NOTE_LEN ? part : part.slice(0, MAX_NOTE_LEN - 3) + '...';
      }
    }
    if (current) chunks.push(current);

    for (let i = 0; i < Math.min(chunks.length, remainingSlots); i++) {
      let chunk = chunks[i];
      if (i === remainingSlots - 1 && chunks.length > remainingSlots) {
        chunk = clamp(`${chunk.slice(0, MAX_NOTE_LEN - 12)} (+more)`, MAX_NOTE_LEN);
      }
      setNote(`items_${i + 1}`, chunk);
    }
  }

  return notes;
}

export default async function createOrderHandler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' });
  }

  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) {
    return res.status(503).json({
      error: 'Razorpay is not configured on the server yet. Please set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in your environment.',
    });
  }

  const { customer: rawCustomer, items: rawItems } = req.body || {};

  const customerResult = validateCustomer(rawCustomer);
  if (customerResult.error) {
    return res.status(400).json({ error: customerResult.error });
  }
  const customer = customerResult.data;

  if (!Array.isArray(rawItems) || rawItems.length === 0) {
    return res.status(400).json({ error: 'Your cart is empty.' });
  }
  if (rawItems.length > MAX_ITEMS) {
    return res.status(400).json({ error: `Maximum ${MAX_ITEMS} distinct items per order.` });
  }

  let catalog;
  try {
    const fileContent = await fs.readFile(PRODUCTS_PATH, 'utf-8');
    catalog = JSON.parse(fileContent);
  } catch {
    return res.status(500).json({ error: 'Unable to read product catalog.' });
  }

  const productMap = new Map((catalog.products || []).map((p) => [p.id, p]));
  const currency = catalog.store?.currency || 'INR';

  const verifiedItems = [];
  let totalPaise = 0;

  for (const entry of rawItems) {
    const id = typeof entry?.id === 'string' ? entry.id.trim() : '';
    const size = typeof entry?.size === 'string' ? entry.size.trim() : '';
    const qty = Number(entry?.qty);

    if (!id || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM) {
      return res.status(400).json({ error: 'Invalid cart item or quantity.' });
    }

    const product = productMap.get(id);
    if (!product) {
      return res.status(400).json({ error: `Product not found: ${id}` });
    }

    if (product.stockStatus && product.stockStatus !== 'in_stock') {
      return res.status(400).json({ error: `${product.name} is currently out of stock.` });
    }

    const allowedSizes = Array.isArray(product.sizes) ? product.sizes : [];
    const chosenSize = size || allowedSizes[0] || '';
    if (allowedSizes.length > 0 && !allowedSizes.includes(chosenSize)) {
      return res.status(400).json({ error: `Invalid size selected for ${product.name}.` });
    }

    const sizePrice =
      product.sizePrices && typeof product.sizePrices === 'object'
        ? Number(product.sizePrices[chosenSize])
        : NaN;
    const unitPrice = Number.isFinite(sizePrice) && sizePrice > 0
      ? sizePrice
      : Number(product.numericPrice);

    if (!Number.isFinite(unitPrice) || unitPrice <= 0) {
      return res.status(400).json({
        error: `Price is not yet configured for ${product.name}. Please upload the final product sheet with prices before checkout.`,
      });
    }

    const linePaise = Math.round(unitPrice * 100) * qty;
    totalPaise += linePaise;
    verifiedItems.push({
      id: product.id,
      name: product.name,
      size: chosenSize,
      qty,
      unitPrice,
      lineTotal: linePaise / 100,
    });
  }

  if (totalPaise < 100) {
    return res.status(400).json({ error: 'Order total must be at least 1.00 INR.' });
  }

  const totalInr = totalPaise / 100;
  const notes = buildRazorpayNotes(customer, verifiedItems, totalInr);
  const receipt = `af_${Date.now()}_${crypto.randomBytes(4).toString('hex')}`.slice(0, 40);

  try {
    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString('base64');
    const rzpResponse = await fetch('https://api.razorpay.com/v1/orders', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        amount: totalPaise,
        currency,
        receipt,
        notes,
      }),
    });

    const rzpData = await rzpResponse.json();
    if (!rzpResponse.ok || !rzpData?.id) {
      const description =
        rzpData?.error?.description || 'Failed to create Razorpay order.';
      return res.status(502).json({ error: description });
    }

    return res.status(200).json({
      orderId: rzpData.id,
      amount: rzpData.amount,
      currency: rzpData.currency,
      receipt: rzpData.receipt,
      keyId,
      brandName: catalog.store?.brandName || 'Al-Fanar Perfumes',
      items: verifiedItems,
      total: totalInr,
      customer: {
        name: customer.name,
        email: customer.email,
        mobile: customer.mobile,
      },
    });
  } catch {
    return res.status(502).json({ error: 'Unable to reach Razorpay. Please try again.' });
  }
}
