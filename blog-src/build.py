"""Build the ENTHALPY blog: blog.html (listing) plus one detail page per post.

How to add a blog:
  1. Write the article body as HTML in blog-src/posts/<slug>.html
     (use the same blocks as the other posts: quick-answer-card, key-takeaways,
     h2/p, faq-container with <details class="faq-item">, sources-box ...).
  2. Add an entry for it to blog-src/posts.json (order there = order on the blog page;
     the first post is shown as the large featured card).
  3. Run from the website root:  python blog-src/build.py
  4. Add the slug to the clean-URL list in server/index.js if you use the Node server.

Generated files (<slug>.html, blog.html) are overwritten on every build, so edit
blog-src/, not the generated pages. Dates are intentionally not shown anywhere.
"""
import html
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = Path(__file__).resolve().parent
SITE = "https://enthalpypilatesstudio.com"
GTM_ID = "GTM-N5SB346B"

esc = lambda s: html.escape(s, quote=True)


def head(title, description, canonical, og_type, image, keywords="", extra=""):
    kw = f'\n  <meta name="keywords" content="{esc(keywords)}">' if keywords else ""
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
  <!-- Google Tag Manager -->
  <script async src="https://www.googletagmanager.com/gtm.js?id={GTM_ID}"></script>
  <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){{dataLayer.push(arguments);}}
    gtag('js', new Date());
  </script>
  <!-- End Google Tag Manager -->

  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <link rel="icon" type="image/svg+xml" href="assets/favicons/favicon.svg">
  <link rel="icon" type="image/png" sizes="32x32" href="assets/favicons/favicon-32x32.png">
  <link rel="icon" type="image/png" sizes="16x16" href="assets/favicons/favicon-16x16.png">
  <link rel="apple-touch-icon" sizes="180x180" href="assets/favicons/apple-touch-icon-180x180.png">
  <link rel="shortcut icon" href="favicon.ico">
  <link rel="manifest" href="site.webmanifest">
  <meta name="theme-color" content="#4A342A">

  <title>{esc(title)}</title>
  <meta name="description" content="{esc(description)}">{kw}
  <link rel="canonical" href="{canonical}">
  <meta name="robots" content="index, follow">

  <meta property="og:type" content="{og_type}">
  <meta property="og:site_name" content="ENTHALPY Reformer Pilates Studio">
  <meta property="og:title" content="{esc(title)}">
  <meta property="og:description" content="{esc(description)}">
  <meta property="og:url" content="{canonical}">
  <meta property="og:image" content="{SITE}/{image}">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="{esc(title)}">
  <meta name="twitter:description" content="{esc(description)}">
  <meta name="twitter:image" content="{SITE}/{image}">
{extra}
  <link rel="stylesheet" href="assets/prelaunch-waitlist.css">
  <link rel="stylesheet" href="assets/blog.css">
</head>
<body>
  <noscript><iframe src="https://www.googletagmanager.com/ns.html?id={GTM_ID}" height="0" width="0" style="display:none;visibility:hidden"></iframe></noscript>

  <div class="prelaunch-banner">
    <span class="badge">Opening Soon</span>
    <span>ENTHALPY Reformer Pilates is Opening Soon in Defence Colony, New Delhi for Men &amp; Women</span>
    <a href="#waitlist" class="btn-inline open-waitlist-modal" onclick="window.openWaitlistModal()">Join Waitlist &rarr;</a>
  </div>

  <header class="nav">
    <div class="wrap">
      <a href="index.html" aria-label="ENTHALPY home"><img class="logo" src="assets/0368beb7-b5b1-4486-95dc-d48e299a7e05.svg" alt="ENTHALPY"></a>
      <ul class="nav-links">
        <li><a href="classes.html">Classes</a></li>
        <li><a href="timetable.html">Timetable</a></li>
        <li><a href="new-here.html">New Here</a></li>
        <li><a href="pricing.html">Pricing</a></li>
        <li><a href="studio.html">Studio</a></li>
        <li><a href="instructors.html">Instructors</a></li>
        <li><a class="on" href="blog.html">Blog</a></li>
      </ul>
      <div class="act">
        <button class="btn btn-sm open-waitlist-modal" onclick="window.openWaitlistModal()">Join Waitlist</button>
        <button class="menu" aria-label="Open menu"><svg width="24" height="14" viewBox="0 0 24 14" aria-hidden="true"><path d="M0 1h24M0 13h24" stroke="#4A342A" stroke-width="1.4"></path></svg></button>
      </div>
    </div>
  </header>
"""


FOOT = """
  <footer class="foot">
    <div class="wrap">
      <div class="foot-grid">
        <div style="display:flex; flex-direction:column; gap:18px;">
          <img src="assets/420d0ca0-56ee-4172-83a2-88545a413cfc.svg" alt="ENTHALPY" style="height:26px; width:auto; align-self:flex-start;">
          <span style="font-size:12px; letter-spacing:.25em; color:var(--khaki);">MOVEMENT. ENERGY. TRANSFORMATION.</span>
          <span style="font-size:14px; line-height:1.7;">Defence Colony, New Delhi<br>Opening Soon · Daily 6:30 AM – 9:00 PM<br>(Full address shared prior to opening)</span>
        </div>
        <div>
          <h4 style="font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--khaki); margin-bottom:14px;">Studio</h4>
          <ul style="list-style:none; display:flex; flex-direction:column; gap:8px; font-size:14px;">
            <li><a href="about.html">About</a></li>
            <li><a href="instructors.html">Instructors</a></li>
            <li><a href="blog.html">Blog</a></li>
            <li><a href="studio.html">Studio Preview</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--khaki); margin-bottom:14px;">Book</h4>
          <ul style="list-style:none; display:flex; flex-direction:column; gap:8px; font-size:14px;">
            <li><a href="classes.html">Classes</a></li>
            <li><a href="timetable.html">Timetable</a></li>
            <li><a href="pricing.html">Pricing</a></li>
            <li><a href="new-here.html">New Here</a></li>
          </ul>
        </div>
        <div>
          <h4 style="font-size:12px; letter-spacing:.16em; text-transform:uppercase; color:var(--khaki); margin-bottom:14px;">Contact</h4>
          <ul style="list-style:none; display:flex; flex-direction:column; gap:8px; font-size:14px;">
            <li>+91 95899 92237</li>
            <li>admin@enthalpypilatesstudio.com</li>
            <li>Defence Colony, New Delhi</li>
          </ul>
        </div>
      </div>
      <div class="foot-bot">
        <span>&copy; 2026 ENTHALPY. All rights reserved.</span>
        <span>Instagram &middot; LinkedIn &middot; WhatsApp: +91 95899 92237 &middot; admin@enthalpypilatesstudio.com</span>
      </div>
    </div>
  </footer>

  <script src="assets/prelaunch-waitlist.js"></script>
</body>
</html>
"""

CTA = """
    <section style="margin-top: 64px;">
      <div class="cta-band" style="background: #4A342A; color: #F5F1EA; padding: clamp(32px, 5vw, 56px); border-radius: 4px; display: grid; grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr); gap: 40px; align-items: center;">
        <div style="display: flex; flex-direction: column; gap: 14px;">
          <span class="eyebrow" style="color: #D7C9B8; margin-bottom: 0;">Defence Colony, New Delhi · Opening Soon</span>
          <h2 style="font-family: var(--serif); font-size: clamp(26px, 3vw, 40px); font-weight: 400; line-height: 1.1; margin: 0;">Experience the method in South Delhi.</h2>
          <p style="font-size: 15px; color: #D7C9B8; line-height: 1.6; margin: 0;">Reformer Pilates for men and women, in small classes of up to 12 reformers so every member gets proper form correction.</p>
        </div>
        <div>
          <button class="btn open-waitlist-modal" onclick="window.openWaitlistModal()" style="background: #F5F1EA; color: #4A342A; border-color: #F5F1EA; width: 100%; min-height: 52px;">Join Pre-Launch Waitlist &rarr;</button>
        </div>
      </div>
    </section>
"""

TAG = re.compile(r"<[^>]+>")


def plain(fragment):
    return re.sub(r"\s+", " ", html.unescape(TAG.sub("", fragment))).strip()


def faqs(body):
    pat = re.compile(
        r'<details class="faq-item"[^>]*>\s*<summary>(.*?)</summary>\s*<div class="faq-ans">(.*?)</div>\s*</details>',
        re.S,
    )
    return [(plain(q), plain(a)) for q, a in pat.findall(body)]


def url(slug):
    return f"{SITE}/{slug}"


def jsonld(graph):
    data = json.dumps({"@context": "https://schema.org", "@graph": graph}, ensure_ascii=False, indent=2)
    return f'  <script type="application/ld+json">\n{data}\n  </script>\n'


def card(post, featured=False):
    return f"""      <a class="post-card{' featured' if featured else ''}" href="{post['slug']}.html">
        <div class="thumb"><img src="{post['image']}" alt="{esc(post['imageAlt'])}" width="{post['imageWidth']}" height="{post['imageHeight']}" loading="{'eager' if featured else 'lazy'}"></div>
        <div class="body">
          <div class="kicker"><span>{esc(post['category'])}</span><span>&middot;</span><span>{esc(post['readingTime'])}</span></div>
          <h2>{esc(post['title'])}</h2>
          <p>{esc(post['excerpt'])}</p>
          <div class="more"><span>By {esc(post['author'])}</span><b>Read article &rarr;</b></div>
        </div>
      </a>
"""


def build_post(post, posts):
    slug = post["slug"]
    body = (SRC / "posts" / f"{slug}.html").read_text(encoding="utf-8").rstrip()
    canonical = url(slug)
    org = {"@type": "Organization", "name": "ENTHALPY Reformer Pilates Studio", "url": SITE}
    author = (
        {**org}
        if post["author"].startswith("ENTHALPY")
        else {"@type": "Person", "name": post["author"], "jobTitle": post["authorRole"].split(",")[0], "worksFor": org}
    )
    graph = [
        {
            "@type": "Article",
            "@id": f"{canonical}#article",
            "headline": post["title"],
            "description": post["metaDescription"],
            "url": canonical,
            "mainEntityOfPage": canonical,
            "author": author,
            "publisher": {**org, "logo": {"@type": "ImageObject", "url": f"{SITE}/assets/favicon.svg"}},
            "image": {"@type": "ImageObject", "url": f"{SITE}/{post['image']}", "width": post["imageWidth"], "height": post["imageHeight"]},
            "articleSection": post["category"],
            "inLanguage": "en",
        },
        {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": f"{SITE}/blog"},
                {"@type": "ListItem", "position": 3, "name": post["shortTitle"], "item": canonical},
            ],
        },
    ]
    qa = faqs(body)
    if qa:
        graph.insert(1, {
            "@type": "FAQPage",
            "@id": f"{canonical}#faq",
            "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in qa],
        })

    others = [p for p in posts if p["slug"] != slug]
    next_cards = "".join(
        f"""            <a href="{p['slug']}.html" class="next-card">
              <span class="tag-sm">{esc(p['category'])}</span>
              <h4>{esc(p['title'])}</h4>
            </a>
""" for p in others[:3])
    share_text = f"{post['title']} {canonical}"
    from urllib.parse import quote
    out = head(post["metaTitle"], post["metaDescription"], canonical, "article", post["image"], post.get("keywords", ""),
               f'  <meta property="article:author" content="{esc(post["author"])}">\n'
               f'  <meta property="article:section" content="{esc(post["category"])}">\n' + jsonld(graph))
    out += f"""
  <main class="wrap">
    <article>
      <div class="article-header">
        <nav class="crumb-bar" aria-label="Breadcrumb">
          <a href="index.html">Home</a> &rsaquo; <a href="blog.html">Blog</a> &rsaquo; <span>{esc(post['shortTitle'])}</span>
        </nav>
        <span class="eyebrow">{esc(post['eyebrow'])}</span>
        <h1 class="article-title">{esc(post['title'])}</h1>
        <div class="article-meta">
          <div class="author-badge">{esc(post['authorInitials'])}</div>
          <div>
            <div style="font-weight: 600; color: var(--espresso);">By {esc(post['author'])}{(', ' + esc(post['authorRole'])) if post['authorRole'] else ''}</div>
            <div style="font-size: 13px;">{esc(post['readingTime'])} · Defence Colony, New Delhi</div>
          </div>
        </div>
      </div>

      <div class="featured-wrap">
        <img src="{post['image']}" alt="{esc(post['imageAlt'])}" width="{post['imageWidth']}" height="{post['imageHeight']}" loading="eager">
      </div>
      <p class="featured-caption">{esc(post['caption'])}</p>

      <div class="article-content">
{body}

        <div class="read-next-bar">
          <h3>Read next on the ENTHALPY blog</h3>
          <div class="next-grid">
{next_cards}          </div>
          <p style="margin-top: 20px; font-size: 14px;"><a href="blog.html">&larr; All blog posts</a></p>
        </div>

        <div class="share-bar">
          <span class="eyebrow" style="margin-bottom:0;">Share this article</span>
          <div style="display: flex; gap: 10px; flex-wrap: wrap;">
            <a class="share-pill" href="https://api.whatsapp.com/send?text={quote(share_text)}" target="_blank" rel="noopener">WhatsApp</a>
            <a class="share-pill" href="https://www.linkedin.com/sharing/share-offsite/?url={quote(canonical, safe='')}" target="_blank" rel="noopener">LinkedIn</a>
            <button class="share-pill" type="button" onclick="navigator.clipboard.writeText(window.location.href); this.textContent='Link copied';">Copy Link</button>
          </div>
        </div>
      </div>
    </article>
{CTA}  </main>
"""
    out += FOOT
    (ROOT / f"{slug}.html").write_text(out, encoding="utf-8", newline="\n")


def build_listing(posts):
    canonical = f"{SITE}/blog"
    desc = "Guides on reformer Pilates, movement and posture from ENTHALPY Pilates Studio in Defence Colony, New Delhi."
    graph = [
        {
            "@type": "Blog",
            "@id": f"{canonical}#blog",
            "name": "ENTHALPY Blog",
            "description": desc,
            "url": canonical,
            "publisher": {"@type": "Organization", "name": "ENTHALPY Reformer Pilates Studio", "url": SITE},
            "blogPost": [{"@type": "BlogPosting", "headline": p["title"], "url": url(p["slug"]), "image": f"{SITE}/{p['image']}"} for p in posts],
        },
        {
            "@type": "BreadcrumbList",
            "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": f"{SITE}/"},
                {"@type": "ListItem", "position": 2, "name": "Blog", "item": canonical},
            ],
        },
    ]
    out = head("Blog: Reformer Pilates Guides | ENTHALPY", desc, canonical, "website", posts[0]["image"], "", jsonld(graph))
    cards = card(posts[0], featured=True) + "".join(card(p) for p in posts[1:])
    out += f"""
  <main class="wrap" style="padding-bottom: clamp(24px, 4vw, 48px);">
    <div class="blog-hero">
      <span class="eyebrow">The ENTHALPY Blog</span>
      <h1>Movement Journal</h1>
      <p>Plain-English guides to reformer Pilates, movement and posture from ENTHALPY Pilates Studio in Defence Colony, New Delhi.</p>
    </div>

    <div class="blog-grid">
{cards}    </div>
{CTA}  </main>
"""
    out += FOOT
    (ROOT / "blog.html").write_text(out, encoding="utf-8", newline="\n")


def main():
    posts = json.loads((SRC / "posts.json").read_text(encoding="utf-8"))
    for post in posts:
        build_post(post, posts)
        print(f"built {post['slug']}.html")
    build_listing(posts)
    print("built blog.html")


if __name__ == "__main__":
    main()
