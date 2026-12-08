import catalog from '../data/catalog.json';
import { cartUnitPrice } from './cart-pricing.mjs';

export type Product = (typeof catalog.products)[number];
export type Cart = Record<number, number>;

export const products = catalog.products;
export const byId = new Map(products.map((product) => [product.id, product]));
export const shop = catalog.shop;
export const source = catalog.source;
export const officialOrders = `${source}/accounts/orders`;
export const localPhotos = new Set(catalog.localImages);
export const favoriteIds = catalog.favorites;
export const bestsellerIds = catalog.bestsellers;
export const heritageIds = catalog.heritage;

export const categories = [
  { id: 'montessori', title: 'Монтессори тоглоом', tone: 'gold' },
  { id: 'wood', title: 'Модон тоглоом', tone: 'mint' },
  { id: 'thinking', title: 'Сэтгэхүй хөгжүүлэх', tone: 'pink' },
  { id: 'building', title: 'Угсардаг тоглоом', tone: 'sky' },
  { id: 'language', title: 'Хэл яриа хөгжүүлэх', tone: 'peach' },
  { id: 'math', title: 'Математикийн хэрэглэгдэхүүн', tone: 'sky' },
  { id: 'movement', title: 'Хөдөлгөөн хөгжүүлэх', tone: 'gold' },
  { id: 'art', title: 'Урлаг, бүтээлч тоглоом', tone: 'pink' },
  { id: 'heritage', title: 'Монгол уламжлалт тоглоом', tone: 'peach' },
  { id: 'learning', title: 'Сургалтын хэрэглэгдэхүүн', tone: 'mint' },
] as const;

export const ages = [
  { id: '0-2', title: '0–2 нас', caption: 'Барих, тэмтрэх, хөдөлгөх', min: 0, max: 35, icon: 'baby', tone: 'gold' },
  { id: '3-5', title: '3–5 нас', caption: 'Өрөх, эвлүүлэх, дүрд тоглох', min: 36, max: 71, icon: 'preschool', tone: 'pink' },
  { id: '6-8', title: '6–8 нас', caption: 'Тоолох, зохиох, бүтээх', min: 72, max: 107, icon: 'school', tone: 'mint' },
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
  return index === 0 && localPhotos.has(product.id)
    ? `/art/${product.id}.webp`
    : product.images[index];
}

export function productLink(product: Product): string {
  return `/products/${product.id}`;
}

export function catalogLink(filters: Record<string, string> = {}): string {
  const search = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  return search.size ? `/products?${search}` : '/products';
}

export function ageMatches(product: Product, id: string): boolean {
  if (!id) return true;
  const age = ages.find((entry) => entry.id === id);
  return Boolean(age && product.age && product.age.min <= age.max && (product.age.max ?? Infinity) >= age.min);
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
