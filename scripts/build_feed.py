"""Build the Atom feeds (writing/feed.xml in English, writing/feed-ru.xml in Russian) from the Writing list.

The list in writing/index.html is the single source: every row has a title, summary, date and tags in both
languages and a link to its own page. Run `python3 scripts/build_feed.py` after changing the list.
`python3 scripts/build_feed.py --check` exits with an error when the committed feeds are stale.
"""
import html
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SITE = "https://emil14.github.io"
TAGS_RU = {"LLMs": "LLM", "AI coding": "ИИ-кодинг", "Go": "Go", "Frontend": "Фронтенд", "Backend": "Бэкенд",
           "Dataflow": "Dataflow", "Startups": "Стартапы", "Music": "Музыка", "Career": "Карьера"}
FEEDS = {
    "en": dict(file="feed.xml", title="Emil Valeev: writing and video", subtitle="Articles, videos and Telegram posts, each with its own page."),
    "ru": dict(file="feed-ru.xml", title="Эмиль Валеев: тексты и видео", subtitle="Статьи, видео и посты в Telegram, у каждого своя страница."),
}


def entries():
    s = (ROOT / "writing/index.html").read_text()
    start = s.index('id="work-list">')
    out = []
    for row in re.split(r'(?=<div class="resource-row work-row")', s[start:])[1:]:
        attrs = dict(re.findall(r'data-(date|year|tags)="([^"]*)"', row.split(">")[0]))
        link = re.search(r'<a class="row-link" href="([^"]+)"><span data-en="([^"]*)" data-ru="([^"]*)"', row)
        desc = re.search(r'<p data-en="([^"]*)" data-ru="([^"]*)"', row)
        slug = link.group(1).rstrip("/")
        out.append(dict(
            slug=slug,
            date=attrs.get("date") or f'{attrs["year"]}-01-01',
            title=dict(en=html.unescape(link.group(2)), ru=html.unescape(link.group(3))),
            summary=dict(en=html.unescape(desc.group(1)), ru=html.unescape(desc.group(2))),
            tags=attrs["tags"].split("|"),
        ))
    out.sort(key=lambda e: e["date"], reverse=True)
    return out


def build(lang):
    meta = FEEDS[lang]
    items = entries()
    q = html.escape
    suffix = "?lang=ru" if lang == "ru" else ""
    lines = ['<?xml version="1.0" encoding="utf-8"?>',
             f'<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="{lang}">',
             f"  <title>{q(meta['title'])}</title>",
             f"  <subtitle>{q(meta['subtitle'])}</subtitle>",
             f'  <link rel="alternate" type="text/html" href="{SITE}/writing/{suffix}"/>',
             f'  <link rel="self" type="application/atom+xml" href="{SITE}/writing/{meta["file"]}"/>',
             f"  <id>{SITE}/writing/{meta['file']}</id>",
             f"  <updated>{items[0]['date']}T00:00:00Z</updated>",
             f"  <author><name>{'Emil Valeev' if lang == 'en' else 'Эмиль Валеев'}</name><uri>{SITE}/</uri></author>"]
    for e in items:
        url = f"{SITE}/writing/{e['slug']}/{suffix}"
        lines += ["  <entry>",
                  f"    <title>{q(e['title'][lang])}</title>",
                  f'    <link rel="alternate" type="text/html" href="{url}"/>',
                  f"    <id>{SITE}/writing/{e['slug']}/</id>",
                  f"    <updated>{e['date']}T00:00:00Z</updated>",
                  f"    <summary>{q(e['summary'][lang])}</summary>"]
        for tag in e["tags"]:
            lines.append(f'    <category term="{q(tag if lang == "en" else TAGS_RU[tag])}"/>')
        lines.append("  </entry>")
    lines.append("</feed>")
    return "\n".join(lines) + "\n"


if __name__ == "__main__":
    stale = []
    for lang, meta in FEEDS.items():
        path = ROOT / "writing" / meta["file"]
        text = build(lang)
        if "--check" in sys.argv:
            if not path.exists() or path.read_text() != text:
                stale.append(path.name)
        else:
            path.write_text(text)
            print(f"wrote {path.relative_to(ROOT)}")
    if stale:
        sys.exit(f"Stale feeds: {', '.join(stale)}. Run python3 scripts/build_feed.py")
