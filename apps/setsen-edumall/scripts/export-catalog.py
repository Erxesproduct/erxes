"""Export the public Setsen catalog without persisting Zočil shop configuration."""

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
SOURCE = 'https://setsen-edumall.mn'
PRODUCED = ROOT / 'public' / 'art'

FAVORITES = [810310, 1009506, 850963, 778899]
HERITAGE = [795663, 794440, 793392]
EXTRA_PHOTOS = [1012213, 1009200, 1009187, 1009256, 984397]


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
            request = Request(url, headers={'User-Agent': 'SetsenEdumallCatalog/1.0'})
            with urlopen(request, timeout=25) as response:
                return response.read()
        except OSError:
            if attempt == 2:
                raise


def read_page(number, snapshot):
    if snapshot:
        body = (snapshot / f'{number}.html').read_text(encoding='utf-8')
    else:
        body = fetch(f'{SOURCE}/products?page={number}&sort_field=id&sort_direction=desc').decode('utf-8')
    match = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', body, re.DOTALL)
    if not match:
        raise ValueError(f'No public listing on page {number}')
    return json.loads(match[1])['props']['pageProps']


def valid_image(url):
    parsed = urlparse(url)
    return parsed.scheme == 'https' and parsed.hostname == 'cdn.zochil.shop' and not parsed.query


def category_groups(ids, name, description):
    groups = []
    if 251092 in ids:
        groups.extend(['montessori', 'thinking'])
    if 'модон' in f'{name} {description}'.lower():
        groups.append('wood')
    if ids & {251093, 275086, 280352, 354124}:
        groups.append('thinking')
    if ids & {127702} or re.search(r'угсар|эвлүүл|пазл|лего', name.lower()):
        groups.append('building')
    if ids & {279656}:
        groups.append('language')
    if ids & {311023} or re.search(r'тоолох|тооны самбар|математик', name.lower()):
        groups.append('math')
    if ids & {284615, 341409, 251096}:
        groups.append('movement')
    if ids & {251097, 251100, 274743}:
        groups.append('art')
    if ids & {337876}:
        groups.append('heritage')
    if ids & {127701, 279273, 347393, 318049, 251099, 251098, 251101, 287767, 310667}:
        groups.append('learning')
    return list(dict.fromkeys(groups))


def age_range(title, description):
    # Match age language in a listing. Dimensions and standalone numbers do
    # not count as age evidence.
    text = f'{title}\n{description}'.lower()
    mark = r'(?<![\d.])(\d{1,2})\s*(?:([–—-]|аас|ээс|оос|өөс)\s*(\d{1,2})\s*)?(\+)?\s*(нас|сар)'
    candidates = []
    for match in re.finditer(mark, text):
        start = int(match[1])
        end = int(match[3]) if match[3] else None
        scale = 12 if match[5] == 'нас' else 1
        if start * scale <= 107 and (end is None or start <= end):
            maximum = (end + 1) * scale - 1 if end is not None else None
            follow = text[match.end():match.end() + 24]
            if end is None and not match[4] and not re.search(r'^\s*(?:наас|аас дээш|ээс дээш)', follow):
                maximum = (start + 1) * scale - 1
            candidates.append((start * scale, maximum, match[0]))
    for start, maximum, label in candidates:
        if '-' in label or '–' in label or '—' in label:
            return {'min': start, 'max': maximum, 'label': label}
    if candidates:
        start, maximum, label = candidates[0]
        return {'min': start, 'max': maximum, 'label': label}
    field = re.search(r'(?:^|\n)[ \t•]*нас[ \t:]+(\d{1,2})[ \t]*(\+)?', text)
    if field and int(field[1]) <= 8:
        start = int(field[1])
        return {'min': start * 12, 'max': None if field[2] else (start + 1) * 12 - 1,
                'label': f'{start}{field[2] or ""} нас'}
    return None


def integer_minor(amount):
    value = Decimal(amount) * 100
    if not value.is_finite() or value < 0 or value != value.to_integral_value():
        raise ValueError('Invalid MNT price')
    return int(value)


def category_tree(nodes, root=None):
    for node in nodes:
        if node['status'] != 'enabled':
            continue
        category_id = int(node['id'])
        parent = root or category_id
        yield category_id, parent
        yield from category_tree(node.get('children', []), parent)


def published_delivery(shop):
    for zone in shop.get('delivery_options', []):
        if not zone.get('delivery_title') or zone.get('delivery_price') is None:
            continue
        note = plain_text(zone.get('delivery_description'))
        minimum = re.search(r'(\d+)\s*төгрөгөөс дээш', note, re.IGNORECASE)
        limit = integer_minor(zone['delivery_price_limit']) if zone.get('delivery_price_limit') else None
        yield {
            'id': f'published-{zone["id"]}',
            'name': zone['delivery_title'],
            'fee': integer_minor(zone['delivery_price']),
            'freeAbove': limit or None,
            'minimum': int(minimum[1]) * 100 + 1 if minimum else None,
            'note': note,
        }


def convert(item, roots, bestseller, new_ids):
    product_id = int(item['id'])
    name = item['name'].strip()
    description = plain_text(item['description']) or plain_text(item['short_description'])
    ids = {int(value) for value in [item['category_id'], *(item['category_ids'] or [])] if value is not None}
    ids.update({roots[value] for value in ids if value in roots})
    images = [item['image'], *(entry.get('url') for entry in json.loads(item['images'] or '[]'))]
    images = list(dict.fromkeys(url for url in images if url and valid_image(url)))
    price = None if item['hide_price'] or item['price'] is None else integer_minor(item['price'])
    sale = integer_minor(item['sale_price']) if price is not None and item['sale_price'] is not None else None
    if sale is not None and sale >= price:
        sale = None
    stock = item.get('total_stock', item.get('stock'))
    options = bool(item['all_options'] or item['variants'] or json.loads(item['options'] or '[]'))
    source_id = item['category_id']
    return {
        'id': product_id,
        'name': name,
        'groups': category_groups(ids, name, description),
        'price': price,
        'sale': sale,
        'soldOut': bool(item['has_inventory'] and stock is not None and Decimal(stock) <= 0),
        'options': options,
        'images': images,
        'age': age_range(name, description),
        'description': description,
        'source': f'/products/{source_id if source_id is not None else "null"}/{product_id}',
        'bestseller': product_id in bestseller,
        'recent': product_id in new_ids,
    }


def save_photo(task):
    name, url, size = task
    with Image.open(BytesIO(fetch(url))) as source:
        photo = ImageOps.exif_transpose(source)
        photo.thumbnail((size, size))
        photo.save(PRODUCED / name, 'WEBP', quality=87, method=5)


def export(snapshot):
    first = read_page(1, snapshot)
    total = int(first['totalCount'])
    page_size = len(first['products'])
    shop = first['shop']
    if shop['currency'] != 'MNT' or not page_size:
        raise ValueError('Unexpected public catalog currency or missing data')
    with ThreadPoolExecutor(max_workers=8) as pool:
        pages = [first, *pool.map(lambda number: read_page(number, snapshot), range(2, (total + page_size - 1) // page_size + 1))]
    items = [item for page in pages for item in page['products']]
    if len(items) != total or len({item['id'] for item in items}) != total:
        raise ValueError('Source catalog pagination totals disagree')
    ranks = [int(value) for value in first['bestsellerIds']]
    new_ids = {item['id'] for item in sorted(items, key=lambda x: x['created_at'] or '', reverse=True)[:30]}
    roots = dict(category_tree(first['categories']))
    products = [convert(item, roots, set(ranks), new_ids) for item in items]
    by_id = {product['id']: product for product in products}
    display = list(dict.fromkeys([
        *FAVORITES, *HERITAGE, *EXTRA_PHOTOS,
        *(product['id'] for product in products if product['recent']),
        *ranks,
    ]))
    to_save = [(f'{item}.webp', by_id[item]['images'][0], 780) for item in display if item in by_id and by_id[item]['images']]
    if not valid_image(shop['logo']):
        raise ValueError('Unexpected shop logo URL')
    PRODUCED.mkdir(parents=True, exist_ok=True)
    with ThreadPoolExecutor(max_workers=8) as pool:
        list(pool.map(save_photo, [*to_save, ('logo.webp', shop['logo'], 240)]))
    catalog = {
        'source': SOURCE,
        'exportDate': datetime.now(timezone(timedelta(hours=8))).date().isoformat(),
        'products': products,
        'favorites': FAVORITES,
        'bestsellers': ranks,
        'heritage': HERITAGE,
        'localImages': [int(name.split('.')[0]) for name, _, _ in to_save],
        'delivery': list(published_delivery(shop)),
        'shop': {key: shop[key] for key in ('name', 'phone', 'email', 'facebook_url', 'instagram_url')},
    }
    (ROOT / 'data' / 'catalog.json').write_text(json.dumps(catalog, separators=(',', ':'), ensure_ascii=False) + '\n', encoding='utf-8')
    print(f'Exported {len(products)} listings. {sum(bool(product["age"]) for product in products)} contain an age reference.')


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('--snapshot', type=Path, help='Directory with public listing HTML named 1.html, 2.html, …')
    export(parser.parse_args().snapshot)
