"""CSS pass for the landscape frame (see frame.js).

Inside the frame the page is laid out at 1280x720, but media queries and vw/vh units still measure the real
screen. This pass makes the page's CSS see the frame instead:
  - every rule inside a width media query (all of them are max-width at or below 1080px, so none can match a
    1280px frame) is scoped to portrait with html:not(.fx), so it never applies while the frame is on;
  - vw and vh lengths become calc(n*var(--vw)) and calc(n*var(--vh)); the variables are 1vw/1vh normally and
    12.8px/7.2px (1% of 1280x720) while the frame is on.
It touches only <style> blocks, never scripts.
"""
import re

FRAME_W = 1280
MEDIA = re.compile(r'@media\s*\(\s*max-width\s*:\s*(\d+)px\s*\)\s*\{')
UNIT = re.compile(r'(?<![\w.#-])(\d*\.?\d+)(vw|vh)(?![\w-])')


def _block_end(css, start):
    """Index just past the brace that closes the block opened right before `start`."""
    depth, j = 1, start
    while depth:
        c = css[j]
        depth += c == '{'
        depth -= c == '}'
        j += 1
    return j


def _split_selectors(sel):
    """Split a selector list on top-level commas (not inside :is(), :not(), :has() ...)."""
    out, depth, cur = [], 0, ''
    for c in sel:
        depth += c == '('
        depth -= c == ')'
        if c == ',' and depth == 0:
            out.append(cur)
            cur = ''
        else:
            cur += c
    out.append(cur)
    return out


def _portrait(sel):
    s = sel.strip()
    if s.startswith(':root'):
        return ':root:not(.fx)' + s[5:]
    if s.startswith('html'):
        return 'html:not(.fx)' + s[4:]
    return 'html:not(.fx) ' + s


def _scope_rules(inner):
    inner = re.sub(r'/\*.*?\*/', '', inner, flags=re.S)
    out, k = [], 0
    while k < len(inner):
        b = inner.find('{', k)
        if b < 0:
            out.append(inner[k:])
            break
        sel, j = inner[k:b], _block_end(inner, b + 1)
        body = inner[b:j]
        if sel.strip().startswith('@'):
            out.append(sel + body)
        else:
            out.append(','.join(_portrait(x) for x in _split_selectors(sel)) + body)
        k = j
    return ''.join(out)


def _scope_media(css):
    out, i = [], 0
    while True:
        m = MEDIA.search(css, i)
        if not m:
            out.append(css[i:])
            return ''.join(out)
        assert int(m.group(1)) < FRAME_W, 'a width query the frame could match needs its own handling'
        j = _block_end(css, m.end())
        out.append(css[i:m.end()] + _scope_rules(css[m.end():j - 1]) + '}')
        i = j


def _units(css):
    # leave the variables' own definitions (--vw:1vw; --vh:1vh) alone
    return UNIT.sub(lambda m: m.group(0) if css[max(0, m.start() - 5):m.start()] in ('--vw:', '--vh:')
                    else f'calc({m.group(1)}*var(--{m.group(2)}))', css)


def fx_css(html):
    assert not re.search(r'@media[^{]*min-width|@media[^{]*(?:max|min)-height|orientation', ''.join(re.findall(r'<style[^>]*>(.*?)</style>', html, re.S))), \
        'unexpected media query kind'
    return re.sub(r'(<style[^>]*>)(.*?)(</style>)', lambda m: m.group(1) + _units(_scope_media(m.group(2))) + m.group(3), html, flags=re.S)
