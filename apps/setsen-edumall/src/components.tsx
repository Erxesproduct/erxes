import { useState, type ReactElement, type ReactNode } from 'react';
import { Button } from 'erxes-ui/components/button';
import { Input } from 'erxes-ui/components/input';
import {
  IconArrowRight, IconArrowUpRight, IconBrandFacebook, IconBrandInstagram, IconChevronDown,
  IconHeart, IconMenu2, IconPhone, IconPlus, IconSearch, IconShoppingBag, IconUser,
} from '@tabler/icons-react';
import {
  amount, cartable, catalogLink, categories, image, money, officialOrders, productLink, shop, source,
  type Product,
} from './catalog';

export interface ShopActions {
  saved: readonly number[];
  add: (id: number) => void;
  toggle: (id: number) => void;
}

export function Brand(): ReactElement {
  return (
    <a className="brand" href="/" aria-label="Setsen Edumall нүүр хуудас">
      <span className="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
      <span className="brand-word">SETSEN<small>EDUMALL</small></span>
    </a>
  );
}

export function Header({ saved, count }: { saved: number; count: number }): ReactElement {
  const [search, setSearch] = useState(false);
  return (
    <>
      <div className="ribbon">
        <div className="shell ribbon-inner">
          <span>Монгол өв соёл — Бяцхан ертөнцийн том нээлт.</span>
          <a href={`tel:+976${shop.phone}`}><IconPhone size={15} /> 8808 5945</a>
        </div>
      </div>
      <header className="header">
        <div className="shell header-inner">
          <Brand />
          <nav className="navigation" aria-label="Үндсэн цэс">
            <a href="/" aria-current={location.pathname === '/' ? 'page' : undefined}>Нүүр</a>
            <a href="/products">Бүх бүтээгдэхүүн</a>
            <details className="mega">
              <summary>Ангилал <IconChevronDown size={15} /></summary>
              <div className="mega-panel">
                {categories.map((category) => <a key={category.id} href={catalogLink({ category: category.id })}><img src={`/art/${category.id}.webp`} alt="" />{category.title}</a>)}
              </div>
            </details>
            <a href="/#nas">Насны сонголт</a>
            <a href={catalogLink({ category: 'heritage' })}>Монгол тоглоом</a>
            <a href="/#about">Бидний тухай</a>
          </nav>
          <div className="header-actions">
            <Button className="icon-btn search-toggle" aria-label="Хайх" aria-expanded={search} onClick={() => setSearch(!search)}><IconSearch size={22} stroke={1.8} /></Button>
            <a className="icon-btn account-icon" href={officialOrders} aria-label="Миний бүртгэл, захиалга"><IconUser size={22} stroke={1.8} /></a>
            <a className="icon-btn" href="/wishlist" aria-label={`Хадгалсан бараа, ${saved}`}><IconHeart size={22} stroke={1.8} />{saved > 0 && <span className="counter">{saved}</span>}</a>
            <a className="icon-btn cart-icon" href="/checkout" aria-label={`Сагс, ${count} бараа`}><IconShoppingBag size={21} stroke={1.8} />{count > 0 && <span className="counter">{count}</span>}</a>
          </div>
          <details className="mobile-nav">
            <summary aria-label="Цэс"><IconMenu2 size={21} /> Цэс</summary>
            <nav aria-label="Гар утасны цэс">
              <a href="/">Нүүр</a><a href="/products">Бүх бүтээгдэхүүн</a><a href="/#nas">Насны сонголт</a>
              <a href={catalogLink({ category: 'heritage' })}>Монгол тоглоом</a><a href="/#about">Бидний тухай</a><a href={officialOrders}>Миний захиалга</a>
              <a href="/#angilal">Ангилал</a>
            </nav>
          </details>
        </div>
        {search && (
          <form className="shell header-search" action="/products" role="search">
            <Input required autoFocus name="q" type="search" aria-label="Бүтээгдэхүүн хайх" placeholder="Тоглоомын нэрээр хайх" />
            <Button className="button red" type="submit"><IconSearch size={19} /> Хайх</Button>
          </form>
        )}
      </header>
    </>
  );
}

export function Heading({ title, children }: { title: string; children?: ReactNode }): ReactElement {
  return <div className="section-heading"><h2>{title}</h2>{children}</div>;
}

export function ProductImage({ product, index = 0, eager = false, decorative = false }: { product: Product; index?: number; eager?: boolean; decorative?: boolean }): ReactElement {
  const url = image(product, index);
  return url
    ? <img src={url} alt={decorative ? '' : product.name} loading={eager ? 'eager' : 'lazy'} decoding="async" />
    : <div className="no-image"><IconShoppingBag size={34} stroke={1.2} /><span>Зураг нийтлэгдээгүй</span></div>;
}

export function Price({ product }: { product: Product }): ReactElement {
  return (
    <div className="price">
      <strong>{amount(product) === null ? 'Үнэ лавлах' : money(amount(product) ?? 0)}</strong>
      {product.sale !== null && product.price !== null && <del>{money(product.price)}</del>}
    </div>
  );
}

export function ProductCard({ product, saved, toggle, add }: ShopActions & { product: Product }): ReactElement {
  const favorite = saved.includes(product.id);
  const discount = product.sale !== null && product.price
    ? Math.round((product.price - product.sale) / product.price * 100)
    : 0;
  const label = product.soldOut ? 'Дууссан' : discount > 0 ? `−${discount}%` : product.bestseller ? 'Эрэлттэй' : product.recent ? 'Шинэ' : '';
  return (
    <article className="product-card">
      <div className="product-visual">
        <a href={productLink(product)} tabIndex={-1} aria-hidden="true"><ProductImage product={product} decorative /></a>
        {label && <span className={`product-label ${discount && !product.soldOut ? 'discount' : ''}`}>{label}</span>}
        <Button className={`icon-btn save ${favorite ? 'saved' : ''}`} aria-pressed={favorite} aria-label={`${product.name} хадгалах`} onClick={() => toggle(product.id)}><IconHeart size={19} stroke={1.8} /></Button>
      </div>
      <div className="product-info">
        <h3><a href={productLink(product)}>{product.name}</a></h3>
        <div className="product-bottom">
          <Price product={product} />
          {cartable(product) ? (
            <Button className="add-btn" aria-label={`${product.name} сагслах`} onClick={() => add(product.id)}><IconPlus size={19} /></Button>
          ) : (
            <a className="add-btn details-btn" href={productLink(product)} aria-label={`${product.name} дэлгэрэнгүй`}><IconArrowUpRight size={18} /></a>
          )}
        </div>
      </div>
    </article>
  );
}

export function Grid({ items, actions }: { items: readonly Product[]; actions: ShopActions }): ReactElement {
  return <div className="product-grid">{items.map((product) => <ProductCard key={product.id} product={product} {...actions} />)}</div>;
}

export function Footer(): ReactElement {
  return (
    <footer className="footer">
      <div className="ornament" aria-hidden="true"></div>
      <div className="shell footer-main">
        <div><Brand /><p>Тоглоомоор дамжуулан ирээдүйг бүтээе.</p><p>Хүүхдийн төсөөлөл, сэтгэхүйг дэмжих тоглоом, сургалтын хэрэглэгдэхүүн.</p></div>
        <div><h2>Ангилал</h2>{categories.slice(0, 4).map((category) => <a key={category.id} href={catalogLink({ category: category.id })}>{category.title}</a>)}</div>
        <div><h2>Хэрэглэгчийн тусламж</h2><a href="/checkout">Хүргэлт, төлбөр</a><a href={officialOrders}>Миний захиалга</a><a href={`${source}/faq`}>Түгээмэл асуулт</a><a href="/#about">Бидний тухай</a></div>
        <div><h2>Холбоо барих</h2><a href={`tel:+976${shop.phone}`}>8808 5945</a><a href={`mailto:${shop.email}`}>{shop.email}</a><div className="social"><a className="icon-btn" href={shop.facebook_url} aria-label="Facebook"><IconBrandFacebook size={20} /></a><a className="icon-btn" href={shop.instagram_url} aria-label="Instagram"><IconBrandInstagram size={20} /></a></div></div>
      </div>
      <div className="shell footer-bottom"><span>© Setsen Edumall</span><a href={source}>Албан ёсны дэлгүүр <IconArrowRight size={16} /></a></div>
    </footer>
  );
}
