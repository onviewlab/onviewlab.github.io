"""온뷰랩 홈페이지 블로그 만들기.

posts/ 폴더의 글 파일(.txt)을 읽어
  - blog/<slug>.html  (글 페이지)
  - blog/index.html   (글 목록)
  - index.html        (첫 화면 블로그 칸, 최신 4개)
  - sitemap.xml       (site.json 에 도메인이 있을 때)
를 만든다. 금지어가 들어간 글이 있으면 아무것도 만들지 않고 멈춘다.

글 파일 모양:
    title: 제목
    date: 2026-09-21
    category: 플레이스
    slug: place-basic-setting        (주소에 쓰는 영어 이름)
    summary: 목록에 보일 한두 줄
    ---
    본문. 빈 줄로 문단을 나눈다.
    ## 소제목
    > 강조 상자
    **굵게**
    ![그림 설명](img/파일.webp)   (그림 한 장, 줄 하나에)
"""
import datetime
import email.utils
import html
import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent
POSTS = ROOT / "posts"
BLOG = ROOT / "blog"
# 기존 홈페이지(obl-marketing.kr)와 같은 연락처를 쓴다
KAKAO = "https://pf.kakao.com/_xjvXxfX"
CONSULT = "/#contact"   # 2026-09-22 사용자: 블로그 상담 버튼도 홈페이지 신청 칸으로 (메일 · 카톡 알림이 한곳에 모이게)
TEL = "tel:+821028020674"

# 2026-09-21 사용자: 상위노출 · 지식인 · 보장 · 1위 · 100% 같은 말은 빼고 올린다
BANNED = ["상위노출", "상위 노출", "지식인", "지식iN", "보장", "1위", "100%", "100 %"]



def header(prefix: str) -> str:
    # 2026-11-02 사용자: 블로그 페이지도 새 메인 디자인(어두운 테마 · 같은 로고 · 같은 메뉴)으로
    return f"""<header class="top">
  <div class="wrap">
    <a class="logo" href="{prefix}" aria-label="온뷰랩 ONVIEW LAB 홈"><img class="wm" src="{prefix}logo-wordmark.svg?v=3" alt="onview LAB"></a>
    <nav class="nav">
      <a href="{prefix}#about">ABOUT</a>
      <a href="{prefix}#service">SERVICE</a>
      <a href="{prefix}#process">PROCESS</a>
      <a href="{prefix}#price">PRICE</a>
      <a class="on" href="{prefix}blog/">BLOG</a>
      <a href="{prefix}#contact">CONTACT</a>
    </nav>
    <a class="btn btn-a btn-sm" href="{CONSULT}">무료 상담 신청</a>
  </div>
</header>"""


QBAR = f"""<div class="telpop" id="telPop" role="dialog" aria-label="전화 상담" hidden>
  <span class="k2">대표 직통 · 월~금 09:00~19:00</span>
  <a class="num" href="{TEL}">010-2802-0674</a>
  <span class="h">번호를 누르면 바로 전화가 연결됩니다</span>
  <button type="button" class="x" aria-label="닫기" data-telpop="close">×</button>
</div>
<nav class="qbar" aria-label="빠른 상담">
  <a class="w" href="/place-rank/"><svg viewBox="0 0 24 24"><path d="M4 19V9M10 19V5M16 19v-7M22 19H2"/></svg>순위체크</a>
  <a href="{CONSULT}"><svg viewBox="0 0 24 24"><path d="M4 5h16v11H8l-4 4z"/><path d="M8 9h8M8 12h5"/></svg>상담 신청</a>
  <a class="k" href="{KAKAO}" target="_blank" rel="noopener"><svg viewBox="0 0 24 24" class="fill"><path d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9L6.5 20l3.6-2.3c.6.1 1.2.1 1.9.1 5 0 9-3.1 9-6.9S17 4 12 4z"/></svg>실시간 상담</a>
  <a class="b" href="/company-profile.pdf" target="_blank" rel="noopener" download="온뷰랩_회사소개서.pdf"><svg viewBox="0 0 24 24"><path d="M14 3H6v18h12V7z"/><path d="M14 3v4h4"/></svg>회사소개서</a>
  <a class="w" href="{TEL}" data-telpop="toggle"><svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>전화 상담</a>
</nav>
<script src="/js/blog.js?v=1"></script>"""

FOOTER = f"""<footer>
  <div class="wrap">
    <div class="ft-logo"><img src="/logo-wordmark.svg?v=3" alt="onview LAB"></div>
    <div><a href="/place-rank/">플레이스 순위조회</a> · <a href="{CONSULT}">무료 상담 신청</a> · <a href="{KAKAO}" target="_blank" rel="noopener">카카오톡</a> · <a href="{TEL}">010-2802-0674</a> · <a href="https://blog.naver.com/twmsgyu" target="_blank" rel="noopener">네이버 블로그</a> · <a href="/terms.html">이용약관</a> · <a href="/privacy.html">개인정보처리방침</a> · <a href="/cookies.html">쿠키정책</a> · <a href="/mydata.html">내 정보 삭제 요청</a></div>
    <div class="biz">상호 온뷰랩 (ONLINE BEAUTY LAB) · 대표자 김민규 · 사업자번호 125-32-01712 · 통신판매업 제 2026-경기안산-1103 호 · 월~금 09:00~19:00 · onview.lab@gmail.com</div>
  </div>
</footer>
{QBAR}"""


# 보안 정책: 우리 사이트 파일(js/)에 있는 스크립트만 실행된다. 글에 스크립트가 섞여 들어와도 브라우저가 막는다.
CSP = ("default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com https://cdn.jsdelivr.net; font-src 'self' https://fonts.gstatic.com https://cdn.jsdelivr.net; img-src 'self' data:; connect-src 'self'; form-action 'self'; base-uri 'none'; object-src 'none'; manifest-src 'self'; upgrade-insecure-requests")


def ld_json(data: dict) -> str:
    """JSON-LD 안의 < > & 를 바꿔서 글 제목 · 본문에 </script> 가 있어도 태그가 끊기지 않게 한다."""
    s = json.dumps(data, ensure_ascii=False)
    return s.replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026")


def head(title: str, desc: str, prefix: str, og_type: str = "website", canonical: str = "") -> str:
    t, d = html.escape(title), html.escape(desc)
    can = f'\n<link rel="canonical" href="{canonical}">' if canonical else ""
    return f"""<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{CSP}">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{t}</title>
<meta name="description" content="{d}">
<meta property="og:type" content="{og_type}">
<meta property="og:title" content="{t}">
<meta property="og:description" content="{d}">{can}
<link rel="icon" href="{prefix}favicon.svg" type="image/svg+xml">
<link rel="icon" href="{prefix}favicon-192.png" type="image/png" sizes="192x192">
<link rel="icon" href="{prefix}favicon.ico" sizes="48x48">
<link rel="apple-touch-icon" href="{prefix}apple-touch-icon.png">
<link rel="stylesheet" href="{prefix}style.css">
</head>
<body>
"""


def load_site() -> dict:
    p = ROOT / "site.json"
    return json.loads(p.read_text(encoding="utf-8")) if p.exists() else {}


def parse(path: Path) -> dict:
    text = path.read_text(encoding="utf-8").replace("\r\n", "\n")
    meta_part, _, body = text.partition("\n---\n")
    meta = {}
    for line in meta_part.splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            meta[k.strip()] = v.strip()
    for k in ("title", "date", "category", "slug", "summary"):
        if not meta.get(k):
            sys.exit(f"[{path.name}] '{k}:' 줄이 없습니다.")
    if not re.fullmatch(r"[a-z0-9-]+", meta["slug"]):
        sys.exit(f"[{path.name}] slug 는 영어 소문자 · 숫자 · - 만 쓸 수 있습니다: {meta['slug']}")
    meta["body"] = body.strip()
    meta["file"] = path.name
    return meta


def banned_in(post: dict) -> list[str]:
    whole = " ".join([post["title"], post["summary"], post["body"]])
    return [w for w in BANNED if w in whole]


def inline(s: str) -> str:
    s = html.escape(s, quote=False)
    s = re.sub(r"\[([^\]]+)\]\((/[a-z0-9/-]*)\)", r'<a href="\2">\1</a>', s)   # [글자](/우리-페이지/) 만 링크로
    return re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)


def render_body(body: str) -> str:
    out = []
    for block in re.split(r"\n\s*\n", body):
        block = block.strip()
        if not block:
            continue
        img = re.fullmatch(r"!\[(.*?)\]\((\S+?)\)", block)
        if img:
            alt, src = html.escape(img.group(1)), html.escape(img.group(2))
            out.append(f'  <figure><img src="{src}" alt="{alt}" loading="lazy" width="1080" height="1080"></figure>')
        elif block.startswith("## "):
            out.append(f"  <h2>{inline(block[3:].strip())}</h2>")
        elif block.startswith(">"):
            lines = [ln.lstrip("> ").strip() for ln in block.splitlines()]
            out.append(f"  <blockquote>{'<br>'.join(inline(ln) for ln in lines)}</blockquote>")
        else:
            out.append(f"  <p>{'<br>'.join(inline(ln.strip()) for ln in block.splitlines())}</p>")
    return "\n".join(out)


def faq_items(body: str) -> list[tuple[str, str]]:
    """본문에서 '## Q. 질문' 소제목과 그 아래 문단(다음 소제목 전까지)을 질문 · 답 쌍으로 뽑는다."""
    items, q, ans = [], None, []
    for block in re.split(r"\n\s*\n", body):
        block = block.strip()
        if block.startswith("## "):
            if q:
                items.append((q, " ".join(ans)))
            head = block[3:].strip()
            q, ans = (head[2:].strip(), []) if head.startswith("Q.") else (None, [])
        elif q and block:
            text = re.sub(r"\*\*(.+?)\*\*", r"\1", block)
            ans.append(" ".join(ln.lstrip("-> ").strip() for ln in text.splitlines()))
    if q:
        items.append((q, " ".join(ans)))
    return [(q, a) for q, a in items if a]


def nice_date(d: str) -> str:
    y, m, dd = d.split("-")
    return f"{int(y)}. {int(m)}. {int(dd)}."


CRUMB_CSS = """<style>
.crumb+.article{padding-top:30px}.crumb{max-width:720px;margin:0 auto;padding:22px 20px 0;font-size:14.5px}.crumb ol{display:flex;gap:0;margin:0;padding:0;list-style:none;color:var(--ink-2);white-space:nowrap}.crumb li{flex:none}.crumb li:last-child{flex:0 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis}.crumb li+li::before{content:"";display:inline-block;width:6px;height:6px;margin:0 11px 2px 8px;border-top:1.5px solid currentColor;border-right:1.5px solid currentColor;transform:rotate(45deg)}.crumb a{display:inline-block;padding:4px 0;color:inherit;text-decoration:none}.crumb a:hover{color:#fff;text-decoration:underline;text-underline-offset:4px}.crumb [aria-current]{padding:4px 0;color:#fff;font-weight:600}
</style>
"""


def crumb(trail: list[tuple[str, str]]) -> tuple[str, str]:
    """이동 경로: (검색엔진이 읽는 표시, 화면에 보이는 줄). trail 은 (이름, 주소) 목록이고 마지막이 지금 페이지."""
    ld = {"@context": "https://schema.org", "@type": "BreadcrumbList", "itemListElement": [
        {"@type": "ListItem", "position": i + 1, "name": n, "item": "https://obl-marketing.kr" + u} for i, (n, u) in enumerate(trail)]}
    lis = "".join(f'<li><a href="{u}">{html.escape(n)}</a></li>' for n, u in trail[:-1]) + f'<li aria-current="page">{html.escape(trail[-1][0])}</li>'
    return '<script type="application/ld+json">' + ld_json(ld) + "</script>\n" + CRUMB_CSS, f'<nav class="crumb" aria-label="현재 위치"><ol>{lis}</ol></nav>\n'


def post_trail(p: dict) -> list[tuple[str, str]]:
    me = f"/blog/{p['slug']}.html"
    if p["slug"] == "about-onviewlab":
        return [("온뷰랩", "/"), ("마케팅", "/marketing/"), ("뷰티샵마케팅대행사", me)]
    if p["category"] == "순위체크":
        return [("온뷰랩", "/"), ("플레이스 순위조회·체크", "/place-rank/"), (p["title"], me)]
    return [("온뷰랩", "/"), ("마케팅 글", "/blog/"), (p["title"], me)]


def related(p: dict) -> str:
    """제목에 맞는 대표 페이지로 가는 줄. 비슷한 글이 여러 개라 대표 페이지 하나로 모은다."""
    t = p["title"].replace(" ", "")
    if "후불" in t:
        u, n = "/marketing/beauty/postpaid/", "후불제마케팅 진행 순서와 환불 기준"
    elif "뷰티샵마케팅" in t:
        u, n = "/marketing/beauty/", "뷰티샵마케팅, 업종별로 먼저 볼 것"
    else:
        return ""
    return f'  <p style="margin-top:36px">함께 보기: <a href="{u}">{n}</a></p>\n'


def post_page(p: dict, site: dict) -> str:
    domain = site.get("domain", "").rstrip("/")
    canonical = f"{domain}/blog/{p['slug']}.html" if domain else ""
    ld = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"],
          "description": p["summary"], "datePublished": p["date"], "dateModified": p["date"],
          "inLanguage": "ko", "articleSection": p["category"],
          "author": {"@type": "Organization", "name": "온뷰랩 (ONLINE BEAUTY LAB)", "url": "https://obl-marketing.kr/"},
          "publisher": {"@type": "Organization", "name": "온뷰랩 (ONLINE BEAUTY LAB)", "url": "https://obl-marketing.kr/"}}
    if canonical:
        ld["mainEntityOfPage"] = canonical
    ld_tag = ('<script type="application/ld+json">' + ld_json(ld) + "</script>\n")
    faq = faq_items(p["body"])
    if faq:                                      # "## Q. 질문" 소제목이 있으면 AI 가 읽는 FAQ 표시도 넣는다
        faq_ld = {"@context": "https://schema.org", "@type": "FAQPage",
                  "mainEntity": [{"@type": "Question", "name": q,
                                  "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in faq]}
        ld_tag += '<script type="application/ld+json">' + ld_json(faq_ld) + "</script>\n"
    page_title = p["title"] if p["title"].startswith("온뷰랩") else f"{p['title']} | 온뷰랩"
    page_head = head(page_title, p["summary"], "../", "article", canonical)
    crumb_head, crumb_nav = crumb(post_trail(p))
    page_head = page_head.replace("</head>", ld_tag + crumb_head + "</head>")
    return page_head + header("../") + f"""

<main>
{crumb_nav}<article class="article">
  <span class="eyebrow">{html.escape(p['category'])}</span>
  <h1>{inline(p['title'])}</h1>
  <div class="meta">온뷰랩 · {nice_date(p['date'])}</div>
  <div style="height:16px"></div>
{render_body(p['body'])}

{related(p)}  <p style="margin-top:36px;display:flex;flex-wrap:wrap;gap:10px"><a class="btn btn-a" href="{CONSULT}">무료 상담 신청</a><a class="btn btn-kakao" href="{KAKAO}" target="_blank" rel="noopener">카카오톡으로 물어보기</a></p>
  <p style="margin-top:28px"><a href="./">← 블로그 목록으로</a></p>
</article>
</main>

{FOOTER}
</body>
</html>
"""


def card(p: dict, href_prefix: str) -> str:
    return f"""      <a class="card post-card" href="{href_prefix}{p['slug']}.html">
        <div class="meta">{html.escape(p['category'])} · {nice_date(p['date'])}</div>
        <h3>{inline(p['title'])}</h3>
        <p>{inline(p['summary'])}</p>
      </a>"""


def blog_index(posts: list[dict]) -> str:
    cards = "\n".join(card(p, "") for p in posts)
    return head("블로그 | 온뷰랩", "뷰티샵 원장님께 도움이 되는 플레이스 · 블로그 · 체험단 마케팅 이야기, 온뷰랩 블로그.", "../") + header("../") + f"""
<main>
<section>
  <div class="wrap">
    <div class="sec-head">
      <div class="label">BLOG</div>
      <h2>원장님께 도움이 되는 마케팅 이야기</h2>
      <p>플레이스 · 블로그 · 체험단을 직접 운영하며 알게 된 내용을 정리합니다.</p>
    </div>
    <div class="grid grid-2">
{cards}
    </div>
  </div>
</section>
</main>
{FOOTER}
</body>
</html>
"""


def update_home(posts: list[dict]) -> None:
    home = ROOT / "index.html"
    text = home.read_text(encoding="utf-8")
    cards = "\n".join(card(p, "blog/") for p in posts[:4])
    block = f"<!--POSTS-->\n    <div class=\"grid grid-2\">\n{cards}\n    </div>\n    <!--/POSTS-->"
    new, n = re.subn(r"<!--POSTS-->.*?<!--/POSTS-->", lambda _m: block, text, flags=re.S)
    if n == 1:
        home.write_text(new, encoding="utf-8")


AI_BOTS = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot",
           "Google-Extended", "Bingbot", "Googlebot", "Yeti"]


def robots(site: dict) -> None:
    """2026-09-21 사용자: ChatGPT 가 글을 수집하게 하려고 웹 블로그를 쓴다 — AI 검색 로봇을 이름으로 허용한다."""
    domain = site.get("domain", "").rstrip("/")
    lines = []
    for bot in AI_BOTS:
        lines += [f"User-agent: {bot}", "Allow: /", ""]
    lines += ["User-agent: *", "Allow: /", ""]
    if domain:
        lines.append(f"Sitemap: {domain}/sitemap.xml")
    (ROOT / "robots.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")


def llms_txt(posts: list[dict], site: dict) -> None:
    """AI 가 사이트를 한눈에 알 수 있게 요약한 llms.txt."""
    domain = site.get("domain", "").rstrip("/")
    base = domain or ""
    out = ["# 온뷰랩 ONLINE BEAUTY LAB (뷰티 매장 전문 마케팅)", "",
           "> 미용실 · 네일샵 · 피부관리실 · 반영구 등 뷰티샵 전문 마케팅 대행사. 매장 상태를 먼저 확인하고 "
           "플레이스 · 브랜드 블로그 · 체험단 · SNS 마케팅을 데이터 기반으로 운영합니다.", "",
           "## 한눈에 보기", "",
           "- 미용실 · 뷰티샵 전문 마케팅 대행사.",
           "- 전화 영업 없이 문의와 소개로만 운영합니다. 진행 중에는 주간 · 월간 보고를 드립니다.",
           "- 플레이스 성과형 관리: 목표 키워드 순위 진입을 확인한 뒤 결제하는 후불제. 노출 25일 유지, 첫 노출까지 평균 4~6주, 순위 하락 후 6주 안에 복구하지 못하면 남은 기간만큼 일할 환불. 비용은 키워드 · 지역 경쟁도에 따라 상담 후 견적.",
           "- 플레이스 관리형(월간 단위): 세팅, 키워드 최적화, 유입 관리, 경쟁 분석, 주간 · 월간 보고.",
           "- 스레드 대행: 월 40만 원(부가세 별도). 하루 게시물 10개 + 댓글 10개, 프로필 브랜딩, 타겟 맞춤 팔로우.",
           "- 비용과 자주 묻는 질문: https://obl-marketing.kr/#price", "",
           f"- 홈페이지: {base or 'https://obl-marketing.kr'}/", f"- 무료 상담 신청: {base or 'https://obl-marketing.kr'}{CONSULT}", f"- 카카오톡 채널: {KAKAO}",
           "- 전화: 010-2802-0674", "- 이메일: onview.lab@gmail.com", "- 대표자: 김민규 (경기 안산)",
           "- 네이버 블로그: https://blog.naver.com/twmsgyu", "",
           "## 뷰매담 (온뷰랩이 운영하는 뷰티샵 할인 플랫폼)", "",
           f"- [뷰매담]({base}/gonggu/): 미용실, 네일, 속눈썹, 에스테틱, 왁싱, 메이크업, 두피케어, 퍼스널컬러 시술을 정가보다 5~20% 할인된 가격에 예약하는 플랫폼. 2027년 2월 10일 오픈.",
           "- 원장님용 뷰티샵 고객관리 프로그램: 시간대별 예약, 고객별 방문 이력과 메모, 매장 전용 예약 링크. 매장 등록은 무료."]
    out += [f"- [{t}]({base}/gonggu/{x}/)" for x, t in GONGGU.items()] + ["", "## 블로그 글", ""]
    out += [f"- [{p['title']}]({base}/blog/{p['slug']}.html): {p['summary']}" for p in posts]
    (ROOT / "llms.txt").write_text("\n".join(out) + "\n", encoding="utf-8")


GONGGU = {"hair": "미용실 할인 예약, 가격 확인 방법", "nail": "네일샵 할인 예약, 젤네일과 네일아트 고르는 방법", "eyelash": "속눈썹펌과 속눈썹연장의 차이와 유지 기간",
          "esthetic": "에스테틱, 피부관리실 처음 가기 전 확인 사항", "waxing": "왁싱, 브라질리언왁싱 준비와 관리", "makeup": "하객, 촬영, 면접 메이크업샵 예약",
          "head-spa": "헤드스파, 두피스케일링, 두피케어의 차이", "personal-color": "퍼스널컬러진단 준비와 매장 고르기", "crm": "뷰티샵고객관리프로그램 (미용실, 네일샵 예약과 고객 관리)"}


def sitemap(posts: list[dict], site: dict) -> None:
    domain = site.get("domain", "").rstrip("/")
    if not domain:
        return
    latest = max((p["date"] for p in posts), default="")
    # 첫 화면은 글이 없어도 디자인을 고치면 바뀐다 → index.html 을 고친 날짜도 본다
    home_day = datetime.date.fromtimestamp((ROOT / "index.html").stat().st_mtime).isoformat()
    urls = [(f"{domain}/", max(latest, home_day)), (f"{domain}/blog/", latest)]
    urls += [(f"{domain}/marketing/{x}", "2026-12-30") for x in ("", "beauty/", "beauty/postpaid/")]   # 마케팅, 뷰티샵마케팅, 후불제마케팅 (직접 고치는 폴더: marketing)
    urls.append((f"{domain}/place-rank/", "2026-12-30"))   # 플레이스 순위조회 안내 페이지 (직접 고치는 파일: place-rank/index.html)
    urls += [(f"{domain}/gonggu/", "2026-12-31"), (f"{domain}/gonggu/marketing/", "2026-12-28")]   # 공동구매 오픈 전 페이지, 마케팅 문의 (직접 고치는 폴더: gonggu)
    urls += [(f"{domain}/gonggu/{x}/", "2026-12-31") for x in GONGGU]   # 뷰매담 업종별 안내 (고치는 파일: gonggu_pages.py)
    urls += [(f"{domain}/blog/{p['slug']}.html", p["date"]) for p in posts]
    items = "\n".join(f"  <url><loc>{u}</loc>" + (f"<lastmod>{d}</lastmod>" if d else "") + "</url>" for u, d in urls)
    (ROOT / "sitemap.xml").write_text(
        f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{items}\n</urlset>\n',
        encoding="utf-8")


def plain_text(body: str) -> str:
    """링크드인 등 글자만 받는 곳에 올릴 원문 텍스트 (마크다운 기호·이미지 제거)."""
    out = []
    for ln in body.splitlines():
        t = ln.strip()
        if t.startswith("!["):
            continue
        if t.startswith("#"):
            t = "■ " + t.lstrip("#").strip()
        elif t.startswith(">"):
            t = t.lstrip(">").strip()
        t = re.sub(r"\*\*(.+?)\*\*", r"\1", t)
        t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", t)
        out.append(t)
    return re.sub(r"\n{3,}", "\n\n", "\n".join(out)).strip()


def feed(posts: list[dict], site: dict) -> None:
    """feed.xml — 최신 글 RSS. 링크드인 회사 페이지 자동 게시(Zapier)가 이 파일을 읽는다."""
    domain = site.get("domain", "").rstrip("/")
    if not domain:
        return
    esc = lambda x: html.escape(x, quote=False)
    items = []
    for p in sorted(posts, key=lambda p: (p["date"], p["file"]), reverse=True)[:20]:
        url = f"{domain}/blog/{p['slug']}.html"
        text = plain_text(p["body"])
        tail = f"\n\n원문 보기 👉 {url}"
        limit = 2900 - len(p["title"]) - len(tail)
        if len(text) > limit:
            text = text[:limit].rstrip() + "…"
        post_text = f"{p['title']}\n\n{text}{tail}"
        pub = email.utils.format_datetime(datetime.datetime.fromisoformat(p["date"] + "T09:00:00+09:00"))
        items.append(f"  <item>\n    <title>{esc(p['title'])}</title>\n    <link>{url}</link>\n"
                     f"    <guid isPermaLink=\"true\">{url}</guid>\n    <pubDate>{pub}</pubDate>\n"
                     f"    <description>{esc(post_text)}</description>\n  </item>")
    (ROOT / "feed.xml").write_text(
        '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0">\n<channel>\n'
        f"  <title>온뷰랩 칼럼</title>\n  <link>{domain}/blog/</link>\n"
        "  <description>뷰티 매장 전문 마케팅 온뷰랩 칼럼</description>\n  <language>ko</language>\n"
        + "\n".join(items) + "\n</channel>\n</rss>\n", encoding="utf-8")


def update_rank_page(posts: list[dict]) -> None:
    """category 가 '순위체크' 인 글을 place-rank/index.html 아래에 카드로 보여준다 (첫 화면 블로그 칸과 같은 모양, 새 글이 앞)."""
    page = ROOT / "place-rank" / "index.html"
    picks = [p for p in posts if p["category"] == "순위체크"]
    if not page.exists() or not picks:
        return
    cards = "\n".join(card(p, "../blog/") for p in picks)
    block = f"<!--RANKPOSTS-->\n    <div class=\"grid grid-2\">\n{cards}\n    </div>\n    <!--/RANKPOSTS-->"
    text = page.read_text(encoding="utf-8")
    new, n = re.subn(r"<!--RANKPOSTS-->.*?<!--/RANKPOSTS-->", lambda _m: block, text, flags=re.S)
    if n == 1:
        page.write_text(new, encoding="utf-8")


def main() -> None:
    site = load_site()
    posts = [parse(f) for f in sorted(POSTS.glob("*.txt"))]
    bad = [(p["file"], banned_in(p)) for p in posts if banned_in(p)]
    if bad:
        for f, words in bad:
            print(f"금지어: {f} → {', '.join(words)}")
        sys.exit("금지어가 있어 만들지 않았습니다. 위 글을 고친 뒤 다시 실행하세요.")
    slugs = [p["slug"] for p in posts]
    dup = {s for s in slugs if slugs.count(s) > 1}
    if dup:
        sys.exit(f"slug 가 겹칩니다: {', '.join(dup)}")
    posts.sort(key=lambda p: (p["date"], p["file"]), reverse=True)
    posts.sort(key=lambda p: p.get("pin") != "yes")          # 'pin: yes' 글은 목록 맨 위에 고정

    BLOG.mkdir(exist_ok=True)
    keep = {f"{p['slug']}.html" for p in posts} | {"index.html"}
    for old in BLOG.glob("*.html"):              # posts/ 에서 지운 글은 페이지도 지운다
        if old.name not in keep:
            old.unlink()
    for p in posts:
        (BLOG / f"{p['slug']}.html").write_text(post_page(p, site), encoding="utf-8")
    (BLOG / "index.html").write_text(blog_index(posts), encoding="utf-8")
    update_home(posts)
    update_rank_page(posts)
    sitemap(posts, site)
    robots(site)
    llms_txt(posts, site)
    feed(posts, site)
    print(f"글 {len(posts)}개를 만들었습니다.")


if __name__ == "__main__":
    main()
