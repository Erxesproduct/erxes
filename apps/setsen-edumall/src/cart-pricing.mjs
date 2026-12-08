/**
 * @param {{ soldOut: boolean; options: boolean; sale: number | null; price: number | null }} product
 * @returns {number | null}
 */
export function cartUnitPrice(product) {
  return product.soldOut || product.options ? null : product.sale ?? product.price;
}
