"""Export and optimize the public TMUM product listings and brand photography."""

import argparse
import json
import re
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timedelta, timezone
from decimal import Decimal
from html.parser import HTMLParser
from io import BytesIO
from pathlib import Path
from urllib.parse import urlparse
from urllib.request import Request, urlopen

from PIL import Image, ImageOps


ROOT = Path(__file__).resolve().parents[1]
SOURCE = 'https://tmum.mn'
ART = ROOT / 'public' / 'art'

COLLECTIONS = {
    'pregnancy': {989463, 221436, 895716},
    'baby': {989462, 221433, 196559},
    'postpartum': {989462, 221433, 196559},
    'cards': {208951, 221436, 221433},
    'family': {655266, 196559},
    'planner': {989493, 989492, 989491, 989490, 989476, 989460},
    'stickers': {989486, 989461, 549420},
    'stationery': {989470, 989468, 989459, 989457, 989422, 549421, 184200, 767281, 989430},
    'gifts': {221436, 221433, 196559, 989462, 989470},
}

EDITORIAL = {
    'hero': (221436, 0, 1440),
    'keepsake': (989462, 0, 1250),
    'packing': (989462, 1, 960),
    'memory-pages': (989462, 2, 960),
    'pregnancy-pages': (989463, 2, 1040),
    'card-detail': (208951, 3, 960),
    'family-pages': (655266, 2, 960),
    'planner-gift': (989491, 3, 960),
}


class PlainText(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.parts = []

    def handle_starttag(self, tag, attrs):
        if tag in ('p', 'div', 'br', 'li', 'td', 'tr'):
            self.parts.append('\n')

    def handle_data(self, data):
        self.parts.append(data)


def plain_text(markup):
    parser = PlainText()
    parser.feed(markup or '')
    return '\n'.join(line.strip() for line in ''.join(parser.parts).splitlines() if line.strip())


def fetch(url):
    for attempt in range(3):
        try:
            request = Request(url, headers={'User-Agent': 'TMUM-Catalog/1.0'})
            with urlopen(request, timeout=25) as response:
                return response.read()
        except OSError:
            if attempt == 2:
                raise


def page(number, snapshot):
    body = (snapshot / f'tmum-catalog-{number - 1}.html').read_text(encoding='utf-8') if snapshot else fetch(
        f'{SOURCE}/products?page={number}&sort_field=id&sort_direction=desc'
    ).decode('utf-8')
    match = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', body, re.DOTALL)
    if not match:
        raise ValueError(f'No public products on page {number}')
    return json.loads(match[1])['props']['pageProps']


def safe_photo(value):
    parsed = urlparse(value)
    if parsed.scheme != 'https' or parsed.netloc != 'cdn.zochil.shop' or parsed.query:
        raise ValueError('Unexpected public media URL')
    return value


def minor(amount):
    result = Decimal(amount) * 100
    if not result.is_finite() or result < 0 or result != result.to_integral_value():
        raise ValueError('Invalid MNT price')
    return int(result)


def convert(item, bestsellers, new_since):
    product_id = item['id']
    if item['status'] != 'enabled':
        raise ValueError(f'Unexpected listing status: {product_id}')
    price = None if item['hide_price'] or item['price'] is None else minor(item['price'])
    sale = minor(item['sale_price']) if price is not None and item['sale_price'] is not None else None
    if sale is not None and (sale > price or item['sale_start_at'] or item['sale_expire_at']):
        raise ValueError(f'Review sale: {product_id}')
    images = [item['image'], *(entry.get('url') for entry in json.loads(item['images'] or '[]'))]
    stock = item.get('total_stock')
    if stock is None:
        stock = item.get('stock')
    primary = item['category_id']
    return {
        'id': product_id,
        'name': item['name'].strip(),
        'groups': [name for name, ids in COLLECTIONS.items() if product_id in ids],
        'price': price,
        'sale': sale if sale != price else None,
        'soldOut': bool(item['has_inventory'] and stock is not None and Decimal(stock) <= 0),
        'options': bool(item['variants'] or item['all_options'] or json.loads(item['options'] or '[]')),
        'images': list(dict.fromkeys(safe_photo(value) for value in images if value)),
        'description': plain_text(item['description']) or plain_text(item['short_description']),
        'source': f'/products/{primary if primary is not None else "null"}/{product_id}',
        'bestseller': product_id in bestsellers,
        'recent': (item['created_at'] or '')[:10] >= new_since,
    }


def optimize(task):
    filename, url, size = task
    with Image.open(BytesIO(fetch(url))) as source:
        photo = ImageOps.exif_transpose(source)
        photo.thumbnail((size, size))
        photo.save(ART / filename, 'WEBP', quality=89, method=5)


def run(snapshot):
    first = page(1, snapshot)
    total = int(first['totalCount'])
    page_size = len(first['products'])
    shop = first['shop']
    if shop['currency'] != 'MNT' or not page_size:
        raise ValueError('Expected a non-empty MNT catalog')
    with ThreadPoolExecutor(max_workers=8) as pool:
        pages = [first, *pool.map(lambda number: page(number, snapshot), range(2, (total + page_size - 1) // page_size + 1))]
    items = [item for listing in pages for item in listing['products']]
    if len(items) != total or len({item['id'] for item in items}) != total:
        raise ValueError('Pagination totals disagree')
    today = datetime.now(timezone(timedelta(hours=8))).date()
    recent = (today - timedelta(days=60)).isoformat()
    bestsellers = [int(value) for value in first['bestsellerIds']]
    products = [convert(item, bestsellers, recent) for item in items]
    by_id = {item['id']: item for item in products}
    ART.mkdir(parents=True, exist_ok=True)
    photos = [(f'{item["id"]}.webp', item['images'][0], 780) for item in products if item['images']]
    sources = {key: by_id[product_id]['images'][index] for key, (product_id, index, _) in EDITORIAL.items()}
    with ThreadPoolExecutor(max_workers=9) as pool:
        list(pool.map(optimize, [
            *photos,
            *((f'{name}.webp', sources[name], size) for name, (_, _, size) in EDITORIAL.items()),
            ('logo.webp', safe_photo(shop['logo']), 280),
        ]))
    delivery = [
        {'id': f'published-{item["id"]}', 'name': item['delivery_title'], 'fee': minor(item['delivery_price']),
         'freeAbove': minor(item['delivery_price_limit']) or None, 'note': plain_text(item['delivery_description'])}
        for item in shop.get('delivery_options', []) if item.get('delivery_title') and item.get('delivery_price') is not None
    ]
    catalog = {
        'source': SOURCE, 'exportDate': today.isoformat(), 'products': products, 'delivery': delivery,
        'localImages': [item['id'] for item in products if item['images']],
        'editorialSources': sources, 'shop': {key: (shop[key] or '').strip() for key in
            ('name', 'phone', 'email', 'address', 'facebook_url', 'instagram_url')},
    }
    (ROOT / 'data' / 'catalog.json').write_text(json.dumps(catalog, indent=2, ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Exported {total} public listings and {len(delivery)} delivery zones.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--snapshot', type=Path, help='Directory containing tmum-catalog-0.html and subsequent pages')
    run(parser.parse_args().snapshot)
