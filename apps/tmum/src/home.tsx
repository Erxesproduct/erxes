import { useState, type ReactElement } from 'react';
import { Button } from 'erxes-ui/components/button';
import { IconArrowDownRight, IconArrowRight, IconArrowUpRight, IconBook, IconBrandInstagram, IconGift, IconHeart, IconNotebook } from '@tabler/icons-react';
import { byId, catalogLink, categories, money, productLink, selected, shop } from './catalog';
import { Grid, Heading, type ShopActions } from './components';

const showcases = [
  { title: 'Ээжүүдийн хамгийн их сонгодог', ids: [221436, 208951, 655266, 989486] },
  { title: 'Дурсамж хадгалах нандин бэлэг', ids: [989462, 221436, 221433, 767281] },
  { title: 'Шинээр нэмэгдсэн', ids: [989463, 989486, 989476, 989470] },
  { title: 'Өдөр бүрийг төлөвлөе', ids: [989491, 989476, 989460, 989470] },
];

const gifts = [
  { title: 'Жирэмсэн ээжид', photo: '989463', ids: [989463, 221436, 895716] },
  { title: 'Шинэ төрсөн үрд', photo: 'keepsake', ids: [989462, 208951, 184200] },
  { title: 'Анхны төрсөн өдөрт', photo: 'card-detail', ids: [208951, 221433, 767281] },
  { title: 'Ээжүүдийн баярт', photo: 'pregnancy-pages', ids: [221436, 655266, 989491] },
  { title: 'Гэр бүлийн дурсамжид', photo: '655266', ids: [655266, 196559, 989462] },
  { title: 'Төлөвлөх дуртай хүнд', photo: 'planner-gift', ids: [989491, 989486, 989470] },
];

const journey = [
  { title: 'Жирэмсний үе', note: 'Анхны хөдөлгөөн, догдолсон хүлээлт.', photo: 'pregnancy-pages', id: 989463 },
  { title: 'Үрээ өлгийдөн авах мөч', note: 'Төрсөн өдрийн түүх, гар хөлийн анхны хээ.', photo: 'keepsake', id: 989462 },
  { title: 'Эхний сарууд', note: 'Сар сарын өсөлтийг зургаар.', photo: '208951', id: 208951 },
  { title: 'Анхны инээмсэглэл', note: 'Инээмсэглэсэн өдрийг зурган дээрээ тэмдэглээрэй.', photo: 'card-detail', id: 208951 },
  { title: 'Анхны алхам', note: 'Жижигхэн алхмыг үгээр, зургаар үлдээгээрэй.', photo: 'memory-pages', id: 989462 },
  { title: 'Анхны төрсөн өдөр', note: 'Лаа, зочид, бяцхан баярын түүх.', photo: '221433', id: 221433 },
  { title: 'Өсөж том болох он жилүүд', note: 'Хамтын инээд, ирээдүйд нь унших захидлууд.', photo: 'family-pages', id: 655266 },
];

const feed = [
  { photo: 'pregnancy-pages', title: 'Жирэмсний тэмдэглэлийн доторх хуудас' },
  { photo: 'packing', title: 'Хүүхдийн дурсамжийн номын багц, бэлгийн савлагаа' },
  { photo: 'card-detail', title: 'Зургийн картны өнгө, зураглал' },
  { photo: 'planner-gift', title: 'Plandy Planner-ийн бэлгийн уут' },
];

function Showcase({ actions }: { actions: ShopActions }): ReactElement {
  const [active, setActive] = useState(0);
  const collection = showcases[active];
  return (
    <section className="showcase section" id="featured">
      <div className="shell">
        <Heading title={collection.title}><a className="text-link" href="/products">Бүх бүтээгдэхүүн <IconArrowRight size={19} /></a></Heading>
        <div className="choice-row" aria-label="Бүтээгдэхүүний цуглуулга">
          {showcases.map((entry, index) => <Button className="choice" key={entry.title} aria-pressed={index === active} onClick={() => setActive(index)}>{entry.title}</Button>)}
        </div>
        <Grid items={selected(collection.ids)} actions={actions} />
      </div>
    </section>
  );
}

function GiftFinder({ actions }: { actions: ShopActions }): ReactElement {
  const [active, setActive] = useState(0);
  const gift = gifts[active];
  return (
    <section className="gift-finder section" id="gifts">
      <div className="shell">
        <div className="gift-layout">
          <div className="gift-intro">
            <IconGift size={28} stroke={1.35} aria-hidden="true" />
            <h2>Хайртай хүндээ ямар бэлэг сонгох вэ?</h2>
            <p>Хэнд, ямар мөчид зориулж бэлэг хайж байгаагаа сонгоорой.</p>
            <a className="text-link" href={catalogLink({ category: 'gifts' })}>Бэлгийн багц үзэх <IconArrowRight size={18} /></a>
          </div>
          <div className="gift-choices" aria-label="Бэлэг өгөх мөч">
            {gifts.map((entry, index) => (
              <Button className="gift-choice" key={entry.title} aria-pressed={index === active} onClick={() => setActive(index)}>
                <img src={`/art/${entry.photo}.webp`} alt="" loading="lazy" /><span>{entry.title}</span><IconArrowUpRight size={16} aria-hidden="true" />
              </Button>
            ))}
          </div>
        </div>
        <div className="gift-results">
          <h3 aria-live="polite">{gift.title} өгөх бэлэг</h3>
          <Grid items={selected(gift.ids)} actions={actions} />
        </div>
      </div>
    </section>
  );
}

export function Home({ actions }: { actions: ShopActions }): ReactElement {
  const giftSet = byId.get(221436);
  return (
    <>
      <section className="hero">
        <div className="shell hero-inner">
          <div className="hero-copy">
            <p className="hero-kicker">Дурсамжийн ном, тэмдэглэл</p>
            <h1>Дурсамж бүр<br /><em>үнэ цэнтэй.</em></h1>
            <p className="hero-lead">Энхрий үрийнхээ анхны мөчөөс эхлээд өсөж том болох хүртэлх хамгийн нандин дурсамж бүрийг хайр шингээн хадгалаарай.</p>
            <div className="hero-actions">
              <Button className="button red" asChild><a href="/products">Бүтээгдэхүүн үзэх <IconArrowUpRight size={19} /></a></Button>
              <a className="soft-link" href="#journey">Дурсамжаа бүтээх <IconArrowDownRight size={18} /></a>
            </div>
          </div>
          <div className="hero-visual">
            <div className="hero-sheet" aria-hidden="true"></div>
            <img className="hero-photo" src="/art/hero.webp" alt="Нарны гэрэлд дэлгэсэн жирэмсний тэмдэглэл, зургийн картны багц" width="800" height="800" fetchPriority="high" />
            <img className="hero-inset" src="/art/keepsake.webp" alt="Үнэгтэй хавтастай хүүхдийн дурсамжийн ном" width="1250" height="1250" />
            {giftSet && <a className="hero-caption" href={productLink(giftSet)}><span>{giftSet.name}<strong>{money(giftSet.sale ?? giftSet.price ?? 0)}</strong></span><IconArrowUpRight size={20} /></a>}
            <span className="hero-flourish" aria-hidden="true">✦</span>
            <div className="hero-fox-trail" aria-hidden="true">
              <div className="hero-fox-track">
                <img className="hero-fox" src="/art/fox.webp" alt="" width="256" height="137" />
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="categories section shell" id="categories">
        <Heading title="Дурсамжийн цуглуулгууд"><a className="text-link" href="/products">Бүх бүтээгдэхүүн <IconArrowRight size={19} /></a></Heading>
        <div className="category-grid">
          {categories.map((category) => (
            <a className="category-card" href={catalogLink({ category: category.id })} key={category.id}>
              <div className="category-photo"><img src={`/art/${category.photo}.webp`} alt="" loading="lazy" /></div>
              <div className="category-copy"><div><h3>{category.title}</h3><p>{category.text}</p></div><span className="circle-arrow"><IconArrowUpRight size={18} /></span></div>
            </a>
          ))}
        </div>
      </section>

      <Showcase actions={actions} />

      <section className="story section" id="about">
        <div className="shell story-inner">
          <figure className="story-visual">
            <img src="/art/pregnancy-pages.webp" alt="Хэт авианы зураг наасан жирэмсний тэмдэглэлийн дэлгээстэй хуудас" width="780" height="1040" loading="lazy" />
            <img src="/art/family-pages.webp" alt="Гэрт болсон инээд гэр бүлийн тэмдэглэлийн хавтас" width="800" height="800" loading="lazy" />
          </figure>
          <div className="story-copy">
            <IconHeart size={30} stroke={1.2} aria-hidden="true" />
            <h2>Жижигхэн мөчүүд —<br /><em>Үүрдийн дурсамж.</em></h2>
            <p className="story-lead">Өнөөдрийн жижигхэн мөчүүд маргаашийн хамгийн үнэтэй дурсамж болно.</p>
            <p>Анхны хөдөлгөөнийг нь мэдэрсэн өдөр. Үрээ өлгийдөн авсан мөч. Анхны инээмсэглэл, хөлд орсон өдөр, төрсөн өдрийн лаа үлээсэн баяр. Тэр бүхнийг зураг, огноо, өөрийнхөө үгээр үлдээгээрэй.</p>
            <p>Гэр бүлээрээ инээсэн түүхээ бичиж, хожим үрийнхээ унших захидлыг хамт хадгалаарай.</p>
            <a className="text-link" href="#journey">Дурсамжийн аяллыг үзэх <IconArrowRight size={19} /></a>
          </div>
        </div>
      </section>

      <section className="journey section shell" id="journey">
        <Heading title="Нандин дурсамжийн аялал" />
        <ol className="journey-list">
          {journey.map((entry, index) => {
            const product = byId.get(entry.id);
            return product && (
              <li key={entry.title}>
                <a href={productLink(product)}>
                  <span className="journey-step">{String(index + 1).padStart(2, '0')}</span>
                  <img src={`/art/${entry.photo}.webp`} alt="" loading="lazy" />
                  <h3>{entry.title}</h3><p>{entry.note}</p>
                  <span className="journey-link">Бүтээгдэхүүн <IconArrowUpRight size={15} /></span>
                </a>
              </li>
            );
          })}
        </ol>
      </section>

      <GiftFinder actions={actions} />

      <section className="trust section shell">
        <Heading title="Дурсамж хадгалах жижигхэн деталь" />
        <div className="trust-grid">
          <a href="/products/989463"><IconBook size={28} stroke={1.3} /><h3>Хатуу хавтас, 120 г цаас</h3><p>Жирэмсний тэмдэглэл B5 хэмжээтэй, 100 нүүртэй.</p></a>
          <a href="/products/208951"><IconHeart size={28} stroke={1.3} /><h3>Хоёр талт зураглал</h3><p>Жирэмсний долоо хоног, үрийнхээ сар бүрийг тэмдэглэх 25 карт.</p></a>
          <a href="/products/655266"><IconNotebook size={28} stroke={1.3} /><h3>Гэр бүлийн өөрийн түүх</h3><p>Үрсийн хөгжилтэй үг, гэрийн инээдийг монгол хэлээр тэмдэглээрэй.</p></a>
          <a href="/products/989462"><IconGift size={28} stroke={1.3} /><h3>Бэлгийн хайрцагтай багц</h3><p>Хүүхдийн дурсамжийн ном, хээний бэх, захидлын цаас, дугтуйтай.</p></a>
        </div>
      </section>

      <section className="community section">
        <div className="shell">
          <Heading title="Дурсамж бүтээх санаанууд"><a className="text-link instagram-link" href={shop.instagram_url}><IconBrandInstagram size={20} /> Instagram хуудсаар зочлох <IconArrowUpRight size={17} /></a></Heading>
          <div className="community-grid">{feed.map((entry) => (
            <a href={shop.instagram_url} key={entry.photo} aria-label={`${entry.title} · Instagram`}>
              <img src={`/art/${entry.photo}.webp`} alt={entry.title} loading="lazy" /><span><IconBrandInstagram size={21} /></span>
            </a>
          ))}</div>
        </div>
      </section>
    </>
  );
}
