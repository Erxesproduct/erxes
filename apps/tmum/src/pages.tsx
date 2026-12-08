import { useState, type ReactElement } from 'react';
import { Button } from 'erxes-ui/components/button';
import { Input } from 'erxes-ui/components/input';
import { IconArrowLeft, IconArrowRight, IconArrowUpRight, IconHeart, IconSearch, IconShoppingBag } from '@tabler/icons-react';
import { amount, cartable, catalogLink, categories, products, selected, source, type Product } from './catalog';
import { Grid, Price, ProductImage, type ShopActions } from './components';

const pageSize = 12;

function minorLimit(value: string): number | undefined {
  const parsed = Number(value);
  return value && Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed * 100) : undefined;
}

export function Catalog({ actions }: { actions: ShopActions }): ReactElement {
  const params = new URLSearchParams(location.search);
  const query = params.get('q')?.trim() ?? '';
  const category = categories.find((entry) => entry.id === params.get('category'));
  const min = params.get('min') ?? '';
  const max = params.get('max') ?? '';
  const minimum = minorLimit(min);
  const maximum = minorLimit(max);
  const sort = params.get('sort') ?? '';
  const invalidRange = minimum !== undefined && maximum !== undefined && minimum > maximum;
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  const listed = products.filter((product) => {
    const price = amount(product);
    const words = `${product.name} ${product.description}`.toLowerCase();
    return (!category || product.groups.includes(category.id))
      && (minimum === undefined || (price !== null && price >= minimum))
      && (maximum === undefined || (price !== null && price <= maximum))
      && terms.every((term) => words.includes(term));
  });
  if (sort === 'asc') listed.sort((a, b) => (amount(a) ?? Infinity) - (amount(b) ?? Infinity));
  if (sort === 'desc') listed.sort((a, b) => (amount(b) ?? -1) - (amount(a) ?? -1));
  if (sort === 'popular') listed.sort((a, b) => Number(b.bestseller) - Number(a.bestseller));
  const pages = Math.ceil(listed.length / pageSize);
  const requestedPage = Number(params.get('page'));
  const page = Math.max(1, Math.min(Number.isInteger(requestedPage) ? requestedPage : 1, pages));
  const filter = { q: query, category: category?.id ?? '', min, max, sort };

  return (
    <section className="shell section interior">
      <a className="text-link back" href="/"><IconArrowLeft size={18} /> Нүүр</a>
      <h1>{category?.title ?? 'Бүх бүтээгдэхүүн'}</h1>
      <form className="catalog-filters" action="/products" role="search">
        <label className="filter-search">Хайлт<Input name="q" type="search" defaultValue={query} placeholder="Бүтээгдэхүүн хайх" /></label>
        <label>Ангилал<select name="category" defaultValue={category?.id ?? ''}><option value="">Бүх ангилал</option>{categories.map((entry) => <option key={entry.id} value={entry.id}>{entry.title}</option>)}</select></label>
        <label>Доод үнэ, ₮<Input name="min" type="number" step="0.01" min="0" inputMode="decimal" defaultValue={min} /></label>
        <label>Дээд үнэ, ₮<Input name="max" type="number" step="0.01" min="0" inputMode="decimal" defaultValue={max} /></label>
        <label>Эрэмбэ<select name="sort" defaultValue={sort}><option value="">Шинэ нь эхэнд</option><option value="popular">Эрэлттэй нь эхэнд</option><option value="asc">Үнэ өсөхөөр</option><option value="desc">Үнэ буурахаар</option></select></label>
        <Button className="button red" type="submit"><IconSearch size={18} /> Шүүх</Button>
      </form>
      <div className="results"><span role="status">{listed.length} бүтээгдэхүүн</span>{Object.values(filter).some(Boolean) && <a className="text-link" href="/products">Шүүлтүүр цэвэрлэх</a>}</div>
      {invalidRange ? <p className="empty" role="alert">Дээд үнэ доод үнээс бага байна. Үнийн хязгаарыг засаарай.</p> : listed.length ? (
        <Grid items={listed.slice((page - 1) * pageSize, page * pageSize)} actions={actions} />
      ) : <p className="empty">Тохирох бараа олдсонгүй.</p>}
      {pages > 1 && <nav className="pagination" aria-label="Каталогийн хуудсууд">
        {page > 1 && <a href={catalogLink({ ...filter, page: String(page - 1) })} className="button cream"><IconArrowLeft size={17} /> Өмнөх</a>}
        <span>{page} / {pages}</span>
        {page < pages && <a href={catalogLink({ ...filter, page: String(page + 1) })} className="button cream">Дараах <IconArrowRight size={17} /></a>}
      </nav>}
    </section>
  );
}

export function ProductPage({ product, actions }: { product: Product; actions: ShopActions }): ReactElement {
  const [photo, setPhoto] = useState(0);
  const saved = actions.saved.includes(product.id);
  const category = categories.find((entry) => product.groups.includes(entry.id));
  return (
    <section className="shell section interior">
      <a className="text-link back" href={catalogLink({ category: category?.id ?? '' })}><IconArrowLeft size={18} /> {category?.title ?? 'Бүх бүтээгдэхүүн'}</a>
      <div className="detail-grid">
        <div>
          <div className="detail-photo"><ProductImage product={product} index={photo} eager /></div>
          {product.images.length > 1 && <div className="thumbnails">
            {product.images.map((image, index) => <Button className="thumbnail" key={image} aria-label={`Зураг ${index + 1}`} aria-pressed={photo === index} onClick={() => setPhoto(index)}><ProductImage product={product} index={index} decorative /></Button>)}
          </div>}
        </div>
        <div className="detail-info">
          <h1>{product.name}</h1>
          <Price product={product} />
          {product.soldOut && <p className="stock-status">Одоогоор дууссан</p>}
          <div className="hero-actions">
            {cartable(product) && <Button className="button red" onClick={() => actions.add(product.id)}><IconShoppingBag size={19} /> Сагсанд хийх</Button>}
            <Button className="button cream" aria-pressed={saved} onClick={() => actions.toggle(product.id)}><IconHeart size={20} fill={saved ? 'currentColor' : 'none'} /> {saved ? 'Хадгалсан' : 'Хадгалах'}</Button>
          </div>
          {product.description && <p className="description">{product.description}</p>}
          <a className="text-link" href={source + product.source}>{product.options ? 'Албан ёсны дэлгүүрт хувилбар сонгох' : 'Албан ёсны дэлгүүрт харах'} <IconArrowUpRight size={18} /></a>
        </div>
      </div>
    </section>
  );
}

export function Wishlist({ actions }: { actions: ShopActions }): ReactElement {
  const items = selected(actions.saved);
  return (
    <section className="shell section interior">
      <a className="text-link back" href="/products"><IconArrowLeft size={18} /> Бүх бүтээгдэхүүн</a>
      <h1>Хадгалсан бараа</h1>
      {items.length > 0 ? <Grid items={items} actions={actions} /> : <div className="empty"><IconHeart size={34} /><p>Хадгалсан бараа алга.</p><a className="button red" href="/products">Бүтээгдэхүүн үзэх <IconArrowRight size={17} /></a></div>}
    </section>
  );
}

export function NotFound(): ReactElement {
  return <section className="shell section interior"><h1>Хуудас олдсонгүй</h1><a className="button red" href="/">Нүүр хуудас <IconArrowRight size={18} /></a></section>;
}
