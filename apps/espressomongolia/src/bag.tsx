import { useState, type ReactElement } from 'react';
import { Button } from 'erxes-ui/components/button';
import { Dialog } from 'erxes-ui/components/dialog';
import { IconArrowLeft, IconArrowRight, IconBrandMessenger, IconCopy, IconMinus, IconPlus, IconShoppingBag, IconX } from '@tabler/icons-react';
import { bagLines, messenger, money, phone, photo, price, productLink, type Bag } from './catalog';

type Change = (id: number, difference: number) => void;

function Lines({ bag, change }: { bag: Bag; change?: Change }): ReactElement {
  const lines = bagLines(bag);
  const total = lines.reduce((amount, { product, quantity }) => amount + price(product) * quantity, 0);

  return (
    <>
      <ul className="bag-lines">
        {lines.map(({ product, quantity }) => (
          <li className="bag-line" key={product.id}>
            <img src={photo(product.id)} alt="" />
            <div className="bag-item">
              <a href={productLink(product)}>{product.name}</a>
              <span>{quantity} × {money(price(product))}</span>
              {change && <div className="quantity">
                <Button className="icon-button" disabled={quantity <= 1} aria-label={`${product.name} тоог хасах`} onClick={() => change(product.id, -1)}><IconMinus size={16} /></Button>
                <span aria-label="Тоо ширхэг">{quantity}</span>
                <Button className="icon-button" disabled={quantity >= 99} aria-label={`${product.name} тоог нэмэх`} onClick={() => change(product.id, 1)}><IconPlus size={16} /></Button>
              </div>}
            </div>
            {change ? (
              <Button className="icon-button remove" aria-label={`${product.name} сагснаас хасах`} onClick={() => change(product.id, -quantity)}><IconX size={17} /></Button>
            ) : <strong>{money(price(product) * quantity)}</strong>}
          </li>
        ))}
      </ul>
      <div className="bag-total"><span>Барааны дүн</span><strong>{money(total)}</strong></div>
    </>
  );
}

export function BagDialog({ bag, change }: { bag: Bag; change: Change }): ReactElement {
  const count = bagLines(bag).reduce((total, { quantity }) => total + quantity, 0);
  return (
    <Dialog>
      <Dialog.Trigger asChild>
        <Button className="bag-trigger" variant="ghost" aria-label={`Сагс, ${count} бараа`}>
          <IconShoppingBag size={21} stroke={1.6} /><span className="bag-label">Сагс</span><span className="badge">{count}</span>
        </Button>
      </Dialog.Trigger>
      <Dialog.Content className="bag-panel">
        <Dialog.Header className="bag-heading">
          <Dialog.Title>Таны сагс</Dialog.Title>
          <Dialog.Close asChild><Button className="icon-button" aria-label="Сагс хаах"><IconX size={22} /></Button></Dialog.Close>
        </Dialog.Header>
        <Dialog.Description className="sr-only">Сонгосон бараа, тоо ширхэг, барааны дүн</Dialog.Description>
        {count > 0 ? (
          <><Lines bag={bag} change={change} /><Button asChild className="action action-dark"><a href="/checkout">Сонголтоо нягтлах <IconArrowRight size={18} /></a></Button></>
        ) : (
          <div className="empty">
            <p>Таны сагс хоосон байна.</p>
            <Dialog.Close asChild><Button asChild className="action action-outline"><a href="/products">Бараа үзэх <IconArrowRight size={18} /></a></Button></Dialog.Close>
          </div>
        )}
      </Dialog.Content>
    </Dialog>
  );
}

export function Checkout({ bag }: { bag: Bag }): ReactElement {
  const [status, setStatus] = useState('');
  const lines = bagLines(bag);
  const summary = [
    'Espresso Mongolia — Бараа лавлах',
    ...lines.map(({ product, quantity }) => `${product.name} (${product.id}): ${quantity} × ${money(price(product))}`),
    `Барааны дүн: ${money(lines.reduce((total, { product, quantity }) => total + price(product) * quantity, 0))}`,
    'Бараа бэлэн эсэх, хүргэлт болон төлбөрийн нөхцөлийг лавлах гэсэн юм.',
  ].join('\n');

  async function copy(): Promise<void> {
    try {
      await navigator.clipboard.writeText(summary);
      setStatus('Жагсаалтыг хууллаа. Messenger-т буулгаад илгээгээрэй.');
    } catch {
      setStatus('Жагсаалтыг доороос сонгож хуулна уу.');
    }
  }

  return (
    <section className="checkout shell">
      <a className="text-link back" href="/products"><IconArrowLeft size={17} /> Бүх бараа</a>
      <h1>Сонголтоо нягтлах</h1>
      {lines.length > 0 ? (
        <div className="checkout-grid">
          <div className="checkout-box"><h2>Сонгосон бараа</h2><Lines bag={bag} /></div>
          <div className="checkout-box checkout-contact">
            <h2>Дэлгүүрээс лавлах</h2>
            <p>Жагсаалтаа дэлгүүрт илгээж бараа бэлэн эсэх, хүргэлтийн төлбөр болон төлөх аргаа баталгаажуулаарай.</p>
            <div className="checkout-actions">
              <Button className="action action-dark" onClick={copy}><IconCopy size={18} /> Жагсаалт хуулах</Button>
              <Button asChild className="action action-outline"><a href={messenger} target="_blank" rel="noreferrer"><IconBrandMessenger size={18} /> Messenger</a></Button>
            </div>
            <p className="copy-status" role="status">{status}</p>
            <details><summary>Хуулах жагсаалтыг харах</summary><pre>{summary}</pre></details>
            <a className="text-link" href={`tel:+976${phone}`}>{phone.slice(0, 4)} {phone.slice(4)}</a>
          </div>
        </div>
      ) : <div className="empty"><p>Таны сагс хоосон байна.</p><a className="text-link" href="/products">Бараа үзэх <IconArrowRight size={18} /></a></div>}
    </section>
  );
}
