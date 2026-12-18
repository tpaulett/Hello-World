# Homebuyer-Journey Innovations and Cross-Industry Analogs for a Builder-Owned Captive Mortgage Lender

Research date: 2026-12-18. US-focused, 2023-2026. Method: about 20 web searches and fetches. Two primary-source fetches failed because the hosts (zillowgroup.com, housingwire.com) are blocked by this session's network policy, so some items rely on search-result summaries. Those items are flagged. Pilot vs. scaled status is noted where known.

## 1. Payment-first / affordability-first home shopping and incentive optimization (buydown vs. closing-cost credit vs. price cut)

### Takeaway
Large consumer portals already let buyers shop by payment: Zillow BuyAbility (launched 2024) shows "in budget" and a monthly payment on every listing. However, I found no evidence that these tools price in builder-specific incentives such as buydowns. A captive lender is the only party that holds live rate-lock pricing, the builder's incentive budget, and the buyer's credit profile together. That positions it to offer a true "shop by your real payment, with your personal best incentive mix" experience. The math strongly favors permanent buydowns over price cuts for the builder (about 3.2% of price vs. about 10% for the same payment, per AEI). Regulators and the press are now scrutinizing the risk to buyers of being underwater, so any optimizer should be transparent and buyer-centric.

### Cited Findings
- Zillow BuyAbility (launched May 2024, real-time version Nov 2024) asks for state, income, down payment, credit score and monthly debts. It returns a target price based on the preferred monthly payment and a maximum price based on buying power. Each listing then shows whether it is within BuyAbility and the estimated monthly payment. Status: scaled across Zillow listings. — [Zillow: What is BuyAbility](https://www.zillow.com/learn/what-is-buyability/); [Zillow Group press release May 2024](https://zillow.mediaroom.com/2024-05-13-New-Zillow-Home-Loans-tool-addresses-home-buyers-biggest-concern-affordability); [Zillow press release Nov 2024, real-time tool](https://zillow.mediaroom.com/2024-11-19-Zillows-real-time-affordability-tool-helps-shoppers-quickly-find-homes-within-their-budget)
- BuyAbility estimates include zip-level taxes, HOA and PMI, and assume fixed rates and 20% down. — [Zillow: What is BuyAbility](https://www.zillow.com/learn/what-is-buyability/)
- Zillow's builder-incentive guide says buydowns, closing-cost help and design upgrades "can make a meaningful difference in your monthly payment," and new-construction listings show incentive sections. I found no source confirming that incentives are fed into the BuyAbility payment calculation. — [Zillow: Builder incentives](https://www.zillow.com/learn/builder-incentives/)
- AEI (Pinto) analysis: a permanent buydown of 100 bps costs the builder about 3.2% of the sale price, while a direct price cut would need to be about 10% to reach the same monthly payment. Price cuts also spill over to buyer expectations across the whole subdivision. — [Fast Company](https://fastcompany.com/91376402); also cited by [HousingWire](https://www.housingwire.com/articles/homebuilder-buydowns-housing-strategy/)
- Older John Burns-based rules of thumb (2023):
  - Each 0.25% permanent rate reduction costs about 1% of the loan amount.
  - A 2-1 buydown costs about 2% of price for a conventional loan with 20% down.
  - Builders paid up to $34,000 on entry-level FHA homes to reduce rates by 1.5%.
  — [Fortune, Jan 2023](https://fortune.com/2023/01/30/housing-market-slump-gives-homebuilders-no-choice-but-to-offer-aggressive-mortgage-rate-buydowns/); [Fortune, Jul 2023](https://fortune.com/2023/07/03/housing-market-edge-home-builders-incentives-mortgage-rate-buydowns/)
- An AEI-based estimate (late 2025) found that 64% of homes sold by the largest builders came with permanent rate buydowns, and that these often fall outside seller-concession limits. — via [Inman/WSJ, Nov 2025](https://www.inman.com/2025/11/13/homebuilders-rate-buydowns-are-leaving-buyers-underwater-wsj/) (search summary; secondary)
- WSJ-reported analysis found that about 27% of FHA loans from Lennar Mortgage and 18% from DHI Mortgage originated 2022-2024 are underwater. FHFA said it was reviewing builder pricing and mortgage fraud risk tied to buydowns. — [Inman, Nov 13 2025](https://www.inman.com/2025/11/13/homebuilders-rate-buydowns-are-leaving-buyers-underwater-wsj/)
- A CFA Institute post (2026) argues that buydowns distort price signals because they are structured to sidestep concession caps. — [CFA Institute Enterprising Investor](https://rpc.cfainstitute.org/blogs/enterprising-investor/2026/housing-market-paper-illusion)
- Incentive levels:
  - Lennar's all-in incentive rate was 12.9% (Q1 FY2026), down from 14.1% in the prior quarter and 14.5% in late 2025.
  - Pulte's incentives were 10.4% of sales price.
  - About 90% of DHI Mortgage buyers received a buydown (single-analysis claim).
  — [Zelman Associates, Aug 2026](https://www.zelmanassociates.com/resources/zelman-insights/2026-08/public-homebuilder-earnings-show-margin-resilience); DHI figure from [MarketSpectator, Oct 2026](https://www.marketspectator.com/2026/10/29/what-d-r-hortons-numbers-reveal-about-7-4-mortgages/) (secondary, unverified)
- Nearly 61-62% of builders offered some form of sales incentive in April and June 2025. The average price reduction in July 2025 was 5%. — [Zillow Research, June 2025 new home sales](https://www.zillow.com/research/june-2025-new-home-sales-35385); [Zillow Research, July 2025](https://www.zillow.com/research/july-2025-new-home-sales-35511)

### Inferences
- **Most innovative opening: a "personal incentive optimizer."** At the point of sale, the captive lender runs each buyer's actual profile through the full incentive menu: permanent buydown, temporary 2-1, closing-cost credit, price cut, or design credit. It then shows the trade-offs:
  - monthly payment, cash to close and 5- and 7-year total cost
  - break-even if the buyer refinances
  - LTV and underwater risk
  - builder cost
  The goal is to optimize for both buyer outcome and builder margin. The Zillow/AEI math suggests the builder usually prefers buydowns, so a transparent tool that also shows where a buydown is bad for the buyer would be a trust differentiator, given WSJ/FHFA scrutiny.
- Portals do not appear to integrate builder incentives into payment estimates. A builder site that shows a true "your payment on this lot with today's incentive" is a gap a captive can fill and syndicate (for example, via an API or feed to portals).

### Gaps
- No 2025-2026 John Burns figure for permanent buydown cost was found. The Burns figures above are from 2023.
- Capture-rate figures (70-85% at national builders; 78% for DHI Mortgage) appeared only on marketing and blog sites ([LeadGen Economy](https://www.leadgen-economy.com/blog/new-construction-mortgage-leads-builder-partnerships/), [Local Life Homes](https://www.locallifehomes.com/new-construction-guide-incentives-upgrades/)). They were not verified against 10-K filings and need confirmation from builder filings (another researcher may cover this).
- Whether any builder publicly offers an incentive-comparison calculator could not be confirmed.

## 2. Homebuilder digital sales tech: reservations, self-guided tours, virtual design, AI sales agents, CRM

### Takeaway
The large builders are investing heavily in AI and CRM, and a few public examples stand out:
- Lennar's $581.8M strategic tech portfolio, its Salesforce, Palantir and McKinsey AI partnerships, and Agentforce reportedly deployed across its markets.
- Taylor Morrison's online to-be-built reservation system with 3D tours and a chatbot.

AI is mostly used for after-hours lead response, lead scoring and assisting online sales counselors (OSCs), not for replacing them. Public evidence linking these sales tools to the mortgage engine is thin. That is the white space.

### Cited Findings
- Lennar FY2025 10-K:
  - Lennar invests in technology companies to "enhance the homebuying or home ownership experience, reduce SG&A."
  - The portfolio's book value was $581.8M at Nov 30, 2025, with $130.2M in mark-to-market gains in FY2025.
  - New technology enabled more digital closings (e-sign and, where legal, remote online notarization).
  - Lennar is automating portions of mortgage origination.
  — [Lennar FY2025 10-K](https://www.sec.gov/Archives/edgar/data/920760/000162828026003870/len-20251130.htm); [Lennar 2025 Annual Report](https://investors.lennar.com/~/media/Files/L/Lennar-IR-V3/documents/annual-reports/annual-report-2025.pdf)
- Lennar is partnering with Salesforce, Palantir and McKinsey on AI and data analytics, per its Q2 2025 earnings call. — [The Registry SoCal](https://theregistrysocal.com/lennar-invests-heavily-in-ai-and-data-analytics-platforms-with-salesforce-palantir-and-mckinsey/)
- A third-party tracker says Lennar uses AI chatbots for after-hours support and Salesforce Agentforce across 91 markets in 29 states. It cites an 18% improvement in lead conversion and a 17% reduction in standing inventory. Secondary source with no primary citation; treat as unverified. — [Larridin Lennar AI tracker](https://data.larridin.com/data/ai-tracker/company/lennar/); [Chief AI Officer](https://chiefaiofficer.com/lennar-ai-sales-optimization-smart-home-technology/)
- Taylor Morrison runs an online to-be-built reservation system, adapted for pre-sales environments. It is paired with 3D virtual tours and a chatbot. — [Builder: Q+A with Taylor Morrison on designing and buying a home online](https://www.builderonline.com/design/technology/q-a-with-taylor-morrison-on-designing-and-buying-a-home-online_o)
- Builder magazine coverage:
  - AI chatbots let sales teams answer questions 24/7.
  - A vendor assistant follows up after model-home visits and flags high-priority buyers.
  - CRM-integrated tools score leads by behavior such as return visits and time on page.
  - Implementation can be expensive for smaller builders.
  — [Builder: How AI is streamlining home building](https://www.builderonline.com/design/technology/how-ai-is-streamlining-home-building/); [Builder: 6 ways AI is improving new-home construction](https://www.builderonline.com/building/6-ways-ai-is-improving-new-home-construction-right-now_o/); [Builder: 5 ways AI is revolutionizing new home sales](https://www.builderonline.com/builder-100/marketing-sales/5-ways-ai-is-already-revolutionizing-the-new-home-sales-process/)
- Builder Magazine Q4 2025 includes the feature "5 Ways AI is Already Revolutionizing the New Home Sales Process" (contents not retrieved). — [Builder Q4 2025](https://www.builderonline.com/magazine/builder/2025/builder-magazine-q4-2025/)
- Vendor view (marketing): an "AI Sales Assistant as first translator" increasingly shapes the buyer's early journey. — [Homebuilder AI](https://www.homebuilderai.ai/insights/how-to-build-the-right-website-in-the-ai-era)

### Inferences
- Builder AI agents (website chat, after-hours SMS, model-home follow-up) are being deployed now. A captive lender that exposes its pricing, pre-qualification and incentive engine as tools, for example an MCP server or API, would let those builder agents answer "what would my payment be on lot 42 with the current incentive?" Today that answer requires a handoff to a loan officer.
- Online reservations and digital deposits are natural places to attach a soft-pull pre-qualification. This follows the Carvana and Tesla pattern below: financing becomes a step in checkout rather than a separate errand.

### Gaps
- Could not retrieve specifics on Zonda/Envision, Anewgo, BDX/NewHomeSource, NterNow or Rently self-guided tours, or Salesforce Homebuilder and Lasso. A vendor-specific search would be needed.
- No public data was found on conversion lift from builder online reservations.
- No public example was found of a builder whose AI sales agent is directly connected to its captive mortgage pricing engine. This appears to be an unoccupied position, but absence of evidence is not proof.

## 3. Design-studio integration: real-time impact of option selections on loan amount, payment, appraisal, DTI

### Takeaway
Builders commonly roll options into the loan, and a few builder and selections platforms show a running price and estimated payment. I found no public example that shows real-time impacts on DTI, LTV or qualification, or on appraisal risk (options that may not appraise), as selections are made. This is a strong white-space innovation for a captive lender.

### Cited Findings
- Design-studio upgrades can be added to the loan or paid up front. A rule of thumb: at a 5% rate, each $1,000 adds about $5/month. — [Homes.com Design Studio 101](https://www.homes.com/learn/design-studio-101-what-to-expect-and-how-to-save-money-when-customizing-your-new-build/) (builder FAQ pages such as [McArthur Homes](https://mcarthurhomes.com/for-homebuyers/design-studio/design-studio-faq/) describe the same practice; exact attribution of the $5 figure to one of these pages is uncertain)
- Some selections platforms show how choices change total price and projected monthly payment through a built-in mortgage calculator, and track allowances, overages and change orders. These are vendor claims. — [BuildTools selections software](https://www.buildtools.com/features/construction-selections-software); [Kairos Software](https://kairossoftware.ai/blog/custom-software-for-home-builders)

### Inferences
- **Proposed "live qualification meter" in the design studio.** Each option updates:
  - loan amount and payment (principal, interest, taxes, insurance, HOA)
  - DTI headroom against the buyer's approved maximum
  - an "appraisal confidence" flag, from comparables and AVM for structural vs. cosmetic options
  - whether the option is better financed (30-year cost) or paid in cash
  - incentive interplay (design credit vs. buydown)
  This prevents the common late-stage fallout where buyers over-option and no longer qualify or the appraisal comes in short.
- An AI design assistant could suggest substitutions ("this $8k upgrade adds $52/month; this alternative adds $19/month"). It could also tell the buyer that an option, such as a pool or premium lot, carries appraisal risk.

### Gaps
- No public data was found on how often design-studio over-optioning causes loan denials, re-disclosures or appraisal gaps. Internal captive data would be needed.
- No public information was found on Zonda Envision or Anewgo integrations with mortgage pricing.

## 4. Captive auto finance analogs (GM Financial, Toyota FS, Ford Credit, Tesla, Carvana)

### Takeaway
Auto captives show three lessons for builder lenders:
1. Penetration depends heavily on subvented (subsidized) rates. GM Financial fell from 39% to 33% of GM US retail sales in 2025 as incentive programs changed.
2. Embedding the credit application inside the purchase app, after the order, works (Tesla).
3. A sub-2-minute soft-pull pre-qualification with personalized terms across the full inventory (Carvana) sets the consumer expectation that "financing is part of shopping."

### Cited Findings
- GM Financial's penetration of GM US retail sales was 33% in 2025 vs. 39% in 2024, and 34% for the period ending Mar 31, 2026. GM says penetration "vary[ies] depending on incentive financing programs available and competing third-party financing products." — [GM FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1467858/000146785826000013/gm-20251231.htm); [GM Financial 10-K, Jan 2026](https://gmfinancial.gcs-web.com/static-files/181a57d9-f9cc-4c38-97e5-37c6a8958e0f)
- GM Financial's US dealer floorplan penetration was 48.5% at Dec 31, 2025. Prime loans were 80% of North American originations in 2025. — [GM FY2025 10-K](https://www.sec.gov/Archives/edgar/data/1467858/000146785826000013/gm-20251231.htm)
  - Analog: a builder captive can also finance the "dealer" side, through land and lot or construction financing relationships, not just retail.
- Tesla: after placing an order, the buyer starts the credit application in the Tesla app under Financing ("Tesla Loan"). The application is reviewed on submission and next steps appear in the Tesla Account. A third-party source says most decisions come within 48 hours and approvals last 60 days. Status: scaled. — [Tesla Support: Financing your vehicle](https://www.tesla.com/support/financing-your-vehicle); [Bankrate: Tesla financing](https://www.bankrate.com/loans/auto-loans/tesla-financing-options)
- Tesla used subvented promotional APRs in 2025 to move inventory:
  - 0% APR for 60 months or 0.99% for 72 months on Model 3 (orders on or after Mar 3, 2025, with a 15% down-payment minimum for 0.99%)
  - 1.99% APR on Model Y Long Range AWD
  — [Cars.com](https://www.cars.com/articles/tesla-offers-0-financing-on-model-3-505797); [Jalopnik](https://jalopnik.com/1804554/tesla-model3s-0-down-0-apr-financing-deal/); [Notebookcheck](https://www.notebookcheck.net/Tesla-offers-APR-financing-rate-deal-on-the-new-Model-Y.1012415.0.html)
- Carvana:
  - Soft-pull pre-qualification takes "less than two minutes" and does not affect credit, with personalized terms "across tens of thousands of cars."
  - Financing can be used only on Carvana vehicles.
  - Advertised "99% approval" carries conditions, and final approval still requires verification and underwriting.
  Status: scaled. — [Carvana press: How Carvana financing works](https://press.carvana.com/how-carvana-financing-works/); [Carvana financing page](https://www.carvana.com/financing)
- Criticism: Carvana APRs run higher for riskier borrowers, and some customers complain about financing disputes. — [secondary review, gplpress](https://gplpress.com/what-is-carvana/) (low-reliability source)

### Inferences
- **"Carvana-style terms on every home."** After one soft pull, every home, quick move-in (QMI) and floor plan on the builder site shows the buyer's personalized rate, payment and cash-to-close, including the current incentive. This is the clearest cross-industry transplant.
- **Tesla lesson: put the credit application inside the purchase flow.** Make it the default next step after the digital reservation or deposit, in the same app and account, with status tracking.
- **GM lesson: capture follows subvention.** The capture strategy should be explicit about which incentives are tied to the captive. It should also measure "earned" capture, the share of buyers who would choose the captive without the incentive differential, as a customer-experience KPI. RESPA Section 8 and affiliated-business disclosure rules constrain how incentives can be conditioned, so another researcher's compliance notes should be consulted.
- **Ford Credit and Toyota FS.** Their loyalty and lease-return programs are the analog for move-up and refinance recapture (see question 6).

### Gaps
- No Toyota Financial Services or Ford Credit 2025 penetration and digital figures were retrieved within the tool budget.
- No Tesla figure for share of buyers financed through Tesla was found.

## 5. Embedded finance and fintech analogs (Better, Rocket ecosystem, Opendoor, Roam, rent-to-own, shared appreciation, portable / 50-year mortgages)

### Takeaway
The most relevant precedents:
- Better's AI loan officer "Betsy," with company-reported scale: about 100k calls per month, 35.5% of inquiries automated end to end, 41% lower origination cost, and doubled lead-to-lock conversion.
- Rocket's 2025 vertical integration: Redfin (July 2025, $1.75B) plus Mr. Cooper (Oct 1, 2025, $14.2B), giving one company search, financing, title, closing and servicing for about 10 million homeowners.

A builder captive already has the "inventory" piece Rocket had to buy. Several alternative-path products have struggled: Roam shut its assumable marketplace, Divvy was sold, and rent-to-own struggled as rates rose. Federal "portable mortgage" and "50-year mortgage" ideas (Nov 2025) remain exploratory.

### Cited Findings
- Better.com:
  - Betsy launched Oct 2024 as the "first voice-based AI loan assistant" in US mortgage, built on Better's Tinman platform.
  - It moved to ElevenLabs agent tooling in June 2025 and handles eligibility, pricing and rate locks by phone.
  - The Feb 2026 case study reports about 100,000 calls per month, 35.5% of borrower inquiries automated end to end, a 41% drop in average origination cost, and doubled lead-to-lock conversion. Company and vendor-reported, not independently verified.
  — [BusinessWire Oct 2024](https://www.businesswire.com/news/home/20241017222780/en); [ElevenLabs blog](https://elevenlabs.io/blog/better); [BusinessWire Feb 2026](https://www.businesswire.com/news/home/20260225955474/en/)
- Better's One Day Mortgage (Jan 2023) takes eligible customers from application to Commitment Letter in 24 hours. — [BusinessWire Oct 2024](https://www.businesswire.com/news/home/20241017222780/en/Better.com-launches-Betsy-the-First-Voice-Based-AI-Loan-Assistant-for-the-U-S-Mortgage-Industry)
- HousingWire frames Better's AI as "empowering loan officers, not replacing them." — [HousingWire](https://www.housingwire.com/articles/better-mortgages-ai-revolution-how-better-is-empowering-loan-officers-not-replacing-them/)
- Rocket:
  - Rocket closed Redfin in July 2025 ($1.75B; about 50M monthly visitors and 2,200+ agents).
  - It closed Mr. Cooper on Oct 1, 2025 (about $14.2B all-stock). The combined company services nearly 10M homeowners, spanning "home search, financing, title, closing and servicing."
  - FHFA cleared the Mr. Cooper deal in Aug 2025 "subject to appropriate conditions."
  — [HousingWire](https://housingwire.com/articles/jay-bray-ceo-rocket-mortgage-closes-14-2b-mr-cooper-acquisition/); [RISMedia](https://www.rismedia.com/2025/10/01/rocket-completes-14-2b-acquisition-of-mr-cooper/); [Bloomberg](https://www.bloomberg.com/news/articles/2025-10-01/rocket-cos-takeover-of-mr-cooper-completed-at-14-2-billion); [Inman](https://www.inman.com/2025/10/01/rocket-companies-closes-mr-cooper-acquisition/)
- Roam:
  - Raised an $11.5M Series A (Apr 2025, Khosla).
  - Ran a marketplace for FHA and VA assumable loans.
  - Announced an Opendoor partnership in Nov 2025.
  - Later shut its public assumable marketplace; its site says it no longer provides discovery or assumption processing.
  Status: pilot or startup that exited. — [TechCrunch Apr 2025](https://techcrunch.com/2025/04/02/khoslas-keith-rabois-leads-11-5m-series-a-for-startup-roam-calls-it-the-future-of-the-housing-market/); [ResiClub](https://www.resiclubanalytics.com/p/workaround-for-low-mortgage-gets-harder-roam-exits-assumable-mortgages)
- Divvy Homes (rent-to-own) was sold in 2025. Sources conflict on the buyer: Brookfield or Maymont Homes ("fire sale"). Analysts say rent-to-own struggled as rising rates made buyback prices unattainable. Landis is described as partnering with lenders to move renters toward ownership. — [Findnstart (secondary)](https://findnstart.com/blogs/inside-the-167b-proptech-boom-where-startups-are-solving-the-housing-crisis); [Ownify research](https://ownify.com/research/ai-homeownership-affordability). Low-reliability sources; verify.
- Shared-appreciation second liens (Homium, Crib Equity, Rook) offer down-payment support in exchange for appreciation sharing. Trade-offs include lien complexity. — [Ownify research](https://ownify.com/research/ai-homeownership-affordability) (secondary)
- FHFA, Nov 2025:
  - Director Pulte said FHFA was "actively evaluating portable mortgages," and that Fannie and Freddie were evaluating assumable and portable mortgages "in a safe and sound manner."
  - The 50-year mortgage idea, floated by President Trump, drew criticism. LendingTree estimated about $1.1M in interest on a $500k 50-year loan at 6.1%.
  - Experts are skeptical about portability because loans are secured by the property.
  - FHA and VA loans are already assumable.
  — [Bloomberg Nov 12 2025](https://www.bloomberg.com/news/articles/2025-11-12/pulte-cites-portable-mortages-after-50-year-idea-draws-fire); [HousingWire](https://www.housingwire.com/articles/fhfa-assumable-portable-mortgages/); [The Real Deal](https://therealdeal.com/national/2025/11/13/exploration-of-50-year-and-portable-mortgages-draws-skeptics)
- Fannie Mae AI governance:
  - Guide Bulletin 2025-16 (Dec 3, 2025) reportedly requires an AI/ML governance framework for sellers and servicers.
  - Lender Letter LL-2026-04 on AI/ML use reportedly takes effect Aug 6, 2026.
  — reported in a [ConfidentialCore whitepaper](https://confidentialcore.ai/downloads/ai-governance-mortgage-lending-whitepaper.pdf) (vendor source; verify against Fannie Mae Selling Guide)

### Inferences
- **A builder captive can be "Rocket-in-a-box" without the M&A,** because it already owns the inventory, the sales channel and (often) title. The missing pieces are typically servicing retention and the post-close relationship (see question 6).
- **Betsy-style AI loan agent, specialized for new construction.** Rate-lock timing across 6-12 month build cycles, extended locks, incentive questions and construction milestones are high-volume, repetitive questions well suited to an AI agent with LOS and builder-schedule tool access.
- **Built-in assumability as a resale feature.** FHA and VA loans are assumable today. A captive could market "assumable-ready" FHA/VA loans with a builder-facilitated assumption service at resale, since Roam's exit leaves the facilitation market open. If FHFA portability ever materializes, a captive with servicing could offer "take your rate to your next home with us," a powerful move-up loop. Today this is speculative only.
- **Mortgage-readiness funnel for "not yet" leads.** A Landis/Divvy-style coaching or credit-building pathway, without the balance-sheet risk of rent-to-own, converts today's lost leads into future buyers in the same community.

### Gaps
- No independent verification of Better's performance claims.
- Opendoor's 2025-2026 status and offerings (cash offer and trade-in for move-up buyers) and Ribbon/Orchard status were not retrieved. Trade-in programs ("sell your current home to the builder") are a relevant analog to research further.
- No dedicated down-payment-assistance marketplace was confirmed in search results.
- The final status of the FHFA portable and 50-year proposals after Nov 2025 was not verified.

## 6. Lifetime relationship: servicing/retention, warranty + insurance bundling, maintenance apps, refinance recapture, move-up loops

### Takeaway
Rocket's 2025 Mr. Cooper deal shows the industry thesis that servicing scale (about 10M homeowners) drives recapture and lifetime value. A builder captive has a unique asset no retail lender has: the builder warranty relationship and exact home data (plans, systems, install dates). Captive auto lenders use loyalty and lease-return programs to drive repeat purchase. The builder analog is move-up programs within the same builder's communities.

### Cited Findings
- Rocket explicitly framed the Redfin and Mr. Cooper deals as covering "the entirety of homeownership," with Mr. Cooper servicing nearly 10M homeowners. — [RISMedia](https://www.rismedia.com/2025/10/01/rocket-completes-14-2b-acquisition-of-mr-cooper/); [Fidelity/Benzinga](https://fidelity.com/news/article/company-news/202503311155BENZINGAFULLNGTH44565671)
- Lennar says its tech investments target "home ownership experience," not just homebuying. — [Lennar FY2025 10-K](https://www.sec.gov/Archives/edgar/data/920760/000162828026003870/len-20251130.htm)
- J.D. Power also runs a separate 2025 Mortgage Servicer Satisfaction Study, which shows servicing is benchmarked separately. — [J.D. Power 2025 Servicer Study](https://jdpower.com/business/press-releases/2025-us-mortgage-servicer-satisfaction-study)

### Inferences
- **"Home passport" app.** A single post-close app combines the loan, warranty claims, the home's as-built specs and appliance and system data, maintenance reminders, insurance, and equity tracking. The builder's warranty touchpoints (60-day and 11-month walkthroughs) become natural moments for refinance alerts and home-equity offers, all opt-in.
- **Pre-wired refinance recapture for buydown buyers.** Many 2023-2026 builder buyers got bought-down rates. Some temporary buydowns step up, and many buyers took FHA loans at high LTV. A proactive "rate-drop watch" and step-up warnings protect the buyer and keep the refinance in-house. The underwater issue (Inman/WSJ) makes this sensitive, because a refinance may not be possible for high-LTV buyers. Transparency matters.
- **Move-up loop.** Tie equity tracking to "your next home with us" offers, including trade-in and bridge financing and FHA/VA assumability marketing at resale.

### Gaps
- No public data was found on builder-captive servicing retention or refinance recapture rates. Most builder captives sell servicing-released, which is a structural barrier worth confirming in filings.
- Warranty plus insurance bundling examples from specific builders (for example, builder-affiliated insurance agencies) were not retrieved within the budget.

## 7. Buyer sentiment data: digital expectations and AI comfort

### Takeaway
Borrowers are broadly comfortable with AI but want disclosure, and they reward a hybrid "advisory plus tech" model. In J.D. Power 2025:
- 54% are completely and 31% partially comfortable with lenders using AI.
- 71% say being told when AI is used is very important.
- Satisfaction jumped 33 points to 760 as lenders shifted to advisory service.

New construction demand is strong in intent: 82% of buyers consider new homes. However, 39% of those who prefer new construction end up buying resale, a leakage the captive could help reduce with payment-certainty tools.

### Cited Findings
- J.D. Power 2025 US Mortgage Origination Satisfaction Study (Nov 12, 2025):
  - Overall satisfaction was 760/1,000, up 33 points from 727.
  - Fielded Sept 2024 to Sept 2025 with n=10,067.
  - Six factors are measured: communication, digital channels, trust, loan offering, ease, and people.
  - 54% are completely comfortable with AI in origination, 31% partially, and 71% say it is very important to be informed when AI is used.
  - Lenders shifted toward advisory-style service.
  - Top ranked: Citi (802), Bank of America (792), Citizens (787), Huntington (780).
  — [J.D. Power press release](https://jdpower.com/business/press-releases/2025-us-mortgage-origination-satisfaction-study); [BusinessWire](https://www.businesswire.com/news/home/20251112610250/en/Mortgage-Customer-Satisfaction-Surges-as-Originators-Adopt-Advisory-Style-Approach-to-Lending-J.D.-Power-Finds); [Inman: high-touch loan advisors equipped with tech tools](https://www.inman.com/2025/11/12/homebuyers-like-high-touch-loan-advisors-equipped-with-tech-tools/)
- An American Banker piece notes banks top the ranking again, with improved digital channels but a decline in borrowers being kept informed. This may refer to a later edition; date unverified. — [American Banker](https://www.americanbanker.com/news/banks-top-jd-power-originator-ranking-as-digital-drives-satisfaction)
- Zillow Consumer Housing Trends Report 2025: 82% of prospective buyers consider new construction and 52% prefer it, but 39% of those who prefer it still buy existing homes. — [Zillow Research: Buyers, CHTR 2025](https://www.zillow.com/research/buyers-housing-trends-report-2025-35688); [Zillow New Construction CHTR](https://www.zillow.com/resources/new-construction/consumer-housing-trends-report-2024)
- Cotality:
  - 55% of homebuyers use generative AI tools at least monthly.
  - 49% would feel less secure if AI were used to update mortgage and insurance rates more frequently.
  Survey covers the US and UK. — [Cotality: Trust but verify AI](https://www.cotality.com/insights/analysis/trust-but-verify-ai)
- NerdWallet 2026 Home Buyer Report: 48% of those planning to buy within 12 months say they will use AI tools in the process, mainly to estimate housing costs. — [NerdWallet 2026 Home Buyer Report](https://www.nerdwallet.com/mortgages/studies/home-buyer-report%C2%A0)
- Fannie Mae NHS (Apr 2025): only 23% say it is a good time to buy and 77% disagree. — [NMP](https://nationalmortgageprofessional.com/news/less-quarter-consumers-think-its-good-time-buy-house-report)
- Fannie Mae's lender survey on AI flags lender concerns about data security, misinformation and bias. — [Fannie Mae: AI and Mortgage Lending](https://www.fanniemae.com/media/49231/display)

### Inferences
- About half of buyers already use AI tools, mainly to estimate costs. That makes it likely that buyers will arrive with their own AI agents (ChatGPT, Gemini, Claude) researching payments and incentives. A captive that publishes machine-readable pricing, incentive and payment endpoints (for example, via MCP or structured data) gets cited accurately by those agents, rather than having them guess from portal data that lacks incentives.
- The "71% want to be informed" finding argues for visible AI labeling, a "talk to a human now" handoff, and an advisory model where loan officers are equipped by AI, not replaced by it. This matches J.D. Power's satisfaction winners.
- The 39% leakage from new-construction preference to resale is a quantifiable opportunity. Payment certainty (incentive-aware pricing and early lock options for to-be-built homes) directly targets that reason for defection.

### Gaps
- Could not find Fannie Mae National Housing Survey data specifically on consumer comfort with AI in mortgages.
- Could not fetch the Zillow New Construction Forum 2025 takeaways (host blocked). The page is [zillowgroup.com/news/new-construction-forum-2025-takeaways](https://www.zillowgroup.com/news/new-construction-forum-2025-takeaways) and should be checked for new-construction digital stats.
- No J.D. Power 2026 origination study details were confirmed.
- No new-construction-specific mortgage satisfaction data was found.
