"""Export public Zočil listings without retaining the shop's runtime configuration."""

import csv
import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone
from decimal import Decimal
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://espressomongolia.mn'
ASSETS = ROOT / 'public' / 'images'

# The source does not assign these listings to a category. The website
# groups them by product type, while the import file preserves that distinction.
UNCATEGORIZED_GROUPS = {
    886330: 'coffee', 816552: 'accessories', 800511: 'machines',
    718752: 'accessories', 625915: 'candles', 624708: 'accessories',
    605091: 'candles',
}
ROOT_GROUPS = {
    216865: 'coffee', 216897: 'coffee', 216871: 'candles',
    216653: 'machines', 216870: 'tea', 217576: 'accessories',
}
UNRESOLVED_GROUPS = {216869: 'tea'}


class PlainText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ('p', 'div', 'br', 'li', 'tr'):
            self.parts.append('\n')

    def handle_data(self, data):
        self.parts.append(data)


def plain_text(markup):
    parser = PlainText()
    parser.feed(markup or '')
    return '\n'.join(line.strip() for line in ''.join(parser.parts).splitlines() if line.strip())


def fetch(url):
    with urlopen(Request(url, headers={'User-Agent': 'EspressoMongoliaCatalog/1.0'}), timeout=30) as response:
        return response.read()


def page_data(page):
    html = fetch(f'{SOURCE}/products?page={page}&sort_field=id&sort_direction=desc').decode('utf-8')
    return json.loads(re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.DOTALL)[1])['props']['pageProps']


def walk_categories(items, parent=None, group=None):
    for item in items:
        if item['status'] != 'enabled':
            continue
        category_id = int(item['id'])
        category_group = group or ROOT_GROUPS[category_id]
        yield {'id': category_id, 'name': item['name'].strip(), 'parentId': parent, 'group': category_group}
        yield from walk_categories(item.get('children', []), category_id, category_group)


def image_url(value):
    url = urlparse(value)
    if url.scheme != 'https' or url.netloc != 'cdn.zochil.shop' or url.query:
        raise ValueError(f'Unexpected photo URL: {url.hostname}')
    return value


def minor(amount):
    result = Decimal(amount) * 100
    if not result.is_finite() or result < 0 or result != result.to_integral_value():
        raise ValueError('Invalid MNT amount')
    return int(result)


def convert(item, categories):
    product_id = int(item['id'])
    if (item['status'] != 'enabled' or item['hide_price'] or item['all_options']
            or item['variants'] or json.loads(item['options'] or '[]')):
        raise ValueError(f'Review product {product_id} before exporting')
    primary = item['category_id']
    membership = sorted({int(value) for value in [primary, *(item['category_ids'] or [])] if value is not None})
    known = [value for value in membership if value in categories]
    unknown = [value for value in membership if value not in categories]
    group = categories[primary]['group'] if primary in categories else UNRESOLVED_GROUPS.get(primary)
    if group is None:
        group = categories[known[0]]['group'] if known else UNCATEGORIZED_GROUPS[product_id]
    images = [item['image'], *(entry['url'] for entry in json.loads(item['images'] or '[]'))]
    source_images = list(dict.fromkeys(image_url(value) for value in images if value))
    if not source_images:
        raise ValueError(f'Missing photos for {product_id}')
    price = minor(item['price'])
    sale = minor(item['sale_price']) if item['sale_price'] is not None else None
    if sale is not None and (sale > price or item['sale_start_at'] or item['sale_expire_at']):
        raise ValueError(f'Review the offer for product {product_id}')
    stock = item.get('total_stock', item.get('stock'))
    return {
        'id': product_id, 'code': f'ESPRESSO-ZOCHIL-{product_id}', 'sourceSku': item['sku'] or None,
        'name': item['name'].strip(), 'priceMinor': price, 'saleMinor': sale,
        'soldOut': bool(item['has_inventory'] and stock is not None and Decimal(stock) <= 0),
        'sourceCategoryId': primary, 'categoryIds': known, 'unresolvedCategoryIds': unknown,
        'group': group, 'sourceUrl': f'{SOURCE}/products/{primary if primary is not None else "null"}/{product_id}',
        'imageSources': source_images,
        'description': plain_text(item['description']) or plain_text(item['short_description']),
    }


def save_image(record):
    filename, url, size = record
    with Image.open(BytesIO(fetch(url))) as source:
        image = ImageOps.exif_transpose(source)
        image.thumbnail((size, size))
        image.save(ASSETS / filename, 'WEBP', quality=86, method=5)


def write_csv(path, headers, rows):
    with path.open('w', encoding='utf-8-sig', newline='') as output:
        writer = csv.writer(output)
        writer.writerow(headers)
        writer.writerows(rows)


def main():
    first = page_data(1)
    total = int(first['totalCount'])
    page_size = len(first['products'])
    if first['shop']['currency'] != 'MNT' or not page_size:
        raise ValueError('Unexpected currency or empty catalog')
    categories = {entry['id']: entry for entry in walk_categories(first['categories'])}
    pages = [first, *(page_data(number) for number in range(2, (total + page_size - 1) // page_size + 1))]
    products = [convert(item, categories) for page in pages for item in page['products']]
    if len(products) != total or len({item['id'] for item in products}) != total:
        raise ValueError('Public listing count does not match the export')
    shop = first['shop']
    logo = image_url(shop['logo'])
    ASSETS.mkdir(parents=True, exist_ok=True)
    selections = {933416: 1650, 784215: 1100, 571429: 1000}
    photos = [(f'{item["id"]}.webp', item['imageSources'][0], selections.get(item['id'], 640)) for item in products]
    with ThreadPoolExecutor(max_workers=10) as pool:
        list(pool.map(save_image, [*photos, ('logo.webp', logo, 180)]))
    data = ROOT / 'data'
    staging = data / 'import'
    staging.mkdir(parents=True, exist_ok=True)
    catalog = {
        'source': SOURCE + '/products', 'exportDate': datetime.now(timezone.utc).date().isoformat(),
        'currency': 'MNT', 'logoSource': logo, 'categories': list(categories.values()), 'products': products,
        'phone': shop['phone'], 'deliveryRule': plain_text(shop['delivery_rule']),
    }
    (data / 'catalog.json').write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    write_csv(staging / 'categories.csv', ('sourceId', 'name', 'parentSourceId'), (
        (entry['id'], entry['name'], entry['parentId']) for entry in categories.values()
    ))
    write_csv(staging / 'products.csv', (
        'code', 'name', 'unitPrice', 'publishedSalePrice', 'currency', 'primarySourceCategoryId',
        'categorySourceIds', 'unresolvedCategorySourceIds', 'sourceSku', 'imageUrl', 'sourceUrl', 'description',
    ), (
        (item['code'], item['name'], f'{Decimal(item["priceMinor"]) / 100:.2f}',
         f'{Decimal(item["saleMinor"]) / 100:.2f}' if item['saleMinor'] is not None else '',
         catalog['currency'], item['sourceCategoryId'], '|'.join(map(str, item['categoryIds'])),
         '|'.join(map(str, item['unresolvedCategoryIds'])), item['sourceSku'], item['imageSources'][0],
         item['sourceUrl'], item['description'])
        for item in products
    ))


if __name__ == '__main__':
    main()
