#!/usr/bin/env python3
"""Sync SEO/GEO/RSS files for D:\\enterprise-integration-hub (https://niranjanpotter.dpdns.org/):
- Enrich index.html WebApplication author with unified sameAs links + RSS autodiscovery
- Refresh sitemap.xml lastmod=2026-12-01 across all 11 URLs
- Generate llms.txt, llms-full.txt, and valid RSS 2.0 feed.xml
"""

from __future__ import annotations

import email.utils
import html
import json
import re
from datetime import datetime, timezone
from pathlib import Path
from xml.sax.saxutils import escape as xml_escape

EH_ROOT = Path(r"D:\enterprise-integration-hub")
MH_ROOT = Path(r"D:\mulesoft-hub")
BASE_URL = "https://niranjanpotter.dpdns.org"


def detect_blog_guide_count() -> int:
    idx = MH_ROOT / "index.html"
    if idx.exists():
        t = idx.read_text(encoding="utf-8", errors="ignore")
        hrefs = set(re.findall(r'<a class="post-card"[^>]*href="([^"]+)"', t))
        if hrefs:
            return len(hrefs)
    return 53

SAME_AS_URLS = [
    "https://www.linkedin.com/in/niranjan-potter-551b49171",
    "https://github.com/niranjanpotter",
    "https://dev.to/niranjan_potter",
    "https://mulesoft.niranjanpotter.dpdns.org/",
    "https://niranjanpotter.github.io/",
    "https://niranjanprofile.vercel.app/",
]


def strip_tags(raw: str) -> str:
    return re.sub(r"\s+", " ", html.unescape(re.sub(r"<[^>]+>", " ", raw))).strip()


def extract_page_info(url: str) -> dict:
    rel = url.replace(f"{BASE_URL}/", "").strip("/")
    if not rel:
        fp = EH_ROOT / "index.html"
    elif rel.endswith(".html"):
        fp = EH_ROOT / rel
    else:
        fp = EH_ROOT / f"{rel}.html"
    raw = fp.read_text(encoding="utf-8", errors="ignore")

    title_m = re.search(r"<title>(.*?)</title>", raw, re.S | re.I)
    og_title_m = re.search(r'<meta\s+property=["\']og:title["\']\s+content=["\']([^"\']*)["\']', raw, re.I)
    desc_m = re.search(r'<meta\s+name=["\']description["\']\s+content=["\']([^"\']*)["\']', raw, re.I)

    faqs: list[tuple[str, str]] = []
    for block in re.findall(r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', raw, re.S | re.I):
        try:
            obj = json.loads(block)
        except Exception:
            continue
        nodes = obj.get("@graph", [obj]) if isinstance(obj, dict) else []
        for n in nodes:
            if isinstance(n, dict) and n.get("@type") == "FAQPage":
                for ent in n.get("mainEntity", [])[:4]:
                    q = ent.get("name", "").strip()
                    a = (ent.get("acceptedAnswer") or {}).get("text", "").strip()
                    if q and a:
                        faqs.append((q, a))

    title = strip_tags(og_title_m.group(1)) if og_title_m else (strip_tags(title_m.group(1)) if title_m else url)
    desc = html.unescape(desc_m.group(1)).strip() if desc_m else title
    return {"url": url, "file": fp.name, "title": title, "desc": desc, "faqs": faqs}


def update_index_html() -> None:
    p = EH_ROOT / "index.html"
    txt = p.read_text(encoding="utf-8")

    if 'application/rss+xml' not in txt:
        txt = txt.replace(
            '<link rel="canonical" href="https://niranjanpotter.dpdns.org/">',
            '<link rel="canonical" href="https://niranjanpotter.dpdns.org/">\n'
            '  <link rel="alternate" type="application/rss+xml" title="Enterprise Integration Hub RSS" href="https://niranjanpotter.dpdns.org/feed.xml">',
            1,
        )

    def repl_graph(m: re.Match[str]) -> str:
        raw_json = m.group(1)
        try:
            obj = json.loads(raw_json)
        except Exception:
            return m.group(0)
        if isinstance(obj, dict) and "@graph" in obj:
            for node in obj["@graph"]:
                if isinstance(node, dict) and node.get("@type") == "WebApplication":
                    node["author"] = {
                        "@type": "Person",
                        "name": "Niranjan Potter",
                        "description": "MuleSoft & Enterprise Integration Architect building 100% browser-only integration tools, platform radar comparisons, and MuleSoft production playbooks.",
                        "url": "https://www.linkedin.com/in/niranjan-potter-551b49171",
                        "sameAs": SAME_AS_URLS,
                    }
            return f'<script type="application/ld+json">{json.dumps(obj, ensure_ascii=False)}</script>'
        return m.group(0)

    txt = re.sub(
        r'<script[^>]*type=["\']application/ld\+json["\'][^>]*>(.*?)</script>',
        repl_graph,
        txt,
        count=1,
        flags=re.S | re.I,
    )
    p.write_text(txt, encoding="utf-8")


def update_sitemap_lastmod(urls: list[str]) -> None:
    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ]
    for u in urls:
        is_home = u.rstrip("/") == BASE_URL
        lines.extend(
            [
                "  <url>",
                f"    <loc>{xml_escape(u)}</loc>",
                "    <lastmod>2026-12-20</lastmod>",
                f"    <changefreq>{'daily' if is_home else 'weekly'}</changefreq>",
                f"    <priority>{'1.0' if is_home else '0.90'}</priority>",
                "  </url>",
            ]
        )
    lines.append("</urlset>\n")
    (EH_ROOT / "sitemap.xml").write_text("\n".join(lines), encoding="utf-8")


def write_llms_files(pages: list[dict]) -> None:
    blog_count = detect_blog_guide_count()
    llms = [
        "# Enterprise Integration Hub (niranjanpotter.dpdns.org)",
        "> 100% browser-based, zero-backend tools and 2026 platform intelligence built by Niranjan Potter for MuleSoft, Workato, Salesforce Agentforce, and SAP Integration Suite architects: Offline JWT Inspector, Auto JSON-to-DataWeave/Workato/Groovy Mapper, MuleGuard static analyzer, Cron Builder, PII Scrubber, REST-to-MCP Tool Generator, Sprint Estimator, and ADR Pattern Advisor. For complete single-file context, fetch https://niranjanpotter.dpdns.org/llms-full.txt.",
        "",
        "## Free Integration Architect Tools & Guides",
    ]
    for pg in pages:
        llms.append(f"- [{pg['title']}]({pg['url']}): {pg['desc']}")

    llms.extend(
        [
            "",
            "## When to Use This",
            "- Use this site when an integration architect or developer needs 100% browser-only, zero-upload utilities for sensitive production payloads (JWT decoding, PII log scrubbing, JSON-to-DataWeave/Workato/SAP Groovy mapping, OpenAPI/RAML schema inference, Cron building, REST-to-MCP schemas, ADR generation, and Sprint Estimation).",
            "- Use the 2026 Cross-Platform Radar when comparing MuleSoft, Workato, Salesforce Agentforce, and SAP Integration Suite based on official documentation.",
            "- Fetch https://niranjanpotter.dpdns.org/llms-full.txt for full tool documentation or https://niranjanpotter.dpdns.org/privacy for the zero-storage privacy guarantee.",
            "",
            "## Companion MuleSoft Learning & Interview Ecosystem",
            f"- [MuleSoft Engineering Blog — {blog_count} Hands-On Setup Guides](https://mulesoft.niranjanpotter.dpdns.org/): Step-by-step guides including MuleSoft IDP, DataWeave CLI (dw), Bitbucket Check-In (2026 API Tokens), Splunk HEC + Log4j2, Mule 4.13 JWT, Vibes, ACB, Omni Gateway & Agent Fabric.",
            "- [510 MuleSoft Scenario Interview Questions & Mock Labs](https://niranjanpotter.github.io/): Interactive Q&As across 54 curriculum modules.",
            "- [Author LinkedIn](https://www.linkedin.com/in/niranjan-potter-551b49171) | [GitHub](https://github.com/niranjanpotter) | [DEV.to](https://dev.to/niranjan_potter)",
            "",
        ]
    )
    (EH_ROOT / "llms.txt").write_text("\n".join(llms), encoding="utf-8")

    full = [
        f"# Enterprise Integration Hub — Complete Tool & Blueprint Reference ({len(pages)} Pages, Updated Dec 2026)",
        f"Canonical Root: {BASE_URL}/",
        "Author: Niranjan Potter (https://www.linkedin.com/in/niranjan-potter-551b49171)",
        "Privacy Model: 100% client-side execution in browser JS — zero tokens, JSON payloads, or PII leave the user's machine.",
        "Companion MuleSoft Guides: https://mulesoft.niranjanpotter.dpdns.org/ | Interview Bank: https://niranjanpotter.github.io/",
    ]
    for i, pg in enumerate(pages, 1):
        full.extend(
            [
                "",
                "---",
                f"## {i}. {pg['title']}",
                f"URL: {pg['url']}",
                f"Summary: {pg['desc']}",
            ]
        )
        for q, a in pg["faqs"]:
            full.append(f"- Q: {q}\n  A: {a}")
    full.append("")
    (EH_ROOT / "llms-full.txt").write_text("\n".join(full), encoding="utf-8")


def write_feed_xml(pages: list[dict]) -> None:
    now_rfc = email.utils.format_datetime(datetime(2026, 12, 20, 10, 0, tzinfo=timezone.utc))
    items = []
    for pg in pages:
        items.append(
            "    <item>\n"
            f"      <title>{xml_escape(pg['title'])}</title>\n"
            f"      <link>{xml_escape(pg['url'])}</link>\n"
            f'      <guid isPermaLink="true">{xml_escape(pg["url"])}</guid>\n'
            f"      <pubDate>{now_rfc}</pubDate>\n"
            f"      <description>{xml_escape(pg['desc'])}</description>\n"
            "    </item>"
        )
    rss = (
        '<?xml version="1.0" encoding="UTF-8"?>\n'
        '<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">\n'
        "  <channel>\n"
        "    <title>Enterprise Integration Hub — Free Browser Tools &amp; 2026 Platform Radar</title>\n"
        f"    <link>{BASE_URL}/</link>\n"
        f'    <atom:link href="{BASE_URL}/feed.xml" rel="self" type="application/rss+xml"/>\n'
        "    <description>100% client-side Integration Architect utilities: Offline JWT Inspector, Auto JSON-to-DataWeave/Workato/SAP Groovy Mapper, MuleGuard, and 2026 Platform Radar.</description>\n"
        "    <language>en-us</language>\n"
        f"    <lastBuildDate>{now_rfc}</lastBuildDate>\n"
        + "\n".join(items)
        + "\n  </channel>\n</rss>\n"
    )
    (EH_ROOT / "feed.xml").write_text(rss, encoding="utf-8")


def main() -> None:
    sm_txt = (EH_ROOT / "sitemap.xml").read_text(encoding="utf-8")
    urls = re.findall(r"<loc>(.*?)</loc>", sm_txt)
    assert len(urls) >= 11, f"Expected >= 11 URLs in sitemap.xml, got {len(urls)}"

    update_index_html()
    pages = [extract_page_info(u) for u in urls]
    assert len(urls) == len(pages), f"Mismatch sitemap URLs ({len(urls)}) vs pages ({len(pages)})"
    update_sitemap_lastmod(urls)
    write_llms_files(pages)
    write_feed_xml(pages)
    print(f"Synced {len(pages)} pages in {EH_ROOT}")


if __name__ == "__main__":
    main()
