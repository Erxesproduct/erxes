import { useEffect, useRef, useState, type ReactElement } from 'react';
import { Button } from 'erxes-ui/components/button';
import { IconArrowLeft, IconArrowRight, IconBrandMessenger, IconCopy, IconMinus, IconPhone, IconPlus, IconShoppingBag, IconX } from '@tabler/icons-react';
import { cartLines, money, officialOrders, productLink, shop, source, type Cart } from './catalog';
import { ProductImage } from './components';
import { quotedFee } from './delivery.mjs';

interface DeliveryZone {
  id: string;
  name: string;
  fee: number;
  freeFrom?: number | null;
  freeAbove?: number | null;
  minimum?: number | null;
  note?: string;
}

interface CommerceOptions {
  enabled: boolean;
  zones: DeliveryZone[];
}

export function Checkout({ cart, change }: { cart: Cart; change: (id: number, delta: number) => void }): ReactElement {
  const [config, setConfig] = useState<CommerceOptions | null>(null);
  const [zoneId, setZoneId] = useState('');
  const [pending, setPending] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');
  const checkout = useRef({ selection: '', key: '' });
  const lines = cartLines(cart);
  const subtotal = lines.reduce((sum, line) => sum + line.quantity * line.unit, 0);
  const zone = config?.zones.find((entry) => entry.id === zoneId);
  const fee = zone ? quotedFee(zone, subtotal) : null;
  const summary = [
    'Setsen Edumall — Бараа лавлах',
    ...lines.map(({ product, quantity, unit }) => `${product.name} (#${product.id}): ${quantity} × ${money(unit)}`),
    `Барааны дүн: ${money(subtotal)}`,
    ...(zone && fee !== null ? [`Хүргэлт: ${zone.name}, ${money(fee)}`] : []),
    'Үлдэгдэл, хүргэлт, төлбөрийн мэдээллийг баталгаажуулж өгнө үү.',
  ].join('\n');

  useEffect(() => {
    const controller = new AbortController();
    fetch('/api/commerce', { signal: controller.signal }).then(async (response) => {
      if (!response.ok) throw new Error('Merchant checkout unavailable');
      const options: CommerceOptions = await response.json();
      setConfig(options);
    }).catch(() => {
      if (!controller.signal.aborted) setConfig({ enabled: false, zones: [] });
    });
    return (): void => controller.abort();
  }, []);

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(summary);
      setNotice('Жагсаалтыг хууллаа. Messenger-т буулгаад илгээгээрэй.');
    } catch {
      setNotice('Доорх жагсаалтаас мэдээллээ сонгож хуулна уу.');
    }
  }

  async function begin(): Promise<void> {
    if (!zone || pending || !lines.length) return;
    const items = lines.map(({ product, quantity }) => ({ id: product.id, quantity }));
    const selection = JSON.stringify({ items, zone: zone.id });
    if (checkout.current.selection !== selection) checkout.current = { selection, key: crypto.randomUUID() };
    setPending(true);
    setError('');
    try {
      const response = await fetch('/api/commerce', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ items, zone: zone.id, key: checkout.current.key }),
      });
      const result: { checkoutUrl?: string; error?: string } = await response.json();
      if (!response.ok || !result.checkoutUrl) throw new Error(result.error ?? 'Төлбөрийн хуудас нээгдсэнгүй.');
      location.assign(result.checkoutUrl);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : 'Дахин оролдоно уу.');
      setPending(false);
    }
  }

  return (
    <section className="shell section interior">
      <a className="text-link back" href="/products"><IconArrowLeft size={18} /> Тоглоом үзэх</a>
      <h1>Таны сагс</h1>
      {lines.length > 0 ? (
        <div className="checkout-grid">
          <div className="checkout-box">
            <h2>Сонгосон бараа</h2>
            <ul className="bag-items">
              {lines.map(({ product, quantity, unit }) => (
                <li className="bag-item" key={product.id}>
                  <a className="bag-photo" href={productLink(product)} tabIndex={-1} aria-hidden="true"><ProductImage product={product} decorative /></a>
                  <div><a href={productLink(product)}>{product.name}</a><p>{money(unit)}</p>
                    <div className="quantity">
                      <Button disabled={quantity <= 1} className="icon-btn" aria-label={`${product.name} тоог хасах`} onClick={() => change(product.id, -1)}><IconMinus size={16} /></Button>
                      <span>{quantity}</span>
                      <Button disabled={quantity >= 99} className="icon-btn" aria-label={`${product.name} тоог нэмэх`} onClick={() => change(product.id, 1)}><IconPlus size={16} /></Button>
                    </div>
                  </div>
                  <strong>{money(unit * quantity)}</strong>
                  <Button className="icon-btn" aria-label={`${product.name} сагснаас хасах`} onClick={() => change(product.id, -quantity)}><IconX size={17} /></Button>
                </li>
              ))}
            </ul>
            <div className="total"><span>Барааны дүн</span><strong>{money(subtotal)}</strong></div>
          </div>
          <div className="checkout-box checkout-contact">
            <h2>Хүргэлт, төлбөр</h2>
            {config === null && <p role="status">Хүргэлтийн мэдээлэл шалгаж байна…</p>}
            {Boolean(config?.zones.length) && <label>Хүргэлтийн бүс<select value={zoneId} onChange={(event) => setZoneId(event.currentTarget.value)}>
              <option value="">Бүсээ сонгоно уу</option>{config?.zones.map((entry) => <option key={entry.id} value={entry.id}>{entry.name}</option>)}
            </select></label>}
            {zone?.note && <p className="muted filter-help">{zone.note}</p>}
            {zone && fee === null && <p role="status">Барааны дүн хүргэлтийн доод хэмжээнд хүрээгүй байна. Салбараас авах боломжийг лавлаарай.</p>}
            {fee !== null && <><div className="total"><span>Хүргэлтийн төлбөр</span><strong>{money(fee)}</strong></div><div className="total"><span>{config?.enabled ? 'Нийт' : 'Урьдчилсан нийт'}</span><strong>{money(subtotal + fee)}</strong></div></>}
            {config?.enabled && <Button className="button red" disabled={fee === null || pending} onClick={begin}>{pending ? 'Түр хүлээнэ үү…' : 'Төлбөр рүү шилжих'} <IconArrowRight size={18} /></Button>}
            {error && <p role="alert">{error}</p>}
            <p>Жагсаалтаа дэлгүүрт илгээж үлдэгдэл, хүргэлт, төлбөрийг баталгаажуулаарай.</p>
            <div className="checkout-actions">
              <Button className="button red" onClick={copy}><IconCopy size={18} /> Жагсаалт хуулах</Button>
              <a className="button cream" href="https://www.facebook.com/messages/t/100072132214964" target="_blank" rel="noreferrer"><IconBrandMessenger size={18} /> Messenger</a>
            </div>
            {notice && <p role="status">{notice}</p>}
            <details><summary>Хуулах жагсаалтыг харах</summary><pre>{summary}</pre></details>
          </div>
        </div>
      ) : <div className="empty"><IconShoppingBag size={38} /><p>Сагс хоосон байна.</p><a className="button red" href="/products">Тоглоом үзэх <IconArrowRight size={18} /></a></div>}
      {!lines.length && config?.zones.map((entry) => <p className="filter-help" key={entry.id}>{entry.name} · Хүргэлт {money(entry.fee)}{entry.note && <><br />{entry.note}</>}</p>)}
      <div className="checkout-links"><a className="text-link" href={officialOrders}>Миний захиалгын төлөв <IconArrowRight size={17} /></a><a className="text-link" href={`${source}/shopping-cart`}>Албан ёсны дэлгүүрийн сагс</a><a className="text-link" href={`tel:+976${shop.phone}`}><IconPhone size={17} /> 8808 5945</a></div>
    </section>
  );
}
