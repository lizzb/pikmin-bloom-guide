"""Render guide/overview.md (messy hand-written notes) to an HTML fragment.

    python3 tools/build_overview_html.py guide/overview.md out.html

Python standard library only. Every heading becomes a collapsible <details> section
(closed on load) nested by heading level; tables scroll in their own box; all text is
HTML-escaped. Used by tools/build_site.py; never raises on odd input (falls back to
escaped plain text for anything it does not understand).
"""
import html
import re
import sys

CSS = """<style>
:root { --bg:#f4f6f5; --fg:#17211c; --muted:#5a6a62; --card:#fff; --line:#d6ded9; --accent:#1d7a53; --code:#e9efec; }
@media (prefers-color-scheme: dark) {
  :root { --bg:#111815; --fg:#e8efeb; --muted:#9bada2; --card:#1a2420; --line:#2c3a34; --accent:#5cc79a; --code:#243029; }
}
* { box-sizing: border-box; }
body { margin:0; background:var(--bg); color:var(--fg); font:400 16px/1.5 system-ui,-apple-system,"Segoe UI",sans-serif; }
main.notes { max-width:820px; margin:0 auto; padding:8px max(14px,env(safe-area-inset-right)) 48px max(14px,env(safe-area-inset-left)); overflow-wrap:anywhere; }
main.notes a { color:var(--accent); }
.eyebrow { margin:8px 0 2px; font-size:13px; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--accent); }
main.notes > h1 { margin:0 0 6px; font-size:28px; line-height:1.15; }
.bar { display:flex; flex-wrap:wrap; gap:8px; align-items:center; margin:10px 0 14px; }
.bar a, .bar button { font:600 14px system-ui,sans-serif; padding:9px 14px; min-height:40px; border:1px solid var(--line);
  border-radius:10px; background:var(--card); color:var(--fg); text-decoration:none; cursor:pointer; }
.bar a.edit { border-color:var(--accent); color:var(--accent); }
.updated { margin:0 0 14px; font-size:13px; color:var(--muted); }
details { margin:8px 0; border:1px solid var(--line); border-radius:12px; background:var(--card); }
details details { background:transparent; border-radius:10px; }
details > .body { padding:2px 12px 10px; }
summary { cursor:pointer; padding:11px 12px; font-weight:650; line-height:1.3; list-style:none; display:flex; gap:8px; align-items:baseline; min-height:44px; }
summary::-webkit-details-marker { display:none; }
summary::before { content:"\\25B8"; color:var(--accent); flex:none; transition:transform .15s; }
details[open] > summary::before { transform:rotate(90deg); }
summary.l1 { font-size:19px; } summary.l2 { font-size:17px; } summary.l3, summary.l4, summary.l5 { font-size:16px; }
summary a.anchor { margin-left:auto; opacity:.4; text-decoration:none; font-weight:400; padding:0 4px; }
p { margin:8px 0; }
ul, ol { margin:6px 0; padding-left:22px; }
li { margin:3px 0; }
img { max-width:100%; height:auto; vertical-align:middle; }
code { background:var(--code); padding:1px 5px; border-radius:5px; font:0.9em ui-monospace,Menlo,monospace; }
pre { background:var(--code); padding:10px; border-radius:8px; overflow-x:auto; }
pre code { padding:0; background:none; }
.tablebox { overflow-x:auto; margin:10px 0; border:1px solid var(--line); border-radius:8px; -webkit-overflow-scrolling:touch; }
table { border-collapse:collapse; font-size:14px; min-width:100%; }
th, td { border-bottom:1px solid var(--line); padding:6px 10px; text-align:left; vertical-align:top; min-width:90px; overflow-wrap:normal; }
th { background:var(--code); position:sticky; top:0; }
tr:last-child td { border-bottom:0; }
</style>
"""

JS = """<script>
(function () {
  function all(open) { document.querySelectorAll('main.notes details').forEach(function (d) { d.open = open; }); }
  document.getElementById('expand-all').onclick = function () { all(true); };
  document.getElementById('collapse-all').onclick = function () { all(false); };
  // open the section a link such as #rare-decor points at, and the ones around it
  function openHash() {
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    for (var p = el; p; p = p.parentElement) if (p.tagName === 'DETAILS') p.open = true;
    el.scrollIntoView();
  }
  window.addEventListener('hashchange', openHash); openHash();
})();
</script>
"""

URL_RE = re.compile(r'https?://[^\s<>"\')\]]+(?:\)(?![^\s]*\s)|)[^\s<>"\')\]]*')


def inline(text):
    """Escape text, then apply the Markdown inline forms."""
    stash = []

    def keep(s):
        stash.append(s)
        return '\x00%d\x00' % (len(stash) - 1)

    text = text.replace('\x00', '')
    # inline code first (contents untouched)
    text = re.sub(r'`([^`]+)`', lambda m: keep('<code>%s</code>' % html.escape(m.group(1))), text)
    # <br> kept as a line break
    text = re.sub(r'<br\s*/?>', lambda m: keep('<br>'), text, flags=re.I)

    def safe_url(u):
        u = u.strip()
        return u if re.match(r'(https?://|mailto:|#|/|\.\.?/|[\w%.-]+(/|$))', u, re.I) and not re.match(r'\s*(javascript|data):', u, re.I) else ''

    def img(m):
        u = safe_url(m.group(2))
        if not u:
            return keep(html.escape(m.group(0)))
        return keep('<img src="%s" alt="%s" loading="lazy">' % (html.escape(u, True), html.escape(m.group(1), True)))
    text = re.sub(r'!\[([^\]]*)\]\(([^)\s]+)(?:\s+"[^"]*")?\)', img, text)

    def link(m):
        u = safe_url(m.group(2))
        label = m.group(1)
        if not u:
            return keep(html.escape(m.group(0)))
        ext = ' target="_blank" rel="noopener"' if re.match(r'https?://', u, re.I) else ''
        return keep('<a href="%s"%s>' % (html.escape(u, True), ext)) + label + keep('</a>')
    text = re.sub(r'\[([^\]]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)', link, text)

    def bare(m):
        u = m.group(0)
        tail = ''
        while u and u[-1] in '.,;:!?*_':
            tail = u[-1] + tail
            u = u[:-1]
        return keep('<a href="%s" target="_blank" rel="noopener">%s</a>' % (html.escape(u, True), html.escape(u))) + tail
    text = re.sub(r'https?://[^\s<>"\x00]+', bare, text)

    text = html.escape(text, quote=False)
    text = re.sub(r'\*\*(.+?)\*\*', r'<strong>\1</strong>', text)
    text = re.sub(r'__(.+?)__', r'<strong>\1</strong>', text)
    text = re.sub(r'(?<![\w*])\*(?!\s)(.+?)(?<!\s)\*(?![\w*])', r'<em>\1</em>', text)
    text = re.sub(r'(?<![\w_])_(?!\s)(.+?)(?<!\s)_(?![\w_])', r'<em>\1</em>', text)
    return re.sub('\x00(\\d+)\x00', lambda m: stash[int(m.group(1))], text)


def slugify(text, used):
    s = re.sub(r'[^\w\s-]', '', re.sub(r'<[^>]+>|[*_`]', '', text).lower()).strip()
    s = re.sub(r'[\s_]+', '-', s) or 'section'
    base, n = s, 1
    while s in used:
        n += 1
        s = '%s-%d' % (base, n)
    used.add(s)
    return s


HEAD_RE = re.compile(r'^(#{1,6})\s+(.*?)\s*#*\s*$')
LIST_RE = re.compile(r'^([ \t]*)([-*+]|\d+[.)])\s+(.*)$')
LIST_EMPTY_RE = re.compile(r'^([ \t]*)([-*+]|\d+[.)])\s*$')
TABLE_SEP_RE = re.compile(r'^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$')


def indent_of(ws):
    return len(ws.replace('\t', '    '))


def split_row(line):
    line = line.strip()
    if line.startswith('|'):
        line = line[1:]
    if line.endswith('|') and not line.endswith('\\|'):
        line = line[:-1]
    return [c.strip().replace('\\|', '|') for c in re.split(r'(?<!\\)\|', line)]


def render_table(rows):
    head = rows[0]
    out = ['<div class="tablebox"><table><thead><tr>']
    out += ['<th>%s</th>' % inline(c) for c in head]
    out.append('</tr></thead><tbody>')
    for r in rows[2:]:
        r = (r + [''] * len(head))[:max(len(head), len(r))]
        out.append('<tr>' + ''.join('<td>%s</td>' % inline(c) for c in r) + '</tr>')
    out.append('</tbody></table></div>')
    return ''.join(out)


def render_blocks(lines):
    """Render body lines (no headings) to HTML."""
    out = []
    i, n = 0, len(lines)
    para = []

    def flush():
        if para:
            out.append('<p>%s</p>' % '<br>'.join(inline(p.strip()) for p in para))
            para.clear()

    while i < n:
        line = lines[i].rstrip()
        if re.match(r'^\s*```', line):
            flush()
            code = []
            i += 1
            while i < n and not re.match(r'^\s*```', lines[i]):
                code.append(lines[i])
                i += 1
            i += 1
            out.append('<pre><code>%s</code></pre>' % html.escape('\n'.join(code)))
            continue
        if not line.strip():
            flush()
            i += 1
            continue
        if line.lstrip().startswith('|') and i + 1 < n and TABLE_SEP_RE.match(lines[i + 1]) and '-' in lines[i + 1]:
            flush()
            rows = [split_row(line), split_row(lines[i + 1])]
            i += 2
            while i < n and lines[i].strip() and lines[i].lstrip().startswith('|'):
                rows.append(split_row(lines[i]))
                i += 1
            out.append(render_table(rows))
            continue
        if re.match(r'^\s*(---+|\*\*\*+|___+)\s*$', line):
            flush()
            out.append('<hr>')
            i += 1
            continue
        if LIST_RE.match(line) or LIST_EMPTY_RE.match(line):
            flush()
            block = []
            while i < n:
                l = lines[i].rstrip()
                if LIST_RE.match(l) or LIST_EMPTY_RE.match(l):
                    block.append(l)
                    i += 1
                elif l.strip() and block and (l.startswith((' ', '\t'))) and not l.lstrip().startswith('|'):
                    block.append('\x01' + l.strip())  # continuation of previous item
                    i += 1
                elif not l.strip() and i + 1 < n and (LIST_RE.match(lines[i + 1]) or LIST_EMPTY_RE.match(lines[i + 1])):
                    i += 1  # blank line inside a list
                else:
                    break
            out.append(render_list(block))
            continue
        para.append(line)
        i += 1
    flush()
    return '\n'.join(out)


def render_list(block):
    out = []
    stack = []  # (indent, tag)
    open_li = False
    for l in block:
        if l.startswith('\x01'):
            if open_li:
                out.append('<br>' + inline(l[1:]))
            continue
        m = LIST_RE.match(l)
        if m:
            ws, mark, body = m.groups()
        else:
            ws, mark = LIST_EMPTY_RE.match(l).groups()
            body = ''
        ind = indent_of(ws)
        tag = 'ol' if mark[0].isdigit() else 'ul'
        while stack and ind < stack[-1][0]:
            out.append('</li></%s>' % stack.pop()[1])
            open_li = True
        if stack and ind == stack[-1][0] and stack[-1][1] == tag:
            out.append('</li>')
        elif stack and ind == stack[-1][0]:
            out.append('</li></%s>' % stack.pop()[1])
            stack.append((ind, tag))
            out.append('<%s>' % tag)
        elif not stack or ind > stack[-1][0]:
            stack.append((ind, tag))
            out.append('<%s>' % tag)
        if body.strip():
            out.append('<li>' + inline(body.strip()))
        else:
            out.append('<li>')
        open_li = True
    while stack:
        out.append('</li></%s>' % stack.pop()[1])
    return ''.join(out)


def convert(md, title='Notes', updated='', edit_url=''):
    """Return the full head+body fragment (with <style>) for the notes page."""
    lines = md.replace('\r\n', '\n').replace('\r', '\n').split('\n')
    used = set()
    parts = []
    stack = []  # open heading levels
    body = []

    def emit_body():
        if body:
            parts.append('<div class="intro">%s</div>' % render_blocks(body))
            body.clear()

    # body of the current section is flushed as a unit
    def flush_body():
        if body:
            html_ = render_blocks(body)
            body.clear()
            parts.append(html_)

    in_code = False
    for line in lines:
        if re.match(r'^\s*```', line):
            in_code = not in_code
            body.append(line)
            continue
        m = None if in_code else HEAD_RE.match(line)
        if m and m.group(2).strip():
            flush_body()
            level = len(m.group(1))
            while stack and stack[-1] >= level:
                stack.pop()
                parts.append('</div></details>')
            text = m.group(2).strip()
            sid = slugify(text, used)
            parts.append('<details id="%s"><summary class="l%d">%s<a class="anchor" href="#%s" aria-label="Link to this section">#</a></summary><div class="body">'
                         % (sid, min(level, 5), inline(text), sid))
            stack.append(level)
        else:
            body.append(line)
    flush_body()
    while stack:
        stack.pop()
        parts.append('</div></details>')

    head = '<title>%s</title>\n' % html.escape(title) + CSS
    bar = ('<div class="bar"><a class="edit" href="%s" target="_blank" rel="noopener">Edit on GitHub</a>'
           '<button type="button" id="expand-all">Expand all</button>'
           '<button type="button" id="collapse-all">Collapse all</button></div>' % html.escape(edit_url, True))
    upd = '<p class="updated">Updated %s. Edits on GitHub appear here after the site rebuilds (under a minute).</p>' % html.escape(updated) if updated else ''
    return (head + '<main class="notes">\n<p class="eyebrow">Notes</p>\n<h1>%s</h1>\n%s\n%s\n%s\n</main>\n%s'
            % (html.escape(title), bar, upd, '\n'.join(parts), JS))


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit('usage: build_overview_html.py overview.md out.html')
    with open(sys.argv[1], encoding='utf-8') as f:
        src = f.read()
    with open(sys.argv[2], 'w', encoding='utf-8') as f:
        f.write(convert(src))
