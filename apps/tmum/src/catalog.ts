import catalog from '../data/catalog.json';
import { cartUnitPrice } from './cart-pricing.mjs';

export type Product = (typeof catalog.products)[number];
export type Cart = Record<number, number>;

export const products = catalog.products;
export const byId = new Map(products.map((product) => [product.id, product]));
export const shop = catalog.shop;
export const source = catalog.source;
export const officialOrders = `${source}/accounts/orders`;
const localPhotos = new Set(catalog.localImages);

export const categories = [
  { id: 'pregnancy', title: 'Жирэмсний тэмдэглэл', text: 'Хүлээлтийн өдрүүдээ бичиж үлдээгээрэй.', photo: '989463' },
  { id: 'baby', title: 'Хүүхдийн дурсамжийн ном', text: 'Үрийнхээ анхны мөч бүрд зориулсан хуудас.', photo: 'keepsake' },
  { id: 'postpartum', title: 'Төрсний дараах тэмдэглэл', text: 'Өсөж буй өдрүүд, өөрчлөгдөж буй мэдрэмжүүд.', photo: 'memory-pages' },
  { id: 'cards', title: 'Зургийн карт', text: 'Сар бүрийн өсөлт, анхны үйл явдлыг зургаар.', photo: 'card-detail' },
  { id: 'family', title: 'Гэр бүлийн тэмдэглэл', text: 'Хамтдаа бүтээсэн түүхүүдэд зориулсан орон зай.', photo: '655266' },
  { id: 'planner', title: 'Plandy Planner', text: 'Завгүй өдрүүдийн дунд өөртөө цаг гаргаарай.', photo: '989491' },
  { id: 'stickers', title: 'Sticker Book', text: 'Тэмдэглэлдээ өөрийн өнгө төрхийг нэмээрэй.', photo: '989486' },
  { id: 'stationery', title: 'Бичиг хэрэг, дагалдах хэрэгсэл', text: 'Бичих, төлөвлөх дуртай өдрүүдэд.', photo: '989470' },
  { id: 'gifts', title: 'Бэлгийн багц', text: 'Хайртай хүндээ бичиж үлдээх дурсамж бэлэглээрэй.', photo: 'packing' },
] as const;

const number = new Intl.NumberFormat('mn-MN', { maximumFractionDigits: 2 });

export function money(value: number): string {
  return `${number.format(value / 100)} ₮`;
}

export function amount(product: Product): number | null {
  return product.sale ?? product.price;
}

export function cartable(product: Product): boolean {
  return cartUnitPrice(product) !== null;
}

export function image(product: Product, index = 0): string | undefined {
  return index === 0 && localPhotos.has(product.id) ? `/art/${product.id}.webp` : product.images[index];
}

export function productLink(product: Product): string {
  return `/products/${product.id}`;
}

export function catalogLink(filters: Record<string, string> = {}): string {
  const search = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return search.size ? `/products?${search}` : '/products';
}

export function selected(ids: readonly number[]): Product[] {
  return ids.flatMap((id) => {
    const product = byId.get(id);
    return product ? [product] : [];
  });
}

export function cartLines(cart: Cart): { product: Product; quantity: number; unit: number }[] {
  return Object.entries(cart).flatMap(([id, quantity]) => {
    const product = byId.get(Number(id));
    if (!product) return [];
    const unit = cartUnitPrice(product);
    return unit === null ? [] : [{ product, quantity, unit }];
  });
}
