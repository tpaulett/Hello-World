"""Builds index.html for the captive lender report page from the report and deep-dive markdown."""
import html
import pathlib
import re

import markdown

ROOT = pathlib.Path(__file__).parent
REPORT = ROOT.parent / "reports" / "Captive builder lender origination reimagined.md"
EXT = ["tables", "fenced_code", "attr_list", "md_in_html"]


def md(text):
    out = markdown.markdown(text, extensions=EXT)
    out = re.sub(r"<table>", '<div class="scroll"><table class="stack">', out)
    out = out.replace("</table>", "</table></div>")
    out = re.sub(r'<a href="http', '<a target="_blank" rel="noopener" href="http', out)
    return out


report = REPORT.read_text().splitlines()

# Top-25 table rows from the report
rows = []
for line in report:
    m = re.match(r"^\| (\d+) \| (.+) \| (.+) \| (.+) \|$", line)
    if m and len(rows) < 25:
        n, sug, why, mat = m.groups()
        t = re.match(r"\*\*(.+?)\*\*\s*(.*)", sug)
        title, rest = t.group(1).rstrip("."), t.group(2)
        rows.append((int(n), title, rest, why, mat))
assert len(rows) == 25, len(rows)


def inline(s):
    return markdown.markdown(s, extensions=EXT)[3:-4]


def tag(m):
    k = "fr" if m.startswith("Frontier") else "em" if m.startswith("Emerging") else "bn"
    return f'<span class="tag {k}">{html.escape(m)}</span>'


table = "".join(
    f'<tr><td class="n">{n}</td>'
    f'<td><a class="t" href="#s{n}">{inline(title)}</a><span class="d">{inline(rest)}</span></td>'
    f"<td>{inline(why)}</td><td>{tag(mat)}</td>"
    f'<td><a class="go" href="#s{n}">Deep dive</a></td></tr>'
    for n, title, rest, why, mat in rows
)

# Deep dives, each wrapped with a link back to the table
deep_src = (ROOT / "src" / "deep1.md").read_text() + "\n\n" + (ROOT / "src" / "deep2.md").read_text()
parts = re.split(r"(?m)^(?=## \d+\. )", deep_src)
def dd(p):
    h = md(p)
    i = h.index("</p>") + 4  # end of the meta line
    return (f'<article class="dd"><div class="hd">{h[:i]}<p class="back"><a href="#top25">Back to the 25</a></p></div>'
            f'<div class="bd">{h[i:]}</div></article>')


deep = "".join(dd(p) for p in parts if p.strip())

# Full report body (everything after the top-25 table)
start = next(i for i, l in enumerate(report) if l.startswith("## Capture is bought"))
body = "\n".join(report[start:])
ids = {
    "## Capture is bought": "market",
    "## The eight-stage journey": "journey",
    "## One governed tool layer": "architecture",
    "### The tool catalog": "tools",
    "## Borrower agents get in": "agents",
    "## Compliance designed in": "compliance",
    "## Concentration risk": "risk",
    "## Cancellations and incentives": "business",
    "## A 36-month roadmap": "roadmap",
    "## What the evidence": "evidence",
    "## Conclusion": "conclusion",
}
lines = body.splitlines()
for i, l in enumerate(lines):
    for k, v in ids.items():
        if l.startswith(k):
            lines[i] = l + " {#" + v + "}"
body = "\n".join(lines)

ARCH = """<div class="arch" role="img" aria-label="Architecture: front ends connect through a lender-owned orchestrator and MCP gateway to systems of record">
<div class="col"><h4>Front ends</h4><ul>
<li>Builder website chat</li><li>Voice and SMS agent</li><li>Sales-center tablet</li><li>Design-studio kiosk</li><li>Builder sales AI</li><li>Loan officer copilot</li>
<li class="ext">Borrower agents: MCP server and MCP App</li><li class="ext">Borrower agents: A2A Agent Card</li></ul></div>
<div class="arrow" aria-hidden="true"></div>
<div class="col mid"><h4>Orchestration and policy</h4><ul>
<li>Lender orchestrator, model-agnostic with swappable LLMs</li>
<li>TRID application-state detector</li><li>AfBA disclosure injector</li><li>SAFE Act guard: offers need a licensed loan officer</li>
<li>UDAAP output validator</li><li>PII redaction and AI labeling</li>
<li class="gw">MCP gateway: allow-list, pinned and signed manifests, OAuth scopes, mandates, audit log, rate limits</li></ul></div>
<div class="arrow" aria-hidden="true"></div>
<div class="col"><h4>Systems of record</h4><ul>
<li>LOS: Encompass, Blend, nCino or Empower</li><li>Pricing engine</li><li>Verification: DU validation, LPA AIM, aggregators</li>
<li>Builder: CRM, incentive budget, lots, design studio, schedule events</li><li>Title, escrow and insurance agency</li>
<li>eClose, eVault, MERS and payments</li><li>Guidelines and policies with citations</li><li>Human workbench: loan officer, processor, underwriter</li></ul></div>
</div>"""
body = re.sub(r"```\n.*?```", "@@ARCH@@", body, flags=re.S)
report_html = md(body).replace("<p>@@ARCH@@</p>", ARCH)

STAGES = ["Discovery", "Model home", "Contract", "Design studio", "Construction", "Pre-closing", "Closing", "Lifetime"]
strip_head = "".join(f'<div class="st"><b>{i+1}</b>{s}</div>' for i, s in enumerate(STAGES))
hero_graphic = f"""<figure class="strip" aria-label="Qualification checks and agent access across the eight stages, today versus reimagined">
<div class="scroll"><div class="grid">
<div class="lab"></div>{strip_head}
<div class="lab">Today</div>
<div class="lane" style="grid-column:2/10">
<span class="dot" style="left:calc(100%*2.5/8)">checked</span>
<span class="gap" style="left:calc(100%*3/8);width:calc(100%*2/8)">4–6 months unseen</span>
<span class="dot" style="left:calc(100%*5.5/8)">re-checked</span>
<span class="x" style="left:calc(100%*5.5/8)">20–23% cancel</span></div>
<div class="lab">Reimagined</div>
<div class="lane" style="grid-column:2/10"><span class="bar q" style="left:calc(100%*2/8);width:calc(100%*5/8)">qualification watched continuously</span></div>
<div class="lab">Agents can call it</div>
<div class="lane" style="grid-column:2/10"><span class="bar a" style="left:0;width:100%">buyer, builder and realtor AI on one governed tool layer</span></div>
</div></div>
<figcaption>Today a buyer's approval is checked at contract and again at closing. The reimagined lender watches it through the build and is callable by any AI from first search to lifetime.</figcaption>
</figure>"""

STATS = [
    ("81–96%", "of builders' financed closings go to the captive", "builder filings, 2025–26"),
    ("10–14%", "of revenue spent on incentives, mostly rate buydowns", "Lennar, Pulte, 2026"),
    ("20–23%", "D.R. Horton cancellations, mostly qualification", "D.R. Horton calls, FY2026"),
    ("59%", "of recent home and mortgage shoppers used AI", "Bankrate, Dec 2026"),
]
stats = "".join(f'<div class="stat"><b>{a}</b><span>{b}</span><small>{c}</small></div>' for a, b, c in STATS)

NAV = [("top25", "The 25"), ("deep-dives", "Deep dives"), ("market", "Market"), ("journey", "Journey"),
       ("architecture", "Architecture"), ("tools", "Tool catalog"), ("agents", "Borrower agents"),
       ("compliance", "Compliance"), ("risk", "Vendor risk"), ("business", "Business case"),
       ("roadmap", "Roadmap"), ("evidence", "Evidence")]
nav = "".join(f'<a href="#{a}">{b}</a>' for a, b in NAV)

tpl = (ROOT / "src" / "template.html").read_text()
out = (tpl.replace("@@GRAPHIC@@", hero_graphic).replace("@@STATS@@", stats).replace("@@NAV@@", nav)
       .replace("@@TABLE@@", table).replace("@@DEEP@@", deep).replace("@@REPORT@@", report_html))
(ROOT / "index.html").write_text(out)
print("wrote", len(out), "bytes")
