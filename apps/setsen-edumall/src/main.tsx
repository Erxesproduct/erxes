import { useEffect, useState, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { IconCheck } from '@tabler/icons-react';
import { byId, cartable, cartLines, type Cart } from './catalog';
import { Checkout } from './checkout';
import { Footer, Header } from './components';
import { articles } from './editorial';
import { Home } from './home';
import { Article, Catalog, NotFound, ProductPage, Wishlist } from './pages';
import './fonts.css';
import './styles.css';

const cartKey = 'setsen-edumall.cart.v1';
const savedKey = 'setsen-edumall.saved.v1';

function read(key: string): unknown {
  try {
    return JSON.parse(localStorage.getItem(key) ?? 'null');
  } catch {
    return null;
  }
}

function store(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Keep selections available in the current page if storage is disabled.
  }
}

function initialCart(): Cart {
  const parsed = read(cartKey);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  return Object.fromEntries(Object.entries(parsed).filter(([id, quantity]) => {
    const product = byId.get(Number(id));
    return product && cartable(product) && Number.isInteger(quantity) && quantity > 0 && quantity <= 99;
  }));
}

function initialSaved(): number[] {
  const parsed = read(savedKey);
  return Array.isArray(parsed) ? [...new Set(parsed.filter((id) => typeof id === 'number' && byId.has(id)))] : [];
}

function App(): ReactElement {
  const [cart, setCart] = useState(initialCart);
  const [saved, setSaved] = useState(initialSaved);
  const [notice, setNotice] = useState<{ text: string; success: boolean } | null>(null);
  const path = location.pathname.replace(/\/+$/, '') || '/';
  const item = /^\/products\/(\d+)$/.exec(path)?.[1];
  const product = item ? byId.get(Number(item)) : undefined;
  const article = articles.find((entry) => path === `/articles/${entry.id}`);
  const count = cartLines(cart).reduce((total, entry) => total + entry.quantity, 0);

  useEffect(() => store(cartKey, cart), [cart]);
  useEffect(() => store(savedKey, saved), [saved]);
  useEffect(() => {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }, []);
  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(null), 3000);
    return (): void => window.clearTimeout(timer);
  }, [notice]);

  function change(id: number, delta: number): void {
    const product = byId.get(id);
    if (!product || !cartable(product)) return;
    setCart((previous) => {
      const quantity = Math.min(99, (previous[id] ?? 0) + delta);
      const next = { ...previous };
      if (quantity > 0) next[id] = quantity;
      else delete next[id];
      return next;
    });
  }

  function add(id: number): void {
    if ((cart[id] ?? 0) >= 99) {
      setNotice({ text: 'Нэг бараанаас 99 хүртэл ширхэг сонгоно уу.', success: false });
      return;
    }
    change(id, 1);
    setNotice({ text: 'Сагсанд нэмлээ.', success: true });
  }

  function toggle(id: number): void {
    setSaved((previous) => previous.includes(id) ? previous.filter((entry) => entry !== id) : [...previous, id]);
  }

  const actions = { saved, add, toggle };
  let page = <NotFound />;
  if (path === '/') page = <Home actions={actions} />;
  else if (path === '/products') page = <Catalog actions={actions} />;
  else if (path === '/wishlist') page = <Wishlist actions={actions} />;
  else if (path === '/checkout') page = <Checkout cart={cart} change={change} />;
  else if (product) page = <ProductPage product={product} actions={actions} />;
  else if (article) page = <Article article={article} />;

  return (
    <>
      <a className="skip" href="#main">Үндсэн агуулга руу</a>
      <Header saved={saved.length} count={count} />
      <main id="main">{page}</main>
      <Footer />
      <div role="status" className={notice ? 'toast' : 'sr-only'}>{notice && <>{notice.success && <IconCheck size={18} />}{notice.text}</>}</div>
    </>
  );
}

const root = document.getElementById('root');
if (!root) throw new Error('Missing storefront root');
createRoot(root).render(<App />);
