"""Text of a post body, for proving that a new layout kept the original words.

flat(html) gives the visible characters in order. Spaces, invisible characters and
dashes used as bullets do not count, `->` equals an arrow, and list numbers count as text.
"""
from html.parser import HTMLParser
import re

BLOCK = {'p', 'br', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'li', 'ul', 'ol', 'hr', 'blockquote', 'div', 'table',
         'thead', 'tbody', 'tr', 'td', 'th', 'img', 'pre', 'figure', 'figcaption', 'iframe'}
INLINE = {'strong', 'em', 'b', 'i', 'u', 's', 'span', 'a', 'code', 'sub', 'sup', 'mark', 'small', 'del'}


class Flat(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.out, self.images, self.lists = [], [], []

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        if tag not in BLOCK | INLINE:              # e.g. the averaged <uiuj>, never meant as a tag
            self.out.append(self.get_starttag_text())
            return
        if tag in BLOCK:
            self.out.append('\n')
        if tag in ('ol', 'ul'):
            self.lists.append(int(attrs.get('start') or 1) if tag == 'ol' else None)
        if tag == 'li' and self.lists and self.lists[-1] is not None:
            self.out.append(f'{self.lists[-1]}. ')
            self.lists[-1] += 1
        if tag == 'img' and attrs.get('src'):
            self.images.append(attrs['src'])

    def handle_endtag(self, tag):
        if tag in ('ol', 'ul') and self.lists:
            self.lists.pop()
        if tag in BLOCK:
            self.out.append('\n')

    def handle_data(self, data):
        self.out.append(data)


def flat(markup):
    parser = Flat()
    parser.feed(markup)
    parser.close()
    text = re.sub(r'[\x00-\x09\x0b-\x1f\u200b-\u200d\ufeff]', '', ''.join(parser.out)).replace('->', '\u2192')
    text = re.sub(r'(?m)^\s*[-\u2022]\s*(?!\d)', '', text)
    return re.sub(r'\s', '', text), parser.images


def corrected(text, fixes):
    """Apply recorded corrections [position, old, new] to the flat original text."""
    out, at = [], 0
    for position, old, new in fixes:
        if position < at or text[position:position + len(old)] != old:
            raise ValueError(f'correction does not fit at {position}: {old!r}')
        out += [text[at:position], new]
        at = position + len(old)
    return ''.join(out) + text[at:]


def repaired(markup, repairs):
    """Undo recorded damage from the first import, e.g. `A*A` that had become italics."""
    for old, new in repairs:
        if old not in markup:
            raise ValueError(f'repair does not fit: {old!r}')
        markup = markup.replace(old, new)
    return markup
