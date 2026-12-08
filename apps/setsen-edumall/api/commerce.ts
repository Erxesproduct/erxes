import type { IncomingMessage, ServerResponse } from 'node:http';
import catalog from '../data/catalog.json' with { type: 'json' };
import { cartUnitPrice } from '../src/cart-pricing.mjs';
import { quotedFee } from '../src/delivery.mjs';

const byId = new Map(catalog.products.map((product) => [product.id, product]));

interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  freeFrom?: number | null;
  freeAbove?: number | null;
  minimum?: number | null;
  note?: string;
}

interface Request extends IncomingMessage {
  body?: unknown;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === 'object' && !Array.isArray(value));
}

function isMinor(value: unknown): value is number {
  return typeof value === 'number' && Number.isSafeInteger(value) && value >= 0;
}

function httpsUrl(value: unknown): URL | undefined {
  if (typeof value !== 'string') return undefined;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' && !url.username && !url.password ? url : undefined;
  } catch {
    return undefined;
  }
}

function zoneList(): DeliveryZone[] {
  if (!process.env.SETSEN_DELIVERY_ZONES) return catalog.delivery;
  const parsed: unknown = JSON.parse(process.env.SETSEN_DELIVERY_ZONES ?? '[]');
  if (!Array.isArray(parsed)) throw new Error('Invalid delivery options');
  return parsed.map((zone: unknown) => {
    if (!isRecord(zone) || typeof zone.id !== 'string' || !zone.id
      || typeof zone.name !== 'string' || !zone.name || !isMinor(zone.fee)
      || (zone.freeFrom !== undefined && !isMinor(zone.freeFrom))
      || (zone.minimum !== undefined && !isMinor(zone.minimum))) throw new Error('Invalid delivery option');
    return { id: zone.id, name: zone.name, fee: zone.fee, freeFrom: zone.freeFrom, minimum: zone.minimum };
  });
}

function send(response: ServerResponse, status: number, body: object): void {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(body));
}

async function requestBody(request: Request): Promise<unknown> {
  if (request.body !== undefined) return request.body;
  let contents = '';
  for await (const chunk of request) {
    contents += String(chunk);
    if (contents.length > 16_384) throw new Error('Request too large');
  }
  return JSON.parse(contents);
}

// Vercel calls this Node function as the default route handler.
export default async function commerce(request: Request, response: ServerResponse): Promise<void> {
  const merchant = httpsUrl(process.env.SETSEN_CHECKOUT_API_URL);
  const paymentOrigin = httpsUrl(process.env.SETSEN_CHECKOUT_ORIGIN)?.origin;
  const credential = process.env.SETSEN_CHECKOUT_API_TOKEN;
  const approvedZones = process.env.SETSEN_DELIVERY_ZONES;
  const ready = Boolean(merchant && paymentOrigin && credential && approvedZones);
  let zones: DeliveryZone[];
  try {
    zones = zoneList();
  } catch {
    send(response, 503, { error: 'Хүргэлтийн тохиргоог дэлгүүрээс лавлана уу.' });
    return;
  }
  if (request.method === 'GET') {
    send(response, 200, { enabled: ready && zones.length > 0, zones });
    return;
  }
  if (request.method !== 'POST') {
    response.setHeader('Allow', 'GET, POST');
    send(response, 405, { error: 'Зөвшөөрөгдөөгүй хүсэлт.' });
    return;
  }
  if (!merchant || !paymentOrigin || !credential || !approvedZones || !zones.length) {
    send(response, 503, { error: 'Төлбөр, хүргэлтээ дэлгүүрээс баталгаажуулна уу.' });
    return;
  }
  const { host, origin } = request.headers;
  const loopback = /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(host ?? '');
  if (origin && origin !== `https://${host}` && !(loopback && origin === `http://${host}`)) {
    send(response, 403, { error: 'Хүсэлтийн эх үүсвэр тохирохгүй байна.' });
    return;
  }
  try {
    const input = await requestBody(request);
    if (!isRecord(input) || !Array.isArray(input.items) || !input.items.length || input.items.length > 50
      || typeof input.key !== 'string' || !/^[a-f0-9-]{36}$/i.test(input.key)) throw new Error('Invalid cart');
    const zone = zones.find((entry) => entry.id === input.zone);
    if (!zone) throw new Error('Invalid delivery zone');
    const seen = new Set<number>();
    const lines = input.items.map((row: unknown) => {
      if (!isRecord(row) || !isMinor(row.id) || !isMinor(row.quantity)
        || row.quantity === 0 || row.quantity > 99 || seen.has(row.id)) throw new Error('Invalid quantity or item');
      const product = byId.get(row.id);
      if (!product) throw new Error('Unavailable item');
      const unit = cartUnitPrice(product);
      if (unit === null) throw new Error('Unavailable price');
      seen.add(row.id);
      return { sourceProductId: row.id, quantity: row.quantity, expectedUnitPriceMinor: unit };
    });
    const subtotalMinor = lines.reduce((total, item) => total + item.quantity * item.expectedUnitPriceMinor, 0);
    const deliveryFeeMinor = quotedFee(zone, subtotalMinor);
    if (deliveryFeeMinor === null) {
      send(response, 400, { error: 'Сагсны дүн сонгосон бүсийн хүргэлтийн доод хэмжээнд хүрээгүй байна.' });
      return;
    }
    try {
      const result = await fetch(merchant, {
        method: 'POST',
        redirect: 'error',
        signal: AbortSignal.timeout(10_000),
        headers: {
          Authorization: `Bearer ${credential}`,
          'Content-Type': 'application/json',
          'Idempotency-Key': input.key,
        },
        body: JSON.stringify({
          currency: 'MNT', lines, subtotalMinor, deliveryFeeMinor, deliveryZoneId: zone.id,
          expectedTotalMinor: subtotalMinor + deliveryFeeMinor, paymentProvider: 'qpay', receiptProvider: 'ebarimt',
        }),
      });
      if (!result.ok) throw new Error('Merchant order service unavailable');
      const body: unknown = await result.json();
      const checkout = isRecord(body) ? httpsUrl(body.checkoutUrl) : undefined;
      if (checkout?.origin !== paymentOrigin) throw new Error('Unexpected checkout destination');
      send(response, 200, { checkoutUrl: checkout.href });
    } catch {
      send(response, 502, { error: 'Дэлгүүртэй холбогдож чадсангүй. Дахин оролдох эсвэл утсаар лавлаарай.' });
    }
  } catch {
    send(response, 400, { error: 'Сагс болон хүргэлтийн бүсээ шалгана уу.' });
  }
}
