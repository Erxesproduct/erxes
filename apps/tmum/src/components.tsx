import { useState, type ReactElement, type ReactNode } from 'react';
import { Button } from 'erxes-ui/components/button';
import { Input } from 'erxes-ui/components/input';
import {
  IconArrowRight, IconArrowUpRight, IconBrandFacebook, IconBrandInstagram, IconChevronDown,
  IconHeart, IconMenu2, IconPhone, IconPlus, IconSearch, IconShoppingBag, IconUser,
} from '@tabler/icons-react';
import { amount, cartable, catalogLink, categories, image, money, officialOrders, productLink, shop, source, type Product } from './catalog';

export interface ShopActions {
  saved: readonly number[];
  add: (id: number) => void;
  toggle: (id: number) => void;
}

export function Brand(): ReactElement {
  return (
    <a className="brand" href="/" aria-label="Тавтай морил үр минь нүүр хуудас">
      <img src="/art/logo.webp" alt="" width="43" height="43" />
      <span>ТАВТАЙ МОРИЛ<br /><strong>ҮР МИНЬ</strong></span>
    </a>
  );
}

export function Header({ saved, count }: { saved: number; count: number }): ReactElement {
  const [search, setSearch] = useState(false);
  return (
    <>
      <div className="announcement">
        <div className="shell announcement-inner">
          <span>Хамгийн нандин мөчүүдийг мартагдашгүй дурсамж болгоё.</span>
          <a href={`tel:+976${shop.phone}`}><IconPhone size={15} /> 6000 8919</a>
        </div>
      </div>
      <header className="header">
        <div className="shell header-inner">
          <Brand />
          <nav className="navigation" aria-label="Үндсэн цэс">
            <a href="/" aria-current={location.pathname === '/' ? 'page' : undefined}>Нүүр</a>
            <a href="/products">Бүтээгдэхүүн</a>
            <details className="mega">
              <summary>Ангилал <IconChevronDown size={15} /></summary>
              <div className="mega-panel">
                {categories.map((category) => <a key={category.id} href={catalogLink({ category: category.id })}><img src={`/art/${category.photo}.webp`} alt="" loading="lazy" />{category.title}</a>)}
              </div>
            </details>
            <a href="/#gifts">Бэлгийн санаа</a>
            <a href="/#about">Бидний тухай</a>
            <a href="#contact">Холбоо барих</a>
          </nav>
          <div className="header-actions">
            <Button className="icon-btn search-toggle" aria-label="Хайх" aria-expanded={search} onClick={() => setSearch(!search)}><IconSearch size={22} stroke={1.6} /></Button>
            <a className="icon-btn account-icon" href={officialOrders} aria-label="Миний бүртгэл, захиалга"><IconUser size={21} stroke={1.6} /></a>
            <a className="icon-btn" href="/wishlist" aria-label={`Хадгалсан бараа, ${saved}`}><IconHeart size={21} stroke={1.6} />{saved > 0 && <span className="counter">{saved}</span>}</a>
            <a className="icon-btn cart-icon" href="/checkout" aria-label={`Сагс, ${count} бараа`}><IconShoppingBag size={21} stroke={1.6} />{count > 0 && <span className="counter">{count}</span>}</a>
          </div>
          <details className="mobile-nav">
            <summary aria-label="Цэс"><IconMenu2 size={22} /></summary>
            <nav aria-label="Гар утасны цэс" onClick={(event) => {
              if (event.target instanceof Element && event.target.closest('a')) event.currentTarget.closest('details')?.removeAttribute('open');
            }}>
              <a href="/">Нүүр</a><a href="/products">Бүтээгдэхүүн</a><a href="/#categories">Ангилал</a>
              <a href="/#gifts">Бэлгийн санаа</a><a href="/#about">Бидний тухай</a><a href="#contact">Холбоо барих</a><a href={officialOrders}>Миний захиалга</a>
            </nav>
          </details>
        </div>
        {search && <form className="shell header-search" action="/products" role="search">
          <Input required autoFocus name="q" type="search" aria-label="Бүтээгдэхүүн хайх" placeholder="Тэмдэглэл, карт, бэлэг хайх" />
          <Button className="button red" type="submit"><IconSearch size={19} /> Хайх</Button>
        </form>}
      </header>
    </>
  );
}

export function Heading({ title, children }: { title: string; children?: ReactNode }): ReactElement {
  return <div className="section-heading"><h2>{title}</h2>{children}</div>;
}

export function ProductImage({ product, index = 0, eager = false, decorative = false }: { product: Product; index?: number; eager?: boolean; decorative?: boolean }): ReactElement {
  const photo = image(product, index);
  const [failed, setFailed] = useState('');
  return photo && failed !== photo
    ? <img src={photo} alt={decorative ? '' : product.name} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setFailed(photo)} />
    : <div className="no-image"><IconShoppingBag size={32} stroke={1.2} /><span>Зураг нийтлэгдээгүй</span></div>;
}

export function Price({ product }: { product: Product }): ReactElement {
  const current = amount(product);
  return (
    <div className="price">
      <strong>{current === null ? 'Үнэ лавлах' : money(current)}</strong>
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
        <Button className={`icon-btn save ${favorite ? 'saved' : ''}`} aria-pressed={favorite} aria-label={`${product.name} хадгалах`} onClick={() => toggle(product.id)}><IconHeart size={19} stroke={1.6} /></Button>
      </div>
      <div className="product-info">
        <h3><a href={productLink(product)}>{product.name}</a></h3>
        <div className="product-bottom">
          <Price product={product} />
          {cartable(product) ? <Button className="add-btn" aria-label={`${product.name} сагслах`} onClick={() => add(product.id)}><IconPlus size={19} /></Button>
            : <a className="add-btn details-btn" href={productLink(product)} aria-label={`${product.name} дэлгэрэнгүй`}><IconArrowUpRight size={18} /></a>}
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
    <footer className="footer" id="contact">
      <div className="shell footer-main">
        <div><Brand /><p>Өнөөдрийн жижигхэн мөчүүд маргаашийн хамгийн үнэтэй дурсамж болно.</p></div>
        <div><h2>Бүтээгдэхүүн</h2>{categories.filter((entry) => ['pregnancy', 'baby', 'planner', 'gifts'].includes(entry.id)).map((category) => <a key={category.id} href={catalogLink({ category: category.id })}>{category.title}</a>)}</div>
        <div><h2>Хэрэглэгчийн тусламж</h2><a href="/checkout">Хүргэлт, төлбөр</a><a href={officialOrders}>Миний захиалга</a><a href={`${source}/faq`}>Түгээмэл асуулт</a><a href="/#about">Бидний тухай</a></div>
        <div><h2>Холбоо барих</h2><a href={`tel:+976${shop.phone}`}>6000 8919</a>{shop.email && <a href={`mailto:${shop.email}`}>{shop.email}</a>}<p>{shop.address}</p><div className="social"><a className="icon-btn" href={shop.instagram_url} aria-label="Instagram"><IconBrandInstagram size={19} /></a><a className="icon-btn" href={shop.facebook_url} aria-label="Facebook"><IconBrandFacebook size={19} /></a></div></div>
      </div>
      <div className="shell footer-bottom"><span>© Тавтай морил үр минь</span><a href={source}>Албан ёсны дэлгүүр <IconArrowRight size={16} /></a></div>
    </footer>
  );
}
