import { useState, type FormEvent, type ReactElement } from 'react';
import { Button } from 'erxes-ui/components/button';
import { IconArrowRight, IconArrowUpRight, IconSparkles } from '@tabler/icons-react';
import {
  ageMatches, ages, amount, bestsellerIds, byId, cartable, catalogLink, categories, favoriteIds, heritageIds,
  money, productLink, products, selected, type Product,
} from './catalog';
import { Grid, Heading, ProductImage, type ShopActions } from './components';
import { articles } from './editorial';

const interests = [
  { id: 'build', name: 'Эвлүүлж бүтээх', groups: ['building', 'wood'] },
  { id: 'story', name: 'Үлгэр, дүрд тоглох', groups: ['language', 'heritage'] },
  { id: 'art', name: 'Зураг, хөгжим', groups: ['art'] },
  { id: 'play', name: 'Идэвхтэй тоглох', groups: ['movement'] },
];
const goals = [
  { id: 'logic', name: 'Логик сэтгэхүй', groups: ['thinking', 'math', 'montessori'] },
  { id: 'language', name: 'Хэл яриа', groups: ['language', 'heritage'] },
  { id: 'motor', name: 'Гарын эв дүй', groups: ['montessori', 'building', 'movement'] },
  { id: 'creative', name: 'Бүтээлч чадвар', groups: ['art', 'building'] },
];

export function Finder({ actions }: { actions: ShopActions }): ReactElement {
  const [results, setResults] = useState<Product[]>();
  const [error, setError] = useState('');
  function find(event: FormEvent<HTMLFormElement>): void {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const age = String(data.get('age') ?? '');
    const category = String(data.get('category') ?? '');
    const interest = interests.find((item) => item.id === data.get('interest'));
    const goal = goals.find((item) => item.id === data.get('goal'));
    if (!age && !category && !interest && !goal) {
      setError('Дор хаяж нэг сонголт хийнэ үү.');
      setResults(undefined);
      return;
    }
    setError('');
    setResults(products.filter((product) =>
      cartable(product) && ageMatches(product, age)
      && (!category || product.groups.includes(category))
      && (!interest || interest.groups.some((group) => product.groups.includes(group)))
      && (!goal || goal.groups.some((group) => product.groups.includes(group))),
    ).sort((a, b) => Number(Boolean(b.images.length)) - Number(Boolean(a.images.length))
      || Number(b.bestseller) - Number(a.bestseller)));
  }

  return (
    <section className="finder section" id="finder">
      <div className="shell">
        <div className="finder-panel">
          <div className="finder-intro">
            <IconSparkles size={39} stroke={1.6} aria-hidden="true" />
            <h2>Таны хүүхдэд ямар тоглоом тохирох вэ?</h2>
            <p>Нас, сонирхол эсвэл хөгжүүлэх чадвараар нь хайгаарай.</p>
          </div>
          <form className="finder-form" onSubmit={find} onReset={() => { setResults(undefined); setError(''); }}>
            <label>Хүүхдийн нас<select name="age"><option value="">Бүх нас</option>{ages.map((age) => <option key={age.id} value={age.id}>{age.title}</option>)}</select></label>
            <label>Сонирхол<select name="interest"><option value="">Бүгд</option>{interests.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Хөгжүүлэх чадвар<select name="goal"><option value="">Бүгд</option>{goals.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></label>
            <label>Ангилал<select name="category"><option value="">Бүх ангилал</option>{categories.map((category) => <option key={category.id} value={category.id}>{category.title}</option>)}</select></label>
            <div className="finder-buttons">
              <Button className="button red" type="submit">Тохирох тоглоом хайх <IconArrowRight size={18} /></Button>
              <Button className="button clear" type="reset">Цэвэрлэх</Button>
            </div>
            <p className="finder-note" role="status">{error || (results ? `${results.length} тоглоом тохирлоо` : 'Насаар хайхад үйлдвэрлэгч эсвэл дэлгүүрийн тайлбарт нас дурдсан бараа гарна.')}</p>
          </form>
        </div>
        {results && (results.length ? <div className="finder-results"><Grid items={results.slice(0, 8)} actions={actions} />{results.length > 8 && <a className="text-link" href="/products">Бусад бүтээгдэхүүн үзэх <IconArrowRight size={18} /></a>}</div>
          : <p className="empty finder-results">Эдгээр нөхцөлд тохирох бараа олдсонгүй. Аль нэг сонголтыг өөрчлөөд дахин хайгаарай.</p>)}
      </div>
    </section>
  );
}

function Showcase({ actions }: { actions: ShopActions }): ReactElement {
  const collections = [
    { id: 'favorites', title: 'Бяцхан судлаачдын дуртай', items: selected(favoriteIds) },
    { id: 'bestsellers', title: 'Хамгийн их сонгогдсон', items: selected(bestsellerIds).filter(cartable).slice(0, 4) },
    { id: 'recent', title: 'Шинээр нэмэгдсэн', items: products.filter((p) => p.recent && p.images.length && cartable(p)).slice(0, 4) },
  ];
  const [active, setActive] = useState(collections[0].id);
  const collection = collections.find((item) => item.id === active) ?? collections[0];
  return (
    <section className="showcase section" id="togloom">
      <div className="shell">
        <Heading title={collection.title}><a className="text-link" href="/products">Бүх бүтээгдэхүүн <IconArrowRight size={19} /></a></Heading>
        <div className="choice-row" aria-label="Барааны цуглуулга">
          {collections.map((item) => (
            <Button className="choice" key={item.id} aria-pressed={item.id === active} onClick={() => setActive(item.id)}>{item.title}</Button>
          ))}
        </div>
        {collection.items.length ? <Grid items={collection.items} actions={actions} /> : <p className="empty">Энэ цуглуулгад одоогоор бараа алга.</p>}
      </div>
    </section>
  );
}

export function Home({ actions }: { actions: ShopActions }): ReactElement {
  const heroProduct = byId.get(favoriteIds[0]);
  return (
    <>
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <div className="hero-kicker"><span className="diamond" aria-hidden="true"></span> Сэцэн тоглоомын дэлгүүр</div>
            <h1>БЯЦХАН ЕРТӨНЦӨД<br /><em>ТОМ НЭЭЛТҮҮД</em></h1>
            <p>Хүүхдийнхээ сэтгэхүй, төсөөлөл, бүтээлч чадварыг хөгжүүлэх өнгөлөг, сонирхолтой, эко тоглоомуудтай танилцаарай.</p>
            <div className="hero-actions">
              <Button className="button red" asChild><a href="/products">Тоглоом үзэх <IconArrowUpRight size={20} /></a></Button>
              <Button className="button cream" asChild><a href="#nas">Насаар сонгох <IconArrowRight size={19} /></a></Button>
            </div>
            <div className="hero-ornament" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i></div>
          </div>
          <div className="hero-visual">
            <img className="hero-landscape" src="/art/steppe.webp" alt="Модон морь, Монгол гэр, уул усны өнгөлөг зураг" width="1060" height="790" fetchPriority="high" />
            <span className="floating floating-gold" aria-hidden="true"></span><span className="floating floating-red" aria-hidden="true"></span><span className="hero-cloud" aria-hidden="true"></span>
            {heroProduct && (
              <a className="hero-product" href={productLink(heroProduct)}>
                <span className="hero-product-photo"><ProductImage product={heroProduct} eager decorative /></span>
                <span>{heroProduct.name}<strong>{money(amount(heroProduct) ?? 0)}</strong></span>
                <IconArrowUpRight size={18} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </section>

      <section className="categories section shell" id="angilal">
        <Heading title="Тоглоомын ангилал"><a className="text-link" href="/products">Бүх бүтээгдэхүүн <IconArrowRight size={18} /></a></Heading>
        <div className="category-grid">
          {categories.map((category) => (
            <a className={`category-card tone-${category.tone}`} key={category.id} href={catalogLink({ category: category.id })}>
              <img src={`/art/${category.id}.webp`} width="192" height="154" alt="" loading="lazy" />
              <div><h3>{category.title}</h3><span><IconArrowUpRight size={18} /></span></div>
            </a>
          ))}
        </div>
      </section>

      <section className="ages section" id="nas">
        <div className="shell">
          <Heading title="Нас насанд нь тохирсон сонголт" />
          <div className="age-grid">{ages.map((age) => (
            <a className={`age-card tone-${age.tone}`} key={age.id} href={catalogLink({ age: age.id })}>
              <div><h3>{age.title}</h3><p>{age.caption}</p><span>Тоглоом үзэх <IconArrowRight size={18} /></span></div>
              <img src={`/art/${age.icon}.webp`} width="192" height="154" alt="" loading="lazy" />
            </a>
          ))}</div>
        </div>
      </section>

      <Showcase actions={actions} />

      <section className="heritage" id="mongol-togloom">
        <div className="ornament" aria-hidden="true"></div>
        <div className="shell heritage-inner">
          <div className="heritage-copy">
            <span className="diamond" aria-hidden="true"></span>
            <h2>Монгол өв соёлоо тоглоомоор өвлүүлье</h2>
            <p>Шагай өрж, гэр барьж, Монгол ахуйгаа тоглонгоо таньж мэдье.</p>
            <Button className="button yellow" asChild><a href={catalogLink({ category: 'heritage' })}>Монгол тоглоомуудыг үзэх <IconArrowUpRight size={19} /></a></Button>
          </div>
          <img src="/art/heritage-landscape.webp" width="1060" height="790" alt="Хээтэй Монгол гэр, модон морь, тал нутаг" loading="lazy" />
        </div>
        <div className="ornament" aria-hidden="true"></div>
      </section>
      <section className="shell section">
        <Heading title="Монгол өв соёлын тоглоомууд"><a className="text-link" href={catalogLink({ category: 'heritage' })}>Цуглуулга үзэх <IconArrowRight size={18} /></a></Heading>
        <Grid items={selected(heritageIds)} actions={actions} />
      </section>

      <section className="trust section" id="about">
        <div className="shell">
          <Heading title="Яагаад Сэцэн гэж?" />
          <div className="trust-grid">
            <div className="trust-card tone-gold"><img src="/art/learning.webp" alt="" loading="lazy" /><h3>2018 оноос</h3><p>Хүүхдийн тоглоом, сургалтын хэрэглэгдэхүүн нийлүүлж байна.</p></div>
            <div className="trust-card tone-mint"><img src="/art/wood.webp" alt="" loading="lazy" /><h3>Эко сонголт</h3><p>Мод, эсгий зэрэг материалтай тоглоомоос сонгоорой.</p></div>
            <div className="trust-card tone-pink"><img src="/art/thinking.webp" alt="" loading="lazy" /><h3>Хүүхдийн хөгжил</h3><p>Танин мэдэхүй, сэтгэхүйг дэмжих тоглоом, хэрэглэгдэхүүн.</p></div>
            <div className="trust-card tone-sky"><img src="/art/language.webp" alt="" loading="lazy" /><h3>Чанарын мэдээлэл</h3><p>Бүтээгдэхүүн тус бүрийн материал, шинжилгээний бичгийг дэлгүүрээс лавлаарай.</p></div>
          </div>
        </div>
      </section>

      <Finder actions={actions} />

      <section className="shell section journal" id="journal">
        <Heading title="Тоглоомоор дамжуулан хөгжье" />
        <div className="article-grid">{articles.map((article) => (
          <a className="article-card" href={`/articles/${article.id}`} key={article.id}>
            <div className={`article-art tone-${article.tone}`}><img src={`/art/${article.art}.webp`} alt="" loading="lazy" /></div>
            <div><h3>{article.title}</h3><p>{article.intro}</p><span>Унших <IconArrowRight size={17} /></span></div>
          </a>
        ))}</div>
      </section>
    </>
  );
}
