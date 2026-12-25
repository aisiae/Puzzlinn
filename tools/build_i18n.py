"""언어별 HTML 페이지(/en/, /ja/ …)와 sitemap.xml 을 만듭니다.

- 원본은 루트의 한국어 HTML 입니다. 문구를 고친 뒤 이 파일을 다시 실행하세요.
- 번역은 i18n/<언어>.js 에 있고, 한국어 원문이 키입니다.

  python tools/build_i18n.py            페이지 다시 만들기
  python tools/build_i18n.py --check    빠진 번역과 오래된 페이지가 있는지만 확인
  python tools/build_i18n.py --keys     번역해야 하는 문구 모두 출력
"""
import argparse
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SITE = 'https://www.puzzlinn.com'

# 폴더 이름 → HTML lang 값. i18n.js 의 LANGS 와 맞춰 주세요.
LANGS = {'en': 'en', 'ja': 'ja', 'zh-cn': 'zh-CN', 'zh-tw': 'zh-TW', 'es': 'es'}
PAGES = ['index.html', 'arrow.html', 'sudoku.html', 'honeycomb.html', 'colorblock.html',
         'mushroom.html', 'about.html', 'privacy.html', 'terms.html']
SCRIPTS = ['hub.js', 'games.js', 'auth.js', 'game.js', 'sudoku.js', 'honeycomb.js',
           'mushroom.js', 'colorblock.js']
# T(변수) 로 번역하는 데이터: 난이도 이름과 화살표 그림 이름
DATA = {
    'stages.js': [r"\bid: \d+, name: '([^']+)'", r"key: '\w+', label: '([^']+)'"],
    'sudoku-stages.js': [r'_DIFFICULTIES = (\[.*?\])'],
    'honeycomb-stages.js': [r'_DIFFICULTIES = (\[.*?\])'],
    'mushroom-stages.js': [r'_DIFFICULTIES = (\[.*?\])'],
    'colorblock-stages.js': [r'_DIFFICULTIES = (\[.*?\])'],
}

HANGUL = re.compile(r'[가-힣]')
TOKEN = re.compile(r'<!--.*?-->|<(script|style)\b.*?</\1>|<[^>]+>|[^<]+', re.S)
TAG = re.compile(r'<(/?)([\w-]+)([^>]*?)(/?)>', re.S)
ATTR = re.compile(r'\b(aria-label|title|alt|placeholder|content)="([^"]*[가-힣][^"]*)"')
VOID = {'br', 'meta', 'link', 'input', 'img', 'hr'}
HEAD = re.compile(r'\n  <!-- i18n -->.*?<!-- /i18n -->', re.S)


class Dict:
    def __init__(self, lang):
        text = (ROOT / 'i18n' / (lang + '.js')).read_text(encoding='utf-8')
        self.map = json.loads(text[text.index('{'):text.rindex('}') + 1])
        self.missing = []

    def __call__(self, key):
        if key in self.map:
            return self.map[key]
        nums = []

        def hold(m):
            nums.append(m.group())
            return '{%d}' % (len(nums) - 1)
        loose = re.sub(r'\d+', hold, key)
        if nums and loose in self.map:
            return re.sub(r'\{(\d+)\}', lambda m: nums[int(m.group(1))], self.map[loose])
        self.missing.append(key)
        return key


def translate_html(html, tr):
    """글자 덩어리(문장 안의 <b>, <br />, <a> 포함)마다 tr(원문) 으로 바꿉니다."""
    tokens = [m.group() for m in TOKEN.finditer(html)]
    inline = [False] * len(tokens)
    pair = {}
    stack = []
    for i, tok in enumerate(tokens):
        m = TAG.fullmatch(tok)
        if not m:
            inline[i] = not tok.startswith('<')
            continue
        close, name, attrs, selfclose = m.groups()
        if close:
            while stack:
                j = stack.pop()
                if TAG.fullmatch(tokens[j]).group(2) == name:
                    inline[i] = inline[j]
                    pair[i], pair[j] = j, i
                    break
        elif selfclose or name in VOID:
            inline[i] = name == 'br'
        else:
            inside = {TAG.fullmatch(tokens[j]).group(2) for j in stack}
            inline[i] = (name in ('b', 'strong', 'span') and not attrs.strip()) or \
                (name == 'a' and bool(inside & {'p', 'li', 'td'}))
            stack.append(i)

    out = []
    i = 0
    while i < len(tokens):
        if not inline[i]:
            out.append(ATTR.sub(lambda m: '%s="%s"' % (m[1], tr(m[2])), tokens[i])
                       if TAG.fullmatch(tokens[i]) else tokens[i])
            i += 1
            continue
        end = i
        while end < len(tokens) and inline[end]:
            end += 1
        a, b = i, end
        # 덩어리 밖에서 열리거나 닫히는 태그, 전체를 감싸는 태그는 번역 키에서 뺍니다
        while a < b:
            first, last = tokens[a], tokens[b - 1]
            if not first.strip() or first.startswith('</') or \
                    (a in pair and (pair[a] >= b or not ''.join(tokens[pair[a] + 1:b]).strip())):
                a += 1
            elif not last.strip() or (b - 1 in pair and (pair[b - 1] < a or pair[b - 1] > b - 1)):
                b -= 1
            else:
                break
        text = ''.join(tokens[a:b])
        if HANGUL.search(text):
            lead = text[:len(text) - len(text.lstrip())]
            tail = text[len(text.rstrip()):]
            text = lead + tr(re.sub(r'\s+', ' ', text.strip())) + tail
        out.append(''.join(tokens[i:a]) + text + ''.join(tokens[b:end]))
        i = end
    return ''.join(out)


def script_keys(src):
    """T('…') 와 T`…${값}…` 의 키를 찾습니다."""
    keys = []
    for m in re.finditer(r"\bT(?:\((['\"])((?:\\.|(?!\1).)*)\1\)|(`))", src):
        if m.group(3) is None:
            keys.append(re.sub(r'\\(.)', r'\1', m.group(2)))
            continue
        i, n, key = m.end(), 0, ''
        while src[i] != '`':
            if src.startswith('${', i):
                depth, i = 1, i + 2
                while depth:
                    depth += {'{': 1, '}': -1}.get(src[i], 0)
                    i += 1
                key += '{%d}' % n
                n += 1
            else:
                key += src[i]
                i += 1
        keys.append(key)
    return keys


def all_script_keys():
    keys = []
    for name in SCRIPTS:
        keys += script_keys((ROOT / name).read_text(encoding='utf-8'))
    for name, patterns in DATA.items():
        src = (ROOT / name).read_text(encoding='utf-8')
        for p in patterns:
            for hit in re.findall(p, src):
                keys += re.findall(r"['\"]([^'\"]+)['\"]", hit) if hit.startswith('[') else [hit]
    return [k for k in dict.fromkeys(keys) if HANGUL.search(k)]


def url(page, lang='ko'):
    return SITE + ('/' if lang == 'ko' else '/%s/' % lang) + ('' if page == 'index.html' else page)


def alternates(page, tag='<link rel="alternate" hreflang="%s" href="%s" />'):
    rows = [('ko', url(page))] + [(LANGS[c], url(page, c)) for c in LANGS] + [('x-default', url(page))]
    return [tag % row for row in rows]


def korean_page(page, html):
    """한국어 원본의 head 에 언어 링크와 i18n 파일을 넣습니다."""
    html = HEAD.sub('', html)
    block = ['<!-- i18n -->'] + alternates(page) + [
        '<link rel="stylesheet" href="i18n.css" />', '<script src="i18n.js"></script>', '<!-- /i18n -->']
    return re.sub(r'(<link rel="canonical"[^>]*>)', lambda m: m[1] + ''.join('\n  ' + b for b in block), html, count=1)


def localized_page(page, html, lang, tr):
    def fix_link(m):
        attr, value = m.groups()
        if re.match(r'[a-z]+:|/|#', value):
            return m.group()
        path, mark, rest = value.partition('#')
        if path in PAGES:
            path = '/%s/%s' % (lang, '' if path == 'index.html' else path)
        else:
            path = '/' + path
        return '%s="%s"' % (attr, path + mark + rest)

    html = translate_html(html, tr)
    html = re.sub(r'\b(href|src)="([^"]*)"', fix_link, html)
    html = html.replace('<html lang="ko">', '<html lang="%s">' % LANGS[lang], 1)
    html = html.replace('rel="canonical" href="%s"' % url(page), 'rel="canonical" href="%s"' % url(page, lang), 1)
    html = html.replace('href="/manifest.webmanifest"', 'href="/%s/manifest.webmanifest"' % lang, 1)
    html = html.replace('<script src="/i18n.js"></script>',
                        '<script src="/i18n/%s.js"></script>\n  <script src="/i18n.js"></script>' % lang, 1)
    return html.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- tools/build_i18n.py 가 만든 파일입니다. 직접 고치지 마세요 -->', 1)


def localized_manifest(lang, tr):
    data = json.loads((ROOT / 'manifest.webmanifest').read_text(encoding='utf-8'))
    for key in ('name', 'short_name', 'description'):
        data[key] = tr(data[key])
    data.update(lang=LANGS[lang], id='/%s/' % lang, start_url='/%s/' % lang)
    return json.dumps(data, ensure_ascii=False, indent=2) + '\n'


def sitemap(old):
    dates = dict(re.findall(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', old))
    lines = ['<?xml version="1.0" encoding="UTF-8"?>',
             '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for page in PAGES:
        links = ''.join(alternates(page, '<xhtml:link rel="alternate" hreflang="%s" href="%s"/>'))
        for lang in ['ko'] + list(LANGS):
            loc = url(page, lang)
            date = dates.get(loc) or dates.get(url(page))
            stamp = '<lastmod>%s</lastmod>' % date if date else ''
            lines.append('  <url><loc>%s</loc>%s%s</url>' % (loc, stamp, links))
    return '\n'.join(lines + ['</urlset>', ''])


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument('--check', action='store_true')
    parser.add_argument('--keys', action='store_true')
    args = parser.parse_args()

    sources = {p: korean_page(p, (ROOT / p).read_text(encoding='utf-8')) for p in PAGES}
    keys = all_script_keys()

    if args.keys:
        def collect(text):
            keys.append(text)
            return text
        for html in sources.values():
            translate_html(html, collect)
        localized_manifest('en', collect)
        print(json.dumps(list(dict.fromkeys(keys)), ensure_ascii=False, indent=0))
        return

    files = dict(sources)
    files['sitemap.xml'] = sitemap((ROOT / 'sitemap.xml').read_text(encoding='utf-8'))
    problems = []
    for lang in LANGS:
        tr = Dict(lang)
        for page, html in sources.items():
            files['%s/%s' % (lang, page)] = localized_page(page, html, lang, tr)
        files[lang + '/manifest.webmanifest'] = localized_manifest(lang, tr)
        for key in keys:
            tr(key)
        problems += ['%s 번역 없음: %s' % (lang, k) for k in dict.fromkeys(tr.missing)]
        for key, value in tr.map.items():
            if sorted(set(re.findall(r'\{\d+\}', key))) != sorted(set(re.findall(r'\{\d+\}', value))):
                problems.append('%s 값 자리가 다름: %s' % (lang, key))

    for name, text in files.items():
        path = ROOT / name
        if path.exists() and path.read_text(encoding='utf-8') == text:
            continue
        if args.check:
            problems.append('다시 만들어야 함: ' + name)
        else:
            path.parent.mkdir(exist_ok=True)
            path.write_text(text, encoding='utf-8')
            print('만듦:', name)
    for p in problems:
        print(p, file=sys.stderr)
    if problems:
        raise SystemExit(1)
    print('모두 최신이에요')


if __name__ == '__main__':
    main()
