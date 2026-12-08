import { useState, type ReactElement } from 'react';
import { Button } from 'erxes-ui/components/button';
import { Input } from 'erxes-ui/components/input';
import {
  IconArrowDownRight, IconArrowLeft, IconArrowRight, IconArrowUpRight, IconBrandFacebook,
  IconBrandInstagram, IconFlame, IconMug, IconPlus, IconSearch,
} from '@tabler/icons-react';
import {
  deliveryRule, facebook, groupLink, groupName, groups, inCategory, instagram, money,
  phone, photo, price, productLink, products, productsById, subcategories, type Product,
} from './catalog';

type Add = (id: number) => void;

const heroProducts = [
  { id: 570793, light: 'gold', name: 'Volluto' },
  { id: 571429, light: 'rose', name: 'Love Spell' },
] as const;

const featuredProducts = [
  ...heroProducts,
  { id: 894306, light: 'teal' },
  { id: 933417, light: 'peach' },
  { id: 570077, light: 'peach' },
  { id: 571437, light: 'rose' },
  { id: 855428, light: 'teal' },
  { id: 933416, light: 'gold' },
  { id: 568506, light: 'gold' },
  { id: 796056, light: 'rose' },
  { id: 698251, light: 'teal' },
  { id: 784215, light: 'peach' },
] as const;
type ProductLight = (typeof featuredProducts)[number]['light'];

export function Brand(): ReactElement {
  return (
    <a className="brand" href="/" aria-label="Espresso Mongolia нүүр хуудас">
      <img src="/images/logo.webp" alt="" width="44" height="44" />
      <span>Espresso<span className="brand-small">MONGOLIA</span></span>
    </a>
  );
}

export function Home({ add }: { add: Add }): ReactElement {
  return (
    <>
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero-inner shell">
          <div className="hero-copy">
            <div className="hero-icons" aria-hidden="true"><IconMug size={24} stroke={1.4} /><span></span><IconFlame size={24} stroke={1.4} /></div>
            <h1 id="hero-title">Кофены үнэр.<br /><em>Лааны гэрэл.</em></h1>
            <p>Өглөөний кофеноос оройн лааны гэрэл хүртэл. Өөртөө болон дотнын хүндээ дулаахан мөч бэлэглээрэй.</p>
            <div className="hero-actions">
              <Button asChild className="action action-gold"><a href={groupLink('coffee')}>Кофе үзэх <IconArrowUpRight size={17} /></a></Button>
              <Button asChild className="action action-light"><a href={groupLink('candles')}>Лаа үзэх <IconArrowUpRight size={17} /></a></Button>
            </div>
          </div>
          <div className="hero-visual">
            <img className="hero-photo" src={photo(933416)} alt="Дулаан гэрэлтэй ширээн дээр хундагатай эспрессо" fetchPriority="high" />
            <div className="hero-products">
              {heroProducts.map(({ id, light, name }) => {
                const product = productsById.get(id);
                return product && (
                  <a className="hero-product" key={id} href={productLink(product)} data-light={light}>
                    <span className="hero-product-image"><img src={photo(id)} alt="" /></span>
                    <span>{name}<small>{money(price(product))}</small></span>
                    <IconArrowUpRight size={15} aria-hidden="true" />
                  </a>
                );
              })}
            </div>
          </div>
        </div>
      </section>
      <section className="featured" aria-labelledby="featured-title">
        <div className="shell">
          <div className="section-heading">
            <h2 id="featured-title">Онцлох бараа</h2>
            <a className="text-link" href="/products">Каталог үзэх <IconArrowRight size={19} /></a>
          </div>
          <div className="product-grid">
            {featuredProducts.map(({ id, light }) => {
              const product = productsById.get(id);
              return product && <ProductCard key={id} product={product} add={add} light={light} />;
            })}
          </div>
        </div>
      </section>
      <section className="shell category-section" aria-labelledby="category-title">
        <div className="section-heading">
          <h2 id="category-title">Ангиллаар үзэх</h2>
          <a className="text-link" href="/products">Бүх бараа <IconArrowRight size={19} /></a>
        </div>
        <div className="category-grid">
          {groups.map((group) => (
            <a className={`category-card category-${group.id}`} href={groupLink(group.id)} key={group.id}>
              <div className="category-image"><img src={photo(group.image)} alt="" loading="lazy" /></div>
              <div className="category-info"><h3>{group.name}</h3><span>{group.description}</span></div>
              <IconArrowUpRight className="category-arrow" size={18} />
            </a>
          ))}
        </div>
      </section>
      <section className="shell about" id="about">
        <img src={photo(784215)} alt="Кофе, шилэн аяга, нарны гэрэлтэй ширээ" loading="lazy" />
        <div>
          <h2>Гэрийн кофе булан</h2>
          <p>Дуртай капсул кофегоо таарсан аяганд уугаарай. Лаа асаагаад хэсэг тухлахад гэрийн жижигхэн булан ч таны дуртай газар болно.</p>
          <a className="text-link" href={groupLink('accessories')}>Аяга, хэрэгслээ сонгох <IconArrowDownRight size={19} /></a>
        </div>
      </section>
    </>
  );
}

function ProductPrice({ product }: { product: Product }): ReactElement {
  return <div className="product-price"><strong>{money(price(product))}</strong>{product.saleMinor !== null && <del>{money(product.priceMinor)}</del>}</div>;
}

function ProductCard({ product, add, light }: { product: Product; add: Add; light?: ProductLight }): ReactElement {
  return (
    <article className="product-card" data-light={light}>
      <a className="product-image" href={productLink(product)} tabIndex={-1} aria-hidden="true">
        <img src={photo(product.id)} alt="" loading="lazy" />
      </a>
      <div className="product-info">
        <span className="product-category">{groupName(product.group)}</span>
        <h3><a href={productLink(product)}>{product.name}</a></h3>
        <ProductPrice product={product} />
      </div>
      {product.soldOut ? <span className="sold-out">Дууссан</span> : (
        <Button className="add-button" size="icon" aria-label={`${product.name} сагслах`} onClick={() => add(product.id)}>
          <IconPlus size={19} stroke={1.7} />
        </Button>
      )}
    </article>
  );
}

export function Catalog({ add }: { add: Add }): ReactElement {
  const requested = new URLSearchParams(location.search).get('category');
  const group = groups.find((entry) => entry.id === requested)?.id ?? '';
  const categories = subcategories(group);
  const [subcategory, setSubcategory] = useState('');
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('new');
  const [limit, setLimit] = useState(24);
  const terms = search.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  const visible = products.filter((product) =>
    (!group || product.group === group)
      && (!subcategory || inCategory(product, Number(subcategory)))
      && terms.every((term) => `${product.name} ${groupName(product.group)} ${product.description}`.toLocaleLowerCase().includes(term)));
  if (sort === 'asc') visible.sort((a, b) => price(a) - price(b));
  if (sort === 'desc') visible.sort((a, b) => price(b) - price(a));

  function reset(): void {
    setSearch('');
    setSubcategory('');
    setLimit(24);
  }

  return (
    <section className="catalog shell">
      <a className="text-link back" href="/"><IconArrowLeft size={17} /> Нүүр</a>
      <h1>{groupName(group)}</h1>
      <nav className="group-nav" aria-label="Барааны ангилал">
        <a href="/products" aria-current={group ? undefined : 'page'}>Бүгд</a>
        {groups.map((entry) => (
          <a key={entry.id} href={groupLink(entry.id)} aria-current={entry.id === group ? 'page' : undefined}>{entry.name}</a>
        ))}
      </nav>
      <div className="filters">
        <label className="search-field">
          <IconSearch size={20} aria-hidden="true" />
          <Input aria-label="Бараа хайх" type="search" value={search} placeholder="Бараа хайх" onChange={(event) => {
            setSearch(event.currentTarget.value);
            setLimit(24);
          }} />
        </label>
        {categories.length > 0 && (
          <select aria-label="Дэд ангилал" value={subcategory} onChange={(event) => {
            setSubcategory(event.currentTarget.value);
            setLimit(24);
          }}>
            <option value="">Бүх дэд ангилал</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
        )}
        <select aria-label="Эрэмбэлэх" value={sort} onChange={(event) => setSort(event.currentTarget.value)}>
          <option value="new">Шинэ бараа эхэнд</option>
          <option value="asc">Үнэ өсөхөөр</option>
          <option value="desc">Үнэ буурахаар</option>
        </select>
      </div>
      <p className="result-count" role="status">{visible.length} бараа</p>
      {visible.length === 0 ? (
        <div className="empty"><p>Тохирох бараа олдсонгүй.</p><Button className="action action-dark" onClick={reset}>Шүүлтүүр цэвэрлэх</Button></div>
      ) : (
        <div className="product-grid">
          {visible.slice(0, limit).map((product) => <ProductCard key={product.id} product={product} add={add} />)}
        </div>
      )}
      {visible.length > limit && (
        <div className="load-more"><Button className="action action-outline" onClick={() => setLimit(limit + 24)}>Дараагийн бараа үзэх <IconPlus size={18} /></Button></div>
      )}
    </section>
  );
}

export function Detail({ product, add }: { product: Product; add: Add }): ReactElement {
  const [active, setActive] = useState(0);
  return (
    <section className="shell detail">
      <a className="text-link back" href={groupLink(product.group)}><IconArrowLeft size={17} /> {groupName(product.group)}</a>
      <div className="detail-grid">
        <div>
          <div className="detail-photo"><img src={active === 0 ? photo(product.id) : product.imageSources[active]} alt={product.name} /></div>
          {product.imageSources.length > 1 && (
            <div className="thumbnails">
              {product.imageSources.map((image, index) => (
                <Button key={image} className="thumbnail" variant="ghost" aria-pressed={index === active} aria-label={`Зураг ${index + 1}`} onClick={() => setActive(index)}>
                  <img src={index === 0 ? photo(product.id) : image} alt="" loading="lazy" />
                </Button>
              ))}
            </div>
          )}
        </div>
        <div className="detail-info">
          <h1>{product.name}</h1>
          <ProductPrice product={product} />
          {product.soldOut ? <p>Одоогоор дууссан.</p> : (
            <Button className="action action-dark" onClick={() => add(product.id)}>Сагсанд нэмэх <IconPlus size={19} /></Button>
          )}
          {product.description && <p className="description">{product.description}</p>}
          <a className="text-link" href={product.sourceUrl}>Эх дэлгүүрт харах <IconArrowUpRight size={17} /></a>
        </div>
      </div>
    </section>
  );
}

export function Footer(): ReactElement {
  return (
    <footer className="footer" id="contact">
      <div className="shell footer-inner">
        <Brand />
        <div><h2>Дэлгүүр</h2><a href="/products">Бүх бараа</a><a href={groupLink('coffee')}>Капсул кофе</a><a href={groupLink('candles')}>Лаа, бэлэг</a></div>
        <div><h2>Холбоо барих</h2><a href={`tel:+976${phone}`}>{phone.slice(0, 4)} {phone.slice(4)}</a><a href={instagram}><IconBrandInstagram size={16} /> Instagram</a><a href={facebook}><IconBrandFacebook size={16} /> Facebook</a></div>
        <div><h2>Хүргэлт</h2><p>{deliveryRule}</p></div>
      </div>
    </footer>
  );
}
