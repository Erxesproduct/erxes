import { useEffect, useState, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { IconCheck, IconPhone, IconSearch } from '@tabler/icons-react';
import { BagDialog, Checkout } from './bag';
import { phone, productsById, restoredBag, type Bag } from './catalog';
import { Brand, Catalog, Detail, Footer, Home } from './storefront';
import './fonts.css';
import './styles.css';

const storageKey = 'espressomongolia-bag-v1';

function initialBag(): Bag {
  try {
    return restoredBag(window.localStorage.getItem(storageKey));
  } catch {
    return {};
  }
}

function App(): ReactElement {
  const [bag, setBag] = useState<Bag>(initialBag);
  const [notice, setNotice] = useState<{ message: string; success: boolean } | null>(null);
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const id = /^\/products\/(\d+)$/.exec(path)?.[1];
  const product = id ? productsById.get(Number(id)) : undefined;

  useEffect(() => {
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(bag));
    } catch {
      // The cart remains usable in this tab when storage is disabled.
    }
  }, [bag]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return (): void => window.clearTimeout(timer);
  }, [notice]);

  useEffect(() => {
    if (product) document.title = `${product.name} · Espresso Mongolia`;
    if (path === '/checkout') document.title = 'Сонголтоо нягтлах · Espresso Mongolia';
    if (path === '/products') document.title = 'Бараа · Espresso Mongolia';
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, [path, product]);

  function change(productId: number, difference: number): void {
    setBag((previous) => {
      const quantity = Math.min(99, (previous[productId] ?? 0) + difference);
      const next = { ...previous };
      if (quantity > 0) next[productId] = quantity;
      else delete next[productId];
      return next;
    });
  }

  function add(productId: number): void {
    const selected = productsById.get(productId);
    if (!selected || selected.soldOut) return;
    if (bag[productId] >= 99) {
      setNotice({ message: 'Нэг бараанаас 99 хүртэл ширхэг сонгох боломжтой.', success: false });
      return;
    }
    change(productId, 1);
    setNotice({ message: 'Сагсанд нэмлээ.', success: true });
  }

  let page = <section className="shell empty missing"><h1>Хуудас олдсонгүй</h1><a className="text-link" href="/products">Бүх бараа үзэх</a></section>;
  if (path === '/') page = <Home add={add} />;
  if (path === '/products') page = <Catalog add={add} />;
  if (path === '/checkout') page = <Checkout bag={bag} />;
  if (product) page = <Detail product={product} add={add} />;

  return (
    <>
      <a className="skip-link" href="#main">Үндсэн агуулга руу</a>
      <div className="utility">
        <div className="shell utility-inner">
          <span>Капсул кофе, лаа, бэлэг</span>
          <a href={`tel:+976${phone}`}><IconPhone size={15} /> {phone.slice(0, 4)} {phone.slice(4)}</a>
        </div>
      </div>
      <header className="site-header">
        <div className="shell header-inner">
          <Brand />
          <nav aria-label="Үндсэн цэс">
            <a href="/" aria-current={path === '/' ? 'page' : undefined}>Нүүр</a>
            <a href="/products?category=coffee">Кофе</a>
            <a href="/products?category=candles">Лаа, бэлэг</a>
            <a href="/products" aria-current={path === '/products' ? 'page' : undefined}>Бүх бараа</a>
          </nav>
          <div className="header-actions">
            <a className="icon-button" href="/products" aria-label="Бараа хайх"><IconSearch size={22} stroke={1.6} /></a>
            <BagDialog bag={bag} change={change} />
          </div>
        </div>
      </header>
      <main id="main">{page}</main>
      <Footer />
      <div className={notice ? 'toast' : 'sr-only'} role="status">
        {notice && <>{notice.success && <IconCheck size={19} />}{notice.message}</>}
      </div>
    </>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing storefront root');
createRoot(root).render(<App />);
