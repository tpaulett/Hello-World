## 1. Make the lender agent-callable: a public MCP server and an MCP App {#s1}

<p class="meta"><b>Emerging</b> · Stages 1–3 · Builds on: tool catalog T0/T1, gateway, consent center</p>

**The idea.** Publish the captive's pricing and incentive math as a public Model Context Protocol (MCP) server, so a buyer's own assistant (ChatGPT, Claude, Gemini or any MCP client) can call it the way it calls a search engine. The same server ships an MCP App: an interactive comparison widget that renders inside the chat showing "your true monthly cost on this home, with this month's incentive", side by side with what an outside lender would get.

**How it works.**

1. A buyer asks their assistant, "What would I really pay for the Aspen plan in Community Y?"
2. The assistant discovers the lender's MCP server (from the builder's site, an app directory, or llms.txt) and calls `find_homes` and `estimate_true_cost`. These are T0 tools: the agent identifies itself but shares no personal data.
3. The lender's pricing engine, not the language model, produces a timestamped quote with payment, taxes, HOA, mortgage insurance and cash to close, plus the incentive's value with and without the affiliated lender and the affiliated-business disclosure.
4. The MCP App draws the comparison inside the chat; clients that do not support MCP Apps get structured text.
5. If the buyer wants a personalized answer, the assistant hands them an OAuth consent link on the lender's domain. Once linked, T1 tools (`start_prequal`, `get_personalized_pricing`, `request_verification_link`) unlock under narrow scopes.
6. A "talk to a licensed loan officer" action is always one call away (`schedule_mlo_conversation`).

**Why a captive wins here.** Among AI-using buyers, the top use (57%) is estimating affordability, payments or closing costs, and 22% of recent shoppers learn about lenders through AI. Portal payment tools such as Zillow's BuyAbility show a payment on every listing, but the research found no evidence they price builder incentives. Only the captive holds lot price, the incentive budget and live pricing together, so only the captive can answer the question accurately. The research found no captive lender with a public MCP server or agent endpoint, so the first mover becomes the default answer consumer agents cite.

**What to build.**

- An MCP server under the lender's domain, built on the same gateway as the internal agents (see #19), exposing only T0 and T1 tools.
- An MCP App component for the comparison view (MCP Apps became an official extension in January 2026 and runs in Claude and ChatGPT).
- Listings in the main assistant app directories; a signed A2A Agent Card for multi-turn tasks (see #2).
- Structured JSON responses with disclosures embedded as fields, never imperative prose, so the lender's output cannot become instructions to another agent.

**Guardrails.**

- Quotes come only from the pricing engine and carry the pre-Loan Estimate disclaimer and Reg Z advertising terms.
- T0/T1 tools never collect the six TRID application items together (see #13).
- Every response labels AI use and offers a human.
- Rate-limit anonymous agents; allow-list known operators via signed requests (Web Bot Auth).

**Measure.** Agent-channel sessions, quote accuracy against the pricing engine (target: 100%), conversion from agent quote to linked account to pre-qualification, and share of agent traffic that escalates to a human.

**Evidence check.** Vendor MCP servers (ICE, Blend, nCino, Dark Matter, Lender Price) exist for lender-side agents; a consumer-facing captive server is a design proposal with no precedent. Zillow and Redfin apps in ChatGPT show consumers will use real-estate tools inside assistants, but both send financing back to their own sites.

## 2. Agent-to-agent origination with signed mandates {#s2}

<p class="meta"><b>Frontier</b> · Stages 1–3, 5 · Builds on: #1, #9, #10, #13, #18</p>

**The idea.** Let a borrower's AI agent do more than ask questions: shop, pre-qualify, submit an application and request a lock, with each consequential step authorized by the human through a cryptographically signed "mandate". The concept is borrowed from Google's Agent Payments Protocol (AP2), which uses signed intent and cart mandates as tamper-proof proof of what a user asked for and approved.

**How it works.** Four mandate types map to the mortgage process:

| Mandate | Example scope | Unlocks |
|---|---|---|
| Intent | "Shop 30-year fixed for a new build up to $520K in Community X; share income and assets read-only; no hard pull" | Personalized quotes, pre-qualification |
| Verification | "Pull my bank and payroll data once for this loan" | `request_verification_link` |
| Application | "Apply for lot 42 and allow a hard credit pull" | `submit_application`, `authorize_hard_credit_pull` |
| Lock | "Lock the 2-1 buydown option from the published menu" | `request_rate_lock` after loan officer confirmation |

1. The lender publishes an A2A Agent Card at `/.well-known/agent-card.json`, signed and served only from its domain, describing its skills and the mandates each requires.
2. When the borrower's agent reaches a step that needs authority, the lender returns a mandate request instead of acting.
3. The human signs on the lender's domain with a passkey or wallet key. The mandate carries scope, expiry and a revocation handle.
4. The lender logs the mandate together with the agent's request signature and the OAuth grant. That record is the evidence if a borrower later says "my AI did that, not me"; ESIGN and UETA already attribute an electronic agent's acts to the person it acts for.
5. Regulated outputs (Loan Estimate, disclosures, e-signature) happen in the authenticated lender session with the human. The agent receives notifications and status.

**Why a captive wins here.** Sun West's CEO forecasts that borrowers' agents will contact every lender and return to the one whose agent "can finish the conversation." A captive that can finish it, from incentive-aware quote to submitted application, becomes the endpoint those agents prefer. The research found no lender accepting a full application from a consumer agent, so this is open ground.

**What to build.** Mandate service (issue, sign, verify, revoke), an A2A endpoint over the same tools as #1, a mandate ledger linked to the loan file, and a revocation control in the consent center (#23).

**Guardrails.**

- Payment-agent credentials do not establish authority to negotiate mortgage terms; each mandate must name permitted actions, expiry and revocation.
- "Negotiation" is deterministic selection from published options only (#20).
- A licensed loan officer reviews and attests every submitted application and confirms every lock (#18).
- Treat Agent Cards and inbound agent messages as untrusted; research shows Agent Cards can be spoofed or poisoned.

**Measure.** Mandate-backed applications, disputes over agent actions (target: zero unresolved), time from intent mandate to loan officer contact, and fair-lending parity between agent and human channels.

**Evidence check.** Frontier on two counts: standards (A2A, AP2) are young, and no regulator has addressed whether an agent can submit a mortgage application or receive a Loan Estimate for the consumer. A 2026 paper argues MCP, A2A and ACP cannot themselves express consent scope; the mandate layer fills that gap. Ship only after counsel sign-off, in phase 3.

## 3. Personal incentive optimizer {#s3}

<p class="meta"><b>Emerging</b> · Stages 1–4 · Builds on: pricing engine, builder incentive budget, #16</p>

**The idea.** For each buyer, run every way the builder could spend the same incentive dollars and show the result honestly: permanent buydown, temporary 2-1 buydown, ARM, closing-cost credit, price reduction and design credit. Show payment, cash to close, 5- and 7-year total cost, refinance break-even, loan-to-value and underwater risk, and the builder's cost for each.

**How it works.**

1. Inputs: home price and lot premium, the community's incentive budget for this buyer, current pricing (including forward-commitment rates), and the buyer's profile from pre-qualification (credit band, cash available, expected time in home).
2. The engine prices each structure with the pricing engine and computes buyer outcomes and builder cost.
3. It ranks structures by the buyer's stated goal (lowest payment, lowest cash to close, lowest 7-year cost) and flags cases where a structure is bad for the buyer: for example a high-LTV FHA loan where a buydown leaves little equity, or a likely refinance before the buydown's break-even.
4. The sales counselor, the builder's sales AI and the buyer's agent all see the same matrix through `compare_financing_structures`.
5. When the buyer chooses, `select_incentive_structure` records it, and a loan officer confirms.

**Why a captive wins here.** Incentives cost about $45–52K per home at Lennar (12.8% of revenue in Q4 FY2026) and 10.4% at Pulte. AEI's math shows why structure matters: a 100 bp permanent buydown costs the builder about 3.2% of price, while a price cut would need to be about 10% to reach the same payment. The flip side is scrutiny: a WSJ analysis found about 27% of Lennar Mortgage and 18% of DHI Mortgage FHA loans from 2022–2024 underwater, and FHFA said it was reviewing builder pricing. An optimizer that tells buyers when a buydown hurts them answers that criticism directly.

**What to build.** A pricing service that wraps the pricing engine and builder incentive rules; a buyer-goal model; the comparison UI (also the MCP App in #1); audit logging of what was shown and chosen.

**Guardrails.**

- The objective function must exclude loan officer compensation (12 CFR 1026.36) and be reviewed for steering.
- ARM and temporary buydown options carry payment-shock disclosures.
- Show the incentive's value with an outside lender wherever it differs (#16).
- Same menu, same math in every channel (#20).

**Measure.** Incentive spend per closed home at equal buyer payment (illustrative target: 1–5% lower), share of buyers choosing structures flagged as risky (target: falling), and post-close early-payoff and delinquency by structure.

**Evidence check.** The economics come from AEI and builder filings; the per-buyer optimizer is a proposal. Its value must be sized on the lender's own pricing and incentive data.

## 4. Continuous qualification guardian during the build {#s4}

<p class="meta"><b>Emerging</b> · Stage 5 · Builds on: #6, #10, #18</p>

**The idea.** Stop treating qualification as two snapshots, at contract and at closing. Re-verify on a schedule tied to construction milestones, coach the buyer through anything that threatens the approval, and alert the loan officer early enough to restructure the loan instead of cancelling the sale.

**How it works.**

1. At contract the buyer opts in to periodic re-verification through the same consent link used for underwriting.
2. At milestones such as foundation, drywall and final inspection, the guardian refreshes asset and payroll reports, checks employment, and watches for new debts (credit monitoring requires its own permissible-purpose and consent review).
3. It recomputes debt-to-income and cash to close and compares them with the approval.
4. Drift triggers coaching: "A new car loan of this size would push you over your approval; here is what that does to your options."
5. Material drift opens a loan officer task with suggested remedies: a different program, a larger buydown allocation, a co-borrower, or a smaller option package.
6. Every check feeds the cancellation-risk model used for forward-commitment hedging (#8).

**Why a captive wins here.** D.R. Horton's cancellation rate rose to 20% in Q3 FY2026 and about 23% the next quarter, and its CFO attributed most cancellations to buyer qualification. With build cycles now about 100–130 days, the 4–6 months between contract and close are when credit, jobs and debts change, and typical 30–60-day locks do not cover them. A captive can see the build schedule and the borrower together; a retail lender sees only the closing date.

**What to build.** A scheduler driven by the construction event bus (#6), verification refresh jobs, a drift-detection rules engine, buyer-facing coaching content, and a loan officer exception queue.

**Guardrails.**

- Strictly opt-in, revocable, and disclosed; bank-data monitoring needs FCRA and GLBA review.
- Coaching is educational; any change in terms is offered by a licensed loan officer.
- Monitoring must apply equally to all buyers in a program, never selectively.

**Measure.** Cancellations attributable to qualification (illustrative target: halve within 24 months), days of warning before closing when drift appears, and restructure rate versus cancellation rate for drifted files. For scale: for a builder with about 100,000 gross orders, each one-point drop in cancellations keeps about 1,000 contracts.

**Evidence check.** The cancellation problem is documented in builder calls; the guardian is a design built from verified parts (re-verification via DU and LPA data providers). The research found no captive doing this publicly.

## 5. Live qualification meter in the design studio {#s5}

<p class="meta"><b>Buildable now</b> · Stage 4 · Builds on: #3, #13</p>

**The idea.** Give the buyer a "design budget" before the studio appointment and a live meter during it. Each option shows what it does to the monthly payment, debt-to-income headroom, cash to close, loan-to-value and mortgage insurance, plus a flag for options that may not appraise.

**How it works.**

1. Before the appointment, the lender computes the largest option total that keeps DTI, LTV and cash to close inside the approval (`get_design_budget`).
2. The studio's selection software calls `simulate_option_change` on each pick. The meter updates: payment, DTI headroom, cash needed.
3. The assistant suggests substitutions ("this $8,000 upgrade adds about $40 a month; this alternative adds $15" — illustrative), and whether to finance or pay cash for an option.
4. Options with appraisal risk, such as premium lots or pools, carry a flag.
5. The tool also shows when a design credit beats a buydown for this buyer (#3).
6. Each final change that alters price is logged as a potential TRID changed circumstance, feeding tolerance tracking and revised-LE timing.

**Why a captive wins here.** Options are routinely rolled into the loan; a rule of thumb is about $5 a month per $1,000 at a 5% rate. Some selections software already shows a running price and payment, but the research found no public example that shows DTI, LTV or appraisal effects as options are chosen. Over-optioning currently surfaces late, at underwriting or appraisal, when fixing it means re-disclosure, a smaller loan or a cancelled contract.

**What to build.** An API connection between the design-studio platform and the lender's tools; a budget calculator; appraisal-risk rules from the lender's own appraisal history; changed-circumstance logging into the LOS.

**Guardrails.**

- The meter reflects the existing approval; it does not make a new credit decision.
- Changed circumstances must be logged on actual changes only, with the date, so re-disclosure timing is right.
- Present financing options neutrally; do not push financed upgrades.

**Measure.** Share of files with re-disclosure, denial or appraisal shortfall caused by options (not public today; measure first), average option total versus design budget, and buyer satisfaction with the studio visit.

**Evidence check.** Buildable with today's technology. The size of the benefit is unknown because no builder publishes over-option fallout; the first 90 days should pull that data.

## 6. Construction-schedule event bus driving origination {#s6}

<p class="meta"><b>Buildable now (no documented precedent)</b> · Stages 3–7 · Builds on: builder ERP and scheduling system</p>

**The idea.** Publish the builder's construction milestones (start, frame, drywall, final inspection, certificate of occupancy) as events, and let those events drive the loan instead of people chasing dates.

**How it works.** Each milestone event triggers origination steps:

| Builder event | Lender actions triggered |
|---|---|
| Contract signed | Application, Loan Estimate with the 60-day construction statement, lock strategy chosen, insurance and title opened |
| Start of construction | Readiness guardian schedule set (#4); forward-commitment allocation confirmed (#8) |
| Drywall | Verification refresh; appraisal ordered with builder data; lock-extension decision |
| Estimated close date changes | Lock and commitment re-evaluated; buyer, realtor and buyer's agent notified |
| Final inspection | Completion evidence collected (#14); revised Loan Estimate if allowed |
| Certificate of occupancy | Closing Disclosure timing; closing scheduled; funding prepared |

The same stream feeds a single milestone timeline that the buyer, the buyer's realtor and the buyer's AI agent can see (`get_construction_milestones`).

**Why a captive wins here.** Only a captive owns both the schedule and the loan. Build cycles of about 100–130 days make the timeline predictable enough to automate, and status calls are the highest-volume, lowest-value inquiry in a long build. Event-driven locks also cut the cost of extensions (about 0.25–0.5% of the loan, often borne by the buyer).

**What to build.** An event connector from the builder's scheduling or ERP system, a rules service that maps events to LOS tasks, and the timeline view.

**Guardrails.** TRID timing still runs off the legal triggers, not the schedule alone; the 60-day re-disclosure right exists only if the original Loan Estimate carried the required statement (12 CFR 1026.19(e)(3)(iv)(F)). Share milestone data with outside parties only under the buyer's consent.

**Measure.** Lock extensions per loan and their cost, days from certificate of occupancy to funding, status-call volume, and on-time closings.

**Evidence check.** No public example of a builder ERP-to-LOS milestone integration was found. The pieces (scheduling systems, LOS APIs and MCP connectors) exist.

## 7. Builder sales AI wired to lender tools, with automatic disclosure {#s7}

<p class="meta"><b>Buildable now</b> · Stages 1–2 · Builds on: #1, #16, #23</p>

**The idea.** Connect the builder's existing sales AI (website chat, online sales agents, after-hours assistants, the sales counselor's tablet) to the lender's pricing and pre-qualification tools. The moment the conversation turns to financing, the handoff fires the affiliated-business (AfBA) disclosure and "you are free to shop" language automatically.

**How it works.**

1. The builder's AI gets T0 tools and, with the buyer's consent, T1 tools, plus one extra tool, `handoff_to_lender`.
2. A question like "what would my payment be on lot 42 with this month's incentive?" returns a timestamped pricing-engine quote with disclaimers.
3. `handoff_to_lender` records the referral, issues the AfBA disclosure and shows the incentive's value with an outside lender.
4. The buyer can continue in the same conversation; the lender's agent takes over with full context, and a licensed loan officer is one tap away.

**Why a captive wins here.** Builders already run AI sales agents: Lennar's Salesforce-based "Lennar Machine" and planned Agentforce, Pulte's SitecoreAI lead-qualification agents, and Taylor Morrison's nearly 200 bots across homebuilding and mortgage. None is publicly connected to live loan data. Lennar also reports outside brokers on 68% of sales, so a buyer whose first conversation already includes an accurate payment is less likely to be steered elsewhere.

**What to build.** A scoped client for the builder's CRM and AI platform, the handoff tool, the disclosure template and its delivery log.

**Guardrails.**

- Legally the handoff is a referral: the AfBA disclosure must be given at or before it (12 CFR 1024.15), and use of the lender cannot be required.
- Builder sales staff and bots cannot quote terms that only a licensed loan officer may offer; they relay pricing-engine outputs with disclaimers.
- No referral fees: incentives must be builder-funded and optional.

**Measure.** Lead-to-pre-qualification conversion, time from first financing question to loan officer contact, AfBA delivery rate (target: 100% of handoffs), and earned capture.

**Evidence check.** Buildable; the connection is new. The claim that Lennar's Agentforce lifted lead conversion 18% is from an unverified third-party tracker.

## 8. Forward-commitment allocation and cancellation prediction {#s8}

<p class="meta"><b>Emerging</b> · Stages 3, 5 · Builds on: #4, #6, secondary-marketing systems</p>

**The idea.** Size the builder's forward-commitment blocks community by community from sales pace and the build schedule, allocate capacity to buyers at contract, and predict cancellations and slips so the lender pays less to pair off unused commitments.

**How it works.**

1. Forecast closings per community and month from sales pace, the construction schedule (#6) and historical slippage.
2. Buy forward commitments sized to the forecast, net of predicted cancellations.
3. At contract, allocate a slot to the buyer (`allocate_commitment`, confirmed by a loan officer).
4. Update the cancellation-risk score continuously from the readiness guardian (#4) and schedule changes.
5. Reallocate unused capacity to other buyers or communities before it expires; hedge the residual.

**Why a captive wins here.** Since September 2024 (Fannie SEL 2024-04, Freddie Bulletin 2024-7), a builder's bulk forward commitment executed before the sales contract does not count against interested-party-contribution limits, although the loans must carry a delivery code. Builder-subsidiary locks ran up to 179 bp below other lenders' in 2025. These programs are now central to how builders sell, so sizing errors are expensive both ways: too little capacity loses sales; too much means pair-off costs.

**What to build.** A forecasting model, an allocation ledger tied to the LOS, integration with the pricing and hedging platform, and delivery-code checks.

**Guardrails.** Allocation must follow written, uniform rules (first-come or eligibility-based) to avoid fair-lending issues; loans must be coded correctly at delivery; models fall under GSE AI governance (#19).

**Measure.** Pair-off and extension costs per loan, forecast error by community, and allocation fill rate.

**Evidence check.** The GSE policy and rate data are documented; how builders currently size commitments, and what it costs, is not public.

## 9. Portable verified pre-qualification credential {#s9}

<p class="meta"><b>Frontier</b> · Stages 1–3 · Builds on: #10, #17</p>

**The idea.** Package the results of verification into a credential the buyer holds in a digital wallet: for example, "verified income at least $Y; assets sufficient for 10% down on homes up to $Z; expires in 60 days." The buyer or their agent can show it at any of the builder's communities or sales centers without re-sharing raw bank data.

**How it works.**

1. After a consented verification (#10) and pre-qualification, the lender issues a W3C verifiable credential signed with its key.
2. The credential states ranges and thresholds, not raw figures, and carries an expiry and revocation status.
3. Sales centers, the builder's AI and the buyer's own agent can verify it cryptographically, instantly.
4. When the buyer moves to application, the lender refreshes the underlying data rather than relying on the credential.

**Why a captive wins here.** Builders sell across many communities and channels; buyers often visit several before choosing. A credential lets every touchpoint know the buyer is ready without repeating checks, and lets the buyer's agent prove readiness when shopping homes. It also reduces how much raw financial data moves between systems.

**What to build.** A credential issuer, a verifier SDK for sales tools, and a revocation registry.

**Guardrails.** The credential is not a commitment to lend and must say so; it should not reveal protected characteristics or exact financial data; FCRA questions arise if third parties rely on it for decisions.

**Measure.** Credential issuance and reuse, time saved at the sales center, and conversion of credential holders.

**Evidence check.** Frontier: the standards exist, but the research found no live mortgage example and no GSE position.
