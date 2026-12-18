## 10. Verify once through consent links; agents never hold credentials {#s10}

<p class="meta"><b>Buildable now</b> · Stages 2–3, 5 · Builds on: GSE verification services, aggregators</p>

**The idea.** Replace document collection with one consented data connection. The buyer (or their agent) calls `request_verification_link`; the human completes an aggregator consent once; the lender pulls GSE-accepted asset, income and employment reports directly. The agent never sees a bank login or a PDF, only a status such as "assets verified, sufficient for 10% down."

**How it works.**

1. At reservation or contract, the buyer receives a consent link on the lender's domain.
2. They connect bank and payroll accounts through an aggregator (Plaid, Finicity, Truv, Argyle or The Work Number, depending on the data).
3. The lender submits the reports to Fannie Mae's DU validation service and Freddie Mac's LPA asset-and-income tool (AIM), which validate from third-party data and give rep-and-warrant relief on validated items.
4. The same connection supports refreshes during construction (#4).
5. The agent receives only a summary status.

**Why a captive wins here.** Fannie's DU validation accepts a single 12-month asset report to validate income, employment and assets. Since September 2024, LPA also weighs positive rent history and cash flow from asset reports, which helps thin-file first-time buyers — 63% of D.R. Horton's buyers. Long builds mean data expires before closing, so a reusable consent matters more for a captive than for a 30-day retail purchase.

**What to build.** Aggregator integrations, a consent and refresh manager, and AUS submission logic; this is mostly configuration of existing products.

**Guardrails.**

- Consent must be clear, specific and revocable; GLBA Safeguards apply to stored data.
- Follow FDX's principle of governed, consent-based APIs rather than screen-scraping.
- Do not depend on the CFPB Section 1033 rule, which is enjoined and under reconsideration.

**Measure.** Share of files validated by DU/LPA, documents requested per file, days from contract to conditional approval, and repurchase-relief coverage.

**Evidence check.** In production at the GSEs. Freddie added employment relief in October 2024 and Plaid as a provider.

## 11. One new-construction AI loan agent across chat, voice and SMS {#s11}

<p class="meta"><b>Buildable now</b> · All stages · Builds on: #19, tool catalog</p>

**The idea.** One borrower-facing agent, available on the website, by phone and by text, specialized in what new-construction buyers actually ask: lock timing, incentives, construction milestones, conditions and closing logistics. It runs on the same tool layer as everything else and hands off to a human in one tap, with the full context.

**How it works.**

1. The agent answers from tools (status, conditions, milestones, pricing) and from a retrieval index of guidelines and lender policies with cited sources; it never improvises a rate.
2. It handles routine tasks: document upload, appointment booking, payment explanations, "what happens next."
3. It detects when a question needs a licensed loan officer (offers, terms, exceptions) and escalates with the transcript and loan state.
4. Voice uses an approved AI voice with disclosure and consent; SMS follows TCPA consent rules.

**Why a captive wins here.** Long build windows generate heavy status traffic. Better's voice agent Betsy, an MCP-based multi-agent system on its Tinman platform, handles about 100,000 calls a month and automates 35.5% of inquiries end to end, with 41% lower origination cost (company-reported). Rocket says clients who use AI chat and a banker convert at 4x (company-reported). The lesson is hybrid: AI for availability and speed, humans for judgment.

**What to build.** The orchestrator, channel connectors (web, telephony, SMS), the retrieval index, the escalation workbench for loan officers, and an evaluation suite.

**Guardrails.**

- Disclose AI use upfront (71% of borrowers say being told is very important, per J.D. Power 2025).
- The CFPB's chatbot report warns against "doom loops"; a human must be reachable.
- Under the FCC's 2024 ruling, AI voices are "artificial voice" calls that need prior consent; counsel should confirm current status.
- Recording consent per state law.

**Measure.** Inquiries automated end to end (illustrative target: 30%+), time to a human on request (target: under 1 minute), answer accuracy against systems of record, and satisfaction.

**Evidence check.** Production examples exist at Better, UWM and Rocket; all results are company-reported.

## 12. Personalized payment on every home after one soft pull {#s12}

<p class="meta"><b>Buildable now</b> · Stage 1 · Builds on: #3, #21</p>

**The idea.** Do what Carvana does for cars: after one soft credit pull, show the buyer their own rate, payment and cash to close, including the live incentive, on every plan, lot and quick move-in home on the site.

**How it works.**

1. The buyer enters a few details and consents to a soft pull (`start_prequal`), without providing all six TRID application items.
2. The pricing engine computes buyer-specific pricing for every eligible home and incentive.
3. Search results and plan pages re-sort and re-label by "your payment."
4. Filters let the buyer shop by monthly budget instead of price.

**Why a captive wins here.** Carvana's soft-pull pre-qualification takes about two minutes and personalizes terms across tens of thousands of cars. Builder sites today show list prices and generic "as low as" rates. Zillow found 82% of buyers consider new construction and 52% prefer it, yet 39% of those who prefer it still buy an existing home. Payment certainty early is one way to keep them.

**What to build.** Soft-pull integration, batch pricing across inventory, front-end personalization, and caching rules that respect rate changes.

**Guardrails.** FCRA permissible purpose for the soft pull; Reg Z advertising rules for any payment shown; clear labeling that pre-qualification is not approval; same pricing logic for every buyer profile.

**Measure.** Soft-pull completion rate, site-to-appointment conversion, and share of buyers who buy at or under their shown budget.

**Evidence check.** Proven pattern in auto retail; no builder example found.

## 13. TRID application-state detector {#s13}

<p class="meta"><b>Buildable now</b> · Stages 1–3 · Builds on: #19, tool catalog</p>

**The idea.** Know exactly when an "application" exists, across every channel including free-text chat, voice and outside agents, so no regulatory clock starts unnoticed.

**How it works.**

1. Under Reg Z, an application exists once the creditor has six items: name, income, Social Security number, property address, estimated property value and loan amount. The Loan Estimate is then due within three business days.
2. Tools are partitioned: public and linked tools (T0/T1) accept income ranges and community or plan identifiers, but never SSN, a specific address and a loan amount together.
3. Only `submit_application`, gated by the application mandate (#2) or an equivalent human action, assembles all six.
4. A policy-layer detector watches all channels. When the sixth item arrives by any route, it timestamps the application, starts the Loan Estimate and Reg B timers, and routes the file to a loan officer licensed in the property's state.
5. Every Loan Estimate for a to-be-built home carries the statement that preserves the right to re-disclose up to 60 days before closing (12 CFR 1026.19(e)(3)(iv)(F)).

**Why a captive wins here.** Builder timelines routinely exceed 60 days, so the construction statement matters on nearly every file. And as chat, voice and agents collect data conversationally, it becomes easy to cross the six-item line without noticing.

**What to build.** Entity extraction across channels, the detector rules, timers and alerts in the LOS, and a Loan Estimate template check.

**Guardrails.** Reg B's definition of application is broader (any request under the creditor's procedures), so adverse-action obligations can arise earlier. Two open questions need counsel: how "property address" applies to an unbuilt lot, and whether delivering a Loan Estimate to an agent counts as delivery to the consumer. Until there is guidance, deliver to the human.

**Measure.** Loan Estimates issued on time (target: 100%), applications detected outside the formal submit tool, and fee collection before intent to proceed (target: none except credit report).

**Evidence check.** The law is settled; applying it to AI channels is new and has no regulator guidance.

## 14. Completion verification without a re-inspection trip {#s14}

<p class="meta"><b>Buildable now (confirm eligibility per loan type)</b> · Stage 6 · Builds on: #6</p>

**The idea.** Replace the appraiser's return trip to confirm a new home is finished with geotagged, timestamped photos from the builder's superintendent plus a signed builder/borrower attestation. Push plan and specification data to the appraiser in the new UAD 3.6 format.

**How it works.**

1. At final inspection, the superintendent's app captures required photos with location and time data.
2. The builder and buyer sign a completion attestation (Fannie Mae) or Form 400 (Freddie Mac).
3. Where an appraiser must confirm completion, Fannie allows virtual inspections, digital photos or site videos.
4. Separately, at appraisal order, the lender pushes the plan set, option schedule, lot premium and same-community closed sales, and checks the returned report against the builder's specification sheet.

**Why a captive wins here.** Appraisal waivers rarely help a builder's own sales: Fannie's value acceptance on a recently built home requires a prior "as is" appraisal and excludes proposed construction and construction-to-permanent loans. Completion is therefore the most automatable valuation step. UAD 3.6 became mandatory for appraisals submitted on or after November 2, 2026, and it replaces the old 1004D with a separate Completion Report.

**What to build.** Photo capture in the superintendent app, an attestation e-signature flow, and a data feed to the appraisal management company.

**Guardrails.** One Fannie summary reads as requiring a site visit, so confirm eligibility per program (conventional, FHA, VA); protect appraiser independence when sharing builder data.

**Measure.** Re-inspection trips avoided, days from completion to clear-to-close, and appraisal revisions.

**Evidence check.** GSE policies are documented; FHA and VA rules for new construction were not researched.

## 15. Closed-loop digital closing with instant funding {#s15}

<p class="meta"><b>Buildable now / Emerging</b> · Stage 7 · Builds on: #17, affiliated title</p>

**The idea.** Make an eNote with a hybrid or remote online notarization (RON) closing the default, run through the captive's affiliated title company, with eVault and electronic recording. Move earnest money and cash to close by instant payment request from the bank account already verified for underwriting, so wire instructions never travel by email.

**How it works.**

1. Closing is scheduled from the certificate-of-occupancy event (#6).
2. The buyer signs disclosures and the eNote electronically; notarization is hybrid or RON where state law allows (43 states have RON laws).
3. The eNote is registered with MERS and held in an eVault; the deed records electronically where the county accepts it.
4. Cash to close is pulled by a request-for-pay over RTP or FedNow from the verified account.
5. Funding and recording happen the same day where possible.

**Why a captive wins here.** It controls every party except the buyer: builder (seller), lender, title and escrow. Yet eNotes were only 14.26% of MERS registrations in October 2026, and a 2025 Fannie survey found only 22% of lenders use them. Ginnie Mae's digital program exceeds $100B and allows eNotes in mixed pools. Lagging lenders reportedly bear about $300 per loan in extra cost.

**What to build.** eClosing platform, eVault, MERS eRegistry integration, eRecording, and a payments integration with a bank that supports RTP/FedNow request-for-pay.

**Guardrails.** Instant payments cannot be recalled, so the closed loop and verified source account are the fraud controls. The borrower personally e-signs; no agent signs. ESIGN consumer consent comes first.

**Measure.** eNote share (illustrative target: over 90% where legal), same-day funding rate, wire-fraud incidents (target: zero), and closing satisfaction.

**Evidence check.** eClosing is in production. Real-time earnest-money products were announced in 2026 and are emerging.

## 16. Compliance-by-design incentive engine {#s16}

<p class="meta"><b>Buildable now</b> · Stages 1–3 · Builds on: #3, #7</p>

**The idea.** Turn the riskiest part of the captive model, incentives tied to the affiliated lender, into a trust signal. Show what the incentive is worth with an outside lender, issue machine-readable affiliated-business disclosures, prove the builder funds the incentive, and continuously test that the "discount" is real.

**How it works.**

1. `get_incentive_programs` returns each program with its value if the buyer uses another lender.
2. AfBA disclosures are generated at every referral, by human or AI, and logged.
3. Accounting evidence shows each incentive is funded by the builder, not by the lender or through higher costs elsewhere.
4. Price-parity tests compare captive pricing and fees with market benchmarks, so the package is a true, optional discount (12 CFR 1024.2).
5. Chat scripts are locked to "you are free to choose your lender."

**Why a captive wins here.** A March 2026 alert reports federal and state officials examining whether builder buydowns hide higher home prices, and private RESPA Section 8 suits carry triple damages. HUD previously settled with 16 builders over captive title reinsurance. J.D. Power shows trust scores falling. Transparency costs little and answers all of these.

**What to build.** Incentive metadata service, disclosure generator, accounting attestations, and a parity-testing job.

**Guardrails.** Use of the affiliate cannot be required; returns to the builder limited to ownership returns; no referral fees.

**Measure.** Earned capture (buyers choosing the captive when its incentive is no better than an outside lender's), disclosure delivery rate, and complaints.

**Evidence check.** Law is settled on the safe harbor; whether an incentive by itself is a "referral" has been unsettled since HUD and the CFPB diverged.

## 17. Identity once, documents never {#s17}

<p class="meta"><b>Emerging</b> · Stages 2, 7 · Builds on: #10, #15</p>

**The idea.** Verify identity strongly once, at reservation, with liveness detection and (where accepted) a mobile driver's license, and reuse that verification at the RON closing. Pull data straight from the source instead of reviewing documents that can be forged.

**How it works.** Identity is proofed at reservation; the verified identity is bound to the buyer's login, passkey and mandates; the closing session re-authenticates against it. Income and assets come from direct-source data (#10), not uploaded statements; any uploaded document is treated as untrusted and forensically checked.

**Why a captive wins here.** The MBA's 2026 risk conference warned of AI-generated documents, synthetic identities and deepfaked video ID; Fannie set up an AI fraud unit with Palantir in May 2025. New homes have no prior deed chain to defraud, but occupancy fraud (investors posing as owner-occupants) is a builder-specific risk.

**What to build.** Identity-verification vendor integration, mDL acceptance, document forensics, and identity binding across sessions.

**Guardrails.** In September 2026, FinCEN and the bank regulators said mDLs are acceptable for customer identification; the research found no GSE policy on them. Biometric data falls under state laws.

**Measure.** Fraud losses, identity re-verification steps per file, and document uploads per file.

**Evidence check.** Components are in production; mDL acceptance in mortgage is emerging.

## 18. The licensed loan officer as "pilot in command" {#s18}

<p class="meta"><b>Buildable now</b> · Stages 2–7</p>

**The idea.** AI drafts scenarios, conditions, Loan Estimate preparation and buyer communications. A loan officer licensed in the property's state owns every offer, lock, exception and application attestation, and their NMLS ID goes on the file.

**How it works.** The copilot prepares; the loan officer reviews and confirms through a workbench that shows exactly what the AI proposed and on what data. Tools that offer or negotiate terms (`select_incentive_structure`, `request_rate_lock`, `submit_application`) require loan officer confirmation. Routing assigns officers by state license.

**Why a captive wins here.** Multi-state builders need correct licensing in every state. The SAFE Act defines a loan originator as someone who takes an application and offers or negotiates terms. An MBA white paper (June 2026, by Orrick) says software needs no license but a licensed human must own each loan; a contrary view holds there is "no exemption for a tech bot." No regulator has spoken.

**What to build.** Loan officer workbench, confirmation gates in the gateway, state-license routing, and audit trail.

**Guardrails.** "You qualify" statements come only as loan officer-issued, pricing-engine-backed outputs; compensation rules (12 CFR 1026.36) still apply.

**Measure.** Loans per loan officer, time to confirmation, and exceptions overturned in QC.

**Evidence check.** Legally the conservative reading; the safest posture until guidance exists.

## 19. Model-agnostic, governed MCP gateway and AI registry {#s19}

<p class="meta"><b>Buildable now</b> · Platform · Builds on: LOS vendor MCP connectors</p>

**The idea.** Put every AI tool call through one gateway the lender owns, with allow-listed, pinned and signed tool manifests, per-borrower tokens, full audit logs and swappable model providers, and keep a registry of every agent, tool, model and version that can answer a GSE request.

**How it works.**

1. The gateway sits between all front ends (chat, voice, builder AI, loan officer copilot, outside agents) and systems of record (LOS, pricing engine, verification, builder systems).
2. Vendor MCP connectors are used where they exist: ICE (Encompass, controlled release December 17, 2026), Blend Autopilot (beta), nCino Mortgage MCP, Dark Matter Empower, Lender Price. Others (Optimal Blue, Polly, GSEs) are wrapped as lender-owned tools.
3. Every third-party tool manifest is pinned and diffed; changes need review. The lender signs its own manifests.
4. All inbound documents and agent messages are treated as untrusted input; responses are structured data.
5. An orchestrator abstraction supports at least two qualified model providers, each gated by a regression suite (accuracy, refusals, prompt-injection resistance, fair-lending outcomes).

**Why a captive wins here.** Fannie and Freddie AI governance is contractual and enforceable through repurchase: Freddie Bulletin 2025-16 from March 3, 2026, and Fannie LL-2026-04 from August 6, 2026, covering vendor AI and disclosure on request. Model-vendor concentration is a real risk: in March 2026, FHFA, Fannie Mae and Freddie Mac said they would stop using Anthropic products after a Pentagon supply-chain designation. Security research ranks tool poisoning and "rug pulls" as top MCP risks.

**What to build.** Gateway, policy layer, registry, evaluation harness, and log store.

**Guardrails.** Least agency: each client gets the minimum tools; human approval for high-impact financial actions.

**Measure.** Registry completeness, red-team findings closed, model swap time, and audit retrieval time.

**Evidence check.** Vendor MCP launches are documented (some via search extracts); governance requirements are from GSE documents and law-firm summaries.

## 20. Deterministic "negotiation" and fair-lending monitoring by channel {#s20}

<p class="meta"><b>Buildable now</b> · All stages · Builds on: #2, #3</p>

**The idea.** Agents, human or AI, choose only among published, rule-based options that are identical in every channel: web, phone, sales center and outside agents. Outcomes are tested by channel.

**How it works.** Incentive programs, buydown structures and lock periods are published as a menu. Exceptions go to a loan officer under one exception policy. Analytics compare approval rates, pricing and incentives by channel and by demographic proxy.

**Why a captive wins here.** AI use runs from 76% of Gen Z to 35% of boomers. If persistent buyer agents could win discretionary concessions, better terms would flow to younger, wealthier, more tech-fluent borrowers. An April 2026 rule removed disparate impact under Reg B (effective July 21, 2026; challenged), but Fair Housing Act disparate impact and state law (New York) remain.

**What to build.** Menu service, exception workflow, and fair-lending analytics.

**Guardrails.** Document the menu rules; test for less-discriminatory alternatives; keep monitoring even where federal rules relaxed.

**Measure.** Outcome gaps by channel (target: none statistically significant) and exception rates by channel.

**Evidence check.** Risk logic is inference from documented usage data and law.

## 21. Agent-readable builder web and incentive-aware data feeds {#s21}

<p class="meta"><b>Buildable now</b> · Stage 1</p>

**The idea.** Publish plans, lots and incentive-aware payments in machine-readable form, via llms.txt, NLWeb-style endpoints (each also an MCP server) and structured feeds for portals, so AI assistants cite the builder's accurate numbers instead of portal data that leaves out incentives.

**How it works.** An llms.txt file points assistants to authoritative pages and the MCP server; structured data on every plan page; a feed of incentive-aware "from" payments, timestamped and with assumptions.

**Why a captive wins here.** 22% of shoppers learn about lenders through AI. Buyers who see "$450K" on a portal may never learn their payment would be lower with the builder's buydown.

**What to build.** Feed generator, structured markup, llms.txt, and an NLWeb endpoint.

**Guardrails.** Reg Z trigger terms in advertised payments require full disclosures; keep feeds current.

**Measure.** AI-referred traffic and accuracy of AI-cited numbers in spot checks.

**Evidence check.** Low-cost and buildable.

## 22. Lifetime "home passport" with rate-drop and step-up watch {#s22}

<p class="meta"><b>Emerging</b> · Stage 8</p>

**The idea.** One app with the loan, warranty claims, as-built plans, system install dates, insurance and equity. The 60-day and 11-month warranty walkthroughs become opt-in moments for rate-drop alerts, warnings before a temporary buydown steps up, move-up offers and assumability support at resale.

**How it works.** The app combines builder warranty and as-built data with loan and servicing data; alerts are triggered by market rates, buydown step-up dates and equity; assumable FHA and VA loans are marketed as a resale feature.

**Why a captive wins here.** Rocket bought Redfin and Mr. Cooper to own the full homeownership loop for about 10 million homeowners. A builder has something Rocket lacks: the warranty relationship and exact as-built data. Roam's exit from assumption facilitation leaves that service open. FHFA said in November 2025 it was evaluating portable mortgages; that remains speculative.

**What to build.** App, data integration, and a servicing decision: most captives sell servicing-released, so this needs retained servicing or a subservicing deal with recapture rights.

**Guardrails.** Marketing consent (TCPA, GLBA affiliate sharing); refinance offers must be in the borrower's interest.

**Measure.** App adoption, refinance and move-up recapture, and warranty satisfaction.

**Evidence check.** Concept; captive retention rates were not found.

## 23. Unified consent and preference center {#s23}

<p class="meta"><b>Buildable now</b> · All stages</p>

**The idea.** One ledger across builder, lender, title and insurance for every consent: GLBA and FCRA affiliate sharing, TCPA (including AI voice), call recording, AI disclosure, agent delegations and mandates, and revocation, visible and controllable by the buyer.

**How it works.** Every system checks the ledger before contacting the buyer or sharing data; one click revokes an agent's access or a channel's consent everywhere.

**Why a captive wins here.** The captive model is a bundle of affiliates that must share data lawfully. The TCPA "revoke-all" rule is delayed to January 31, 2027 (and may be revised), and California's automated-decision rules start January 1, 2027.

**What to build.** Consent service, API for all systems, and buyer-facing UI.

**Guardrails.** Honor revocation within required timeframes; keep evidence of consent.

**Measure.** Consent coverage, revocation latency, and complaints.

**Evidence check.** Buildable; dates from law-firm summaries.

## 24. Insurance and title as parallel tracks from day one {#s24}

<p class="meta"><b>Buildable now</b> · Stages 3–7</p>

**The idea.** Quote homeowners insurance and open the title order at reservation, not at clear-to-close, and track both on the same milestone timeline.

**How it works.** The affiliated insurance agency quotes at contract and binds early; title search on the lot starts at contract; both appear as milestones visible to the buyer.

**Why a captive wins here.** Insurance availability is a growing closing gate in the Southeast. Captives already own title agencies and insurance agencies (Lennar and Taylor Morrison since 2019; Meritage).

**What to build.** Workflow triggers and shared timeline.

**Guardrails.** Affiliated insurance and title referrals need AfBA disclosures and must stay optional.

**Measure.** Closings delayed by insurance or title (target: near zero).

**Evidence check.** Simple and buildable.

## 25. "Not yet" readiness funnel {#s25}

<p class="meta"><b>Buildable now</b> · Stage 1</p>

**The idea.** Buyers who do not qualify today get a coached plan (credit, savings, rent history) tied to a future lot or community, instead of falling out of the funnel.

**How it works.** Pre-qualification identifies the gap; the buyer gets a plan with milestones; periodic check-ins; when ready, a matching home and incentive.

**Why a captive wins here.** Entry-level, FHA-heavy books (D.R. Horton: 47% FHA, 63% first-time buyers) have many near-qualified buyers. Rent history now helps in LPA. Rent-to-own models like Divvy show the balance-sheet risk this avoids.

**What to build.** Coaching content, a plan tracker, and CRM nurture flows.

**Guardrails.** Must not be discouragement under Reg B; offer coaching equally; no credit-repair claims.

**Measure.** Not-yet leads converting within 12–24 months.

**Evidence check.** Concept; no captive data found.
