import catalog from '../data/catalog.json';

export type Product = (typeof catalog.products)[number];
export type Bag = Record<number, number>;

export const products = catalog.products;
export const productsById = new Map(products.map((product) => [product.id, product]));
export const phone = catalog.phone;
export const deliveryRule = catalog.deliveryRule;
export const instagram = 'https://www.instagram.com/espressomongolia/';
export const facebook = 'https://www.facebook.com/profile.php?id=61550644834720';
export const messenger = 'https://www.facebook.com/messages/t/61550644834720';

export const groups = [
  { id: 'coffee', name: 'Капсул кофе', image: 570793, description: 'Original, Vertuo, Starbucks, Caffitaly' },
  { id: 'candles', name: 'Лаа, бэлэг', image: 571429, description: 'Лаа, суурь, бэлгийн багц' },
  { id: 'machines', name: 'Кофе машин', image: 894306, description: 'Original болон Vertuo' },
  { id: 'tea', name: 'Цай', image: 855428, description: 'Матча латте' },
  { id: 'accessories', name: 'Дагалдах хэрэгсэл', image: 933417, description: 'Аяга, сав, хэрэгсэл' },
] as const;

const amount = new Intl.NumberFormat('mn-MN', { maximumFractionDigits: 2 });

export function money(minor: number): string {
  return `${amount.format(minor / 100)} ₮`;
}

export function price(product: Product): number {
  return product.saleMinor ?? product.priceMinor;
}

export function productLink(product: Product): string {
  return `/products/${product.id}`;
}

export function photo(id: number): string {
  return `/images/${id}.webp`;
}

export function groupLink(group: string): string {
  return `/products?category=${group}`;
}

export function groupName(id: string): string {
  return groups.find((group) => group.id === id)?.name ?? 'Бүх бараа';
}

export function subcategories(group: string): typeof catalog.categories {
  return catalog.categories.filter((category) =>
    category.group === group && (category.parentId !== null || category.id === 216897));
}

export function inCategory(product: Product, category: number): boolean {
  return product.categoryIds.some((id) => {
    let current = catalog.categories.find((entry) => entry.id === id);
    while (current) {
      if (current.id === category) return true;
      const parentId = current.parentId;
      current = catalog.categories.find((entry) => entry.id === parentId);
    }
    return false;
  });
}

export function bagLines(bag: Bag): { product: Product; quantity: number }[] {
  return Object.entries(bag).flatMap(([id, quantity]) => {
    const product = productsById.get(Number(id));
    return product && !product.soldOut ? [{ product, quantity }] : [];
  });
}

export function restoredBag(value: string | null): Bag {
  const parsed: unknown = JSON.parse(value ?? '{}');
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
  return Object.fromEntries(Object.entries(parsed).filter(([id, quantity]) => {
    const product = productsById.get(Number(id));
    return product && !product.soldOut && typeof quantity === 'number'
      && Number.isInteger(quantity) && quantity > 0 && quantity <= 99;
  }));
}
