# Data Verification, Valuation, Rate Lock, Closing and Fraud Innovations for New-Construction Origination at a Builder-Owned (Captive) Lender

Research date: 2026-12-18. US market, 2024–2026. Labels used: **[PRODUCTION]** = generally available agency/vendor program; **[PILOT]** = limited/test; **[ENDED]** = discontinued; **[UNVERIFIED]** = secondary source only, or the date could not be confirmed against a primary source. Several search results carried inconsistent date metadata; conflicts are flagged inline.

---

## 1. GSE / agency verification and certainty (DU validation service, LPA AIM, rent/cash-flow, credit scores, FHA/VA, GSE AI)

### Takeaway
Both GSE automated underwriting systems (AUS) now verify income, assets and employment digitally from asset, payroll and direct-deposit data, with representation and warranty (R&W) relief. That makes "verify once, at application" a production reality for W-2 and fixed-income buyers. Rent history and bank-account cash flow are now inputs to the credit model (Freddie since Sept 2024; Fannie, with rent-stream detection improved again in late 2026). On credit scores, VantageScore 4.0 is open to all GSE lenders (Sept 2026), but tri-merge remains required and bi-merge has no date. A builder lender cannot yet cut the credit pull to one or two bureaus.

### Cited Findings
**Fannie Mae DU validation service / Day 1 Certainty [PRODUCTION]**
- DU validation service validates income, assets and employment from third-party data, and positive rent payment history feeds DU's credit risk assessment. — [Fannie Mae DU Validation Service](https://singlefamily.fanniemae.com/applications-technology/du-validation-service)
- Fannie states it is "not validating rent payments." Instead, DU uses the borrower's rent history in its credit risk assessment. Rent history can come from the credit report or, if it is not there, from a 12-month asset verification report. — [Fannie Mae FAQs: Positive Rent Payment History in DU](https://singlefamily.fanniemae.com/originating-underwriting/faqs-positive-rent-payment-history-desktop-underwriter)
- Cash-flow assessment: with an asset report, DU assesses a borrower's cash flow by reviewing transaction patterns, balance trends and other observations over time. — [Fannie Mae: Consider On-Time Rent Payments and Cashflow](https://singlefamily.fanniemae.com/applications-technology/desktop-underwriter-desktop-originator/consider-more-borrowers)
- Recent DU release notes (2026, exact effective date unconfirmed):
  - Validation now accepts shorter deposit histories and more flexible payment frequencies for Social Security, VA, disability, pension and military income.
  - Asset verification reports identify rent payment streams more accurately.
  - The enhanced HTML/PDF DU Findings reports are being retired. — [Fannie Mae 2026 release notes PDF](https://singlefamily.fanniemae.com/media/48276/display)
- The DU page lists a **December 11, 2026** release on occupancy risk, income and rent-history messages, plus FHA credit score alignment for government loans. — [Fannie Mae DU & DO](https://singlefamily.fanniemae.com/applications-technology/desktop-underwriter-desktop-originator)
- Gap: no 2026-specific "Day 1 Certainty" branding update was found. The brand appears folded into the "DU validation service."

**Freddie Mac LPA asset and income modeler (AIM) [PRODUCTION]**
- AIM automates verification of assets, income and employment. Loans can receive R&W relief eligibility when AIM is used. — [Freddie Mac LPA](https://sf.freddiemac.com/tools-learning/technology-tools/our-solutions/loan-product-advisor)
- **October 2024:** AIM began assessing current employment for employment R&W relief, using:
  - payroll or asset reports, including employment-only reports;
  - digitized paystubs and W-2s via the AIM Check API. — [Freddie Mac Nov 2024 LPA release notes](https://sf.freddiemac.com/docs/pdf/releasenotes_lpa_nov2024_final.pdf); [Freddie employer fact sheet](https://sf.freddiemac.com/docs/pdf/fact-sheet/auto_inc_assess_employer.pdf)
- **September 8, 2024:** LPA's risk assessment began considering positive rent payment history and borrower cash flow from asset verification reports, for initial submissions on or after that date. — [Freddie Nov 2024 LPA release](https://sf.freddiemac.com/articles/news/november-2024-loan-product-advisor-release)
- Plaid was added as an AIM asset data provider. It is enabled for asset R&W relief, direct deposit, rent payment history and cash-flow assessment (release date not shown in results). — [Freddie Feb LPA Releases](https://sf.freddiemac.com/articles/news/february-loan-product-advisor-releases-and-enhancements)
- AIM can assess income from direct deposits, with R&W relief for certain income types (2025 fact sheet). — [Freddie aim4income direct deposits](https://sf.freddiemac.com/docs/pdf/fact-sheet/aim4income-direct-deposits.pdf)
- AIM also assesses rental income and retirement income. — [Freddie AIM rental income messages](https://sf.freddiemac.com/docs/pdf/lpa-feedback-messages-aim-rental-income.pdf); [AIM employment/retirement messages](https://sf.freddiemac.com/docs/pdf/lpa-feedback-messages-aim-employment-rw-retirements.pdf)
- October 2025 LPA release: the LP Key expiration was extended for re-submitting construction-to-permanent loans. This is relevant to long-cycle new-construction files. — [Freddie LPA Oct 2025 release notes](https://sf.freddiemac.com/docs/pdf/lpa-october-2025-release-notes.pdf)

**Credit scores and credit reports (FHFA)**
- **July 2025:** FHFA Director Pulte said lenders would be *allowed* to use VantageScore 4.0, with tri-merge kept and no new infrastructure required. — [Lexology](https://www.lexology.com/library/detail.aspx?g=fd1db4bf-dae1-4fe4-b565-f0aaa2277f6c); [HousingWire](https://www.housingwire.com/articles/fhfa-bi-merge-credit-report-vantagescore-pulte/)
- **September 2026:** FHFA directed the GSEs to open VantageScore 4.0 to all approved seller-servicers without prior approval. Sources disagree on the effective date (Sept 3 vs Sept 9, 2026). — [Informative Research](https://insights.informativeresearch.com/industry-news/fhfa-opens-vantagescore-to-all-lenders-eyes-bi-merge); [Credit Technologies](https://www.credittechnologies.com/post/fhfa-opens-vantagescore-4-0-all-lenders-what-changed-september-3)
- **Bi-merge:** in January 2025 the implementation date moved from Q4 2025 to "TBD." As of late 2026, tri-merge is still the standard for GSE loans and no bi-merge date or criteria have been finalized. — [Informative Research](https://insights.informativeresearch.com/industry-news/fhfa-opens-vantagescore-to-all-lenders-eyes-bi-merge); [Freddie Credit Score Models Initiative](https://sf.freddiemac.com/general/credit-score-models); [Fannie VantageScore 4.0 updates](https://capitalmarkets.fanniemae.com/mortgage-backed-securities/vantagescore-credit-model-updates)
- FHA still requires a tri-merge report. — [Fundmore guide](https://fundmore.ai/guides/tri-merge-credit-report-vantagescore-4-mortgage-lenders.html) [UNVERIFIED secondary]

**FHA / VA automation**
- FHA's TOTAL Mortgage Scorecard requires the lender to verify and document all assets submitted to the AUS. If the entered data is incorrect, the TOTAL risk assessment is invalid and the lender is liable. — [HUD 4000.1 TOTAL asset text (via compliance mirror)](https://claudeforcompliance.com/regs/hud-4000-1-ii-d-asset-requirements-total/) [UNVERIFIED mirror of HUD text]
- HUD Handbook 4000.1 Update 18 was reportedly issued August 12, 2026, effective November 10, 2026. — same source [UNVERIFIED]
- No source was found for an FHA equivalent of DU/LPA digital validation with R&W relief.

**GSE AI initiatives**
- **May 28, 2025:** Fannie Mae partnered with Palantir to launch an AI-driven "Crime Detection Unit." It starts with multifamily. Fannie said the tool found, in an early test, fraud that had taken human investigators two months to uncover. Pulte called occupancy fraud "out of control." Expansion to Freddie Mac and talks with xAI were mentioned but not confirmed. — [CNBC](https://www.cnbc.com/2025/05/28/palantir-teams-up-with-fannie-mae-in-ai-push-to-sniff-out-mortgage-fraud.html); [HousingWire](https://www.housingwire.com/articles/fannie-maes-new-ai-powered-crime-detection-unit-the-pulte-palantir-project/)

### Inferences
- A captive lender can achieve "approval-grade" certainty at contract signing or earlier, at the sales office. The ingredients:
  - consented asset, payroll and direct-deposit data via Plaid, Finicity, Truv, Argyle or The Work Number;
  - routed through both DU and LPA;
  - re-verified just before closing, at a fraction of the cost of manual verification.
- New-construction files often run 4–9+ months, longer than verification report validity windows. The design should assume:
  - continuous or recurring refresh of verification data, not one-time collection;
  - a final verbal VOE or refresh triggered automatically from the construction schedule.
- The rent-history and cash-flow features matter for first-time buyers, a core builder segment. A connected-account flow at reservation can lift approvals for thin-file renters.
- Bank-account cash-flow data is also an early-warning signal during the build, for example a job loss or a new large debt. (Monitoring uses would need FCRA and consent review.)
- Tri-merge cost savings are not available. VantageScore 4.0 optionality is available but has secondary-market and pricing implications to test.

### Gaps
- No primary-source effective dates were confirmed for the late-2026 DU changes, or for whether Fannie added Plaid/Truv/Argyle-specific capabilities in 2025–2026.
- No 2026 LPA release notes were found.
- No source was found on VA automation for new construction (VA LAPP, Tidewater, etc.) or on VA appraisal waivers.
- Whether Fannie/Freddie accept crypto assets in AUS (reportedly directed by FHFA in 2025) was not verified in this pass.

---

## 2. Valuation for new construction (appraisal waivers, ACE+ PDR, hybrids, UAD 3.6, completion verification, builder data)

### Takeaway
Appraisal waivers are largely unavailable for a builder's typical purchase transaction:
- **Fannie:** value acceptance requires an existing "as is" prior appraisal in CU data. Proposed construction and construction-to-permanent are ineligible.
- **Freddie:** ACE+ PDR appears to exclude construction-to-permanent.

The biggest valuation lever is therefore not waiving the appraisal. It is:
- making the appraisal faster through desktop and hybrid formats and UAD 3.6 structured data, both now in production;
- replacing the completion re-inspection with a builder/borrower attestation (Fannie) or Form 400 (Freddie), or with photo/virtual completion evidence.

### Cited Findings
**Fannie Mae value acceptance (appraisal waiver) [PRODUCTION]** — Selling Guide B4-1.4-10, dated **12/09/2026**
- DU may offer value acceptance on a recently constructed property **only if an existing "as is" prior appraisal exists** for the subject property. The prior appraisal generally must be found in CU data, and it cannot carry a CU Overvaluation Flag or be unscored. — [Fannie Selling Guide B4-1.4-10](https://selling-guide.fanniemae.com/sel/b4-1.4-10/value-acceptance-appraisal-waiver)
- Ineligible:
  - proposed construction and construction-to-permanent;
  - 2–4 units, co-ops, manufactured homes;
  - purchase price or estimated value of $1,000,000 or more;
  - gifts of equity;
  - community land trusts and resale-restricted properties;
  - HomeStyle loans;
  - manually underwritten loans.
- The offer must be no more than four months old on the note date. No appraisal may be obtained, and SFC 801 is required at delivery. — same source
- Conflict: a search-engine summary claimed proposed construction is eligible for plain value acceptance. The primary Selling Guide page lists proposed construction as **ineligible**. Use the primary source.

**Fannie value acceptance + property data (inspection-based waiver) [PRODUCTION]**
- A property data collection is submitted to Fannie's Property Data API under the Uniform Property Dataset, with SFC 774 at delivery. Proposed construction is not eligible. — [Fannie UAD 3.6 Policy Supplement](https://singlefamily.fanniemae.com/media/42571/display); [Fannie test cases page](https://singlefamily.fanniemae.com/property-valuation/value-acceptance-value-acceptance-property-data-and-hybrid-appraisal-test-cases)

**Freddie Mac ACE / ACE+ PDR [PRODUCTION]**
- **February 24, 2025** (Bulletin 2025-1): purchase LTV/TLTV for ACE rose from 80% to 90%. For ACE+ PDR, it rose from 80% to the maximum allowed for the mortgage product. Minor adverse conditions can be accepted. — [Freddie Feb 2025 LPA release](https://sf.freddiemac.com/articles/news/february-2025-loan-product-advisor-release); [Pennymac 25-26](https://corr.pennymac.com/non-delegated-announcements/announcement-25-26)
- ACE+ PDR is limited to 1-unit primary residences and second homes. It reportedly excludes construction-to-permanent and renovation loans. — [homebuyer.com summary of Guide 5602.4](https://homebuyer.com/guidelines/freddie-mac/ace-pdr-5602-4) [secondary]
- No source explicitly addresses ACE eligibility for a completed, never-occupied builder spec home purchase.

**UAD 3.6 / redesigned URAR [PRODUCTION — mandatory]**
- Mandatory for appraisals submitted to UCDP on or after **November 2, 2026**. The date is keyed to the UCDP submission date. — [McKissock](https://www.mckissock.com/blog/appraisal/the-future-is-now-fannie-mae-and-freddie-mac-announce-uad-3-6-implementation-timeline-and-policy-changes/); [FHLB MPF Announcement 2026-62](https://www.fhlbmpf.com/program-guidelines/mpf-program-updates/mpf-announcement-2026-62)
- **September 30, 2026:** the GSEs announced a temporary one-time exception. Lenders unable to meet the deadline can request both legacy UAD 2.6 and 3.6 reports through **May 19, 2027**. Legacy retirement dates conflict between sources (May 3, 2027 vs June 28, 2027) [UNVERIFIED]. — [Botminds](https://www.botminds.ai/solutions/residential-appraisal-review/uad-3-6-mandatory-date); [Carat guide](https://carat.homes/blog/uad-3-6-complete-guide)
- FHA/VA/USDA: as of September 2026, HUD planned an optional date after beta testing. VA and USDA had not announced dates. — same sources [secondary]
- Under UAD 3.6, the 1004D is split into two separate reports: a Restricted Appraisal Update Report and a **Completion Report**. — [Fannie Appraiser Update, Sept 2025](https://singlefamily.fanniemae.com/originating-underwriting/appraisers/appraiser-update-september-2025); [a la mode blog](https://blogs.alamode.com/uad-3-6-focus-completion-report)

**Completion verification for new construction [PRODUCTION]**
- Fannie Selling Guide B4-1.2-05 (dated 12/10/2025):
  - completion alternatives apply to any appraisal form, including Desktop;
  - the appraiser may verify completion using alternative methods such as **virtual inspections, digital photos, site videos or other technological solutions**;
  - completion documentation must include at least one visually verifiable exhibit. — [Fannie B4-1.2-05](https://selling-guide.fanniemae.com/sel/b4-1.2-05/requirements-verifying-completion-and-postponed-improvements); [Fannie Appraiser Update Sept 2025](https://singlefamily.fanniemae.com/originating-underwriting/appraisers/appraiser-update-september-2025)
- New construction can use a borrower-and-builder **attestation letter** instead of a 1004D (Fannie). Freddie uses **Form 400** (completion warranty signed by borrower and builder). One summary says photos must be unaltered and authenticated with metadata and geocode. — [homebuyer.com B4-1.2-05 summary](https://homebuyer.com/guidelines/fannie-mae/requirements-for-verifying-completion-and-postponed-improvements-b4-1-2-05) [secondary]; [Lendmire](https://www.lendmire.com/conventional-loan-appraisal-requirements-for-new-construction/) [secondary]
- Conflict: one Fannie summary PDF reads as requiring a 1004D with a site visit for new construction. Confirm against the current Guide. — [Fannie summary PDF](https://singlefamily.fanniemae.com/media/36856/display)

**Energy-efficiency data (builder-supplied) [PRODUCTION]**
- Freddie's Single-Family Green MBS framework: from **January 1, 2025**, newly constructed homes need a HERS Index of 55 or less to qualify (down from 60). Fannie's green MBS keys on ENERGY STAR certification. — [Freddie Green SF MBS](https://capitalmarkets.freddiemac.com//mbs/green-sfmbs); [RESNET](https://www.resnet.us/articles/freddie-mac-changes-threshold-energy-performance-targets-for-sf-green-mbs)
- A 2019 Freddie study found HERS-rated homes (2013–2017) sold for an average of 2.7% more than comparable unrated homes. — [NMP](https://nationalmortgageprofessional.com/news/72887/freddie-hers-rated-homes-sell-more)
- GreenCHOICE is a Freddie product for financing energy improvements. It is not the new-construction HERS pathway. — [Freddie GreenCHOICE](https://sf.freddiemac.com/working-with-us/origination-underwriting/mortgage-products/greenchoice-mortgages)

### Inferences
- Waivers are mostly off the table for first-sale builder homes. Hybrid or desktop appraisals, where the GSEs allow them (DU/LPA-offered, with a third-party property data collector), plus builder-supplied structured data, are likely the fastest path. Builder data includes:
  - plan set, specs and options/upgrades schedule;
  - lot premium;
  - contract price;
  - closed-sales comps from the same community.
- UAD 3.6 is a structured dataset. That makes it practical to push builder data machine-to-machine to the appraiser and reviewer, and to auto-check the delivered report against the builder's spec sheet.
- The completion step is the most automatable valuation step for a captive lender:
  - the builder already captures final-inspection and certificate-of-occupancy (CO) events in its ERP or scheduling system;
  - geotagged, timestamped, metadata-authenticated photos from the superintendent's app, plus a borrower/builder attestation (Fannie) or Form 400 (Freddie), can replace the 1004D re-inspection trip;
  - this needs confirmation of current guide eligibility per loan type.
- HERS scores from the builder's energy rater can be fed automatically into loan data. This tags loans for green MBS pooling, which may support pricing, and feeds valuation and marketing.

### Gaps
- No primary source was found on Freddie ACE/ACE+ PDR eligibility specifically for a completed new-build purchase.
- No primary-source current LTV limits were found for Fannie value acceptance purchases. The fetched page did not state them.
- No GSE program accepting BIM or digital-twin data for valuation was found.
- No accepted "completion report app" was identified.
- The 45L tax credit status is uncertain. RESNET materials say 45L runs through 2032, but my training knowledge suggests 2025 legislation (OBBBA) curtailed 45L for homes acquired after mid-2026. **Must be verified.**

---

## 3. Rate-lock innovation for long build cycles (forward commitments, buydowns, extended locks, hedging)

### Takeaway
The dominant builder pricing tool of 2024–2026 is the **builder forward commitment**: a bulk, pre-purchased block of below-market-rate funding. Since **September 4, 2024**, both GSEs treat blanket forward commitments executed before the sales contract as **outside interested-party-contribution (IPC) limits**. A buydown tied to a specific loan still counts against IPC. This is a structural advantage a captive lender can productize with analytics and automated allocation.

### Cited Findings
- **Fannie SEL 2024-04 / Freddie Bulletin 2024-7 (effective for applications on or after September 4, 2024):**
  - builder forward commitment fees are not IPCs because they are not tied to a specific loan transaction;
  - lenders must identify these loans at delivery with a special code. — [Pennymac 24-102](https://corr.pennymac.com/announcements/announcement-24-102); [Black, Mann & Graham](https://bmandg.com/fannie-mae-and-freddie-mac-clarify-that-builder-forward-commitments-are-not-interested-party-contributions/); [Weiner Brodsky Kider](https://www.thewbkfirm.com/industry/freddie-mac-and-fannie-mae-update-requirements-for-builder-forward-commitments); [NMN](https://www.nationalmortgagenews.com/news/fannie-mae-freddie-mac-update-interested-party-contribution-rules)
- Temporary or permanent buydowns funded by an interested party for a specific loan are counted in IPC. Caps by LTV, per secondary sources: 3% above 90% LTV, 6% at 75.01–90%, 9% at 75% or less. — [homebuyer.com IPC summary](https://homebuyer.com/guidelines/fannie-mae/interested-party-contributions-ipcs-b3-4-1-02) [secondary]
- For temporary buydowns (e.g., 2-1), the borrower must be qualified at the note rate (Fannie B2-1.4-04). Buydowns deeper than 2 points or longer than 2 years are "significant," with pooling implications. — same [secondary]
- **Market data:** per AEI, 64% of new single-family sales by the 21 largest builders in June 2025 included a permanent buydown, vs 13% of other new-home sales. Lowering the rate 100 bps costs the builder about 3.2% of the sale price. — [MortgagePoint, Nov 18, 2025](https://themortgagepoint.com/2025/11/18/builder-mortgage-rate-buydowns-surge-as-affordability-pressures-mount/); [JBREC](https://jbrec.com/insights/buydowns-deliver-for-builders-and-buyers/)
- Advertised forward-commitment structures include fixed rates near 4.99% and 7/6 ARMs at 4.99%. — [Main Street Realtors](https://www.mainstrealtors.com/post/the-builder-forward-rate-solution) [marketing]
- A CFA Institute blog (2026) critiques buydowns for masking true prices ("paper illusion"), a valuation and appraisal-integrity concern. — [CFA Institute](https://rpc.cfainstitute.org/blogs/enterprising-investor/2026/housing-market-paper-illusion)

### Inferences
- A captive lender can build a **forward-commitment allocation engine** that:
  - sizes commitment blocks by community, using the sales pace and construction schedule from the builder ERP;
  - allocates commitment capacity to buyers at contract;
  - re-prices or re-deploys unused capacity;
  - tracks the delivery special codes.
- This is the builder-lender version of lock/hedge analytics (Optimal Blue / Polly-type pipeline hedging tied to projected closing dates).
- Extended locks (120–360 days) and float-downs for to-be-built homes are standard lender products but expensive. Commitments allocated per community, combined with buyer-level "lock at contract, float-down at close," are the likely design.
- ARM forward commitments (7/6) are a lower-cost way to deliver headline payment relief. They increase payment-shock disclosure obligations.

### Gaps
- No source found specifically on Optimal Blue or Polly products for builder forward commitments, extended-lock pricing curves, or 2025–2026 lock analytics releases.
- No data found on extended-lock pricing (bps per 30 days).
- No source found on portable or assumable conventional features. FHA/VA assumability is well known, but no 2025–2026 source was pulled.

---

## 4. Closing (eClosing, hybrid, RON, eNotes/MERS, title alternatives, funding rails)

### Takeaway
The digital closing stack is in production:
- eNote share of MERS registrations is about 14% (Oct 2026);
- 3.3M+ cumulative eNotes;
- 43 states have RON laws;
- Ginnie Mae's digital collateral program exceeds $100B.

Adoption still lags capacity. A captive lender that controls the builder's affiliated title/escrow and the closing calendar can push full eClosings or hybrid closings with eNotes to near 100%. Title-insurance waivers are effectively **[ENDED]** at Fannie, though attorney opinion letters remain accepted.

### Cited Findings
**eNotes / MERS eRegistry [PRODUCTION]**
- As of April 1, 2025, more than 2.5M unique eNotes were registered on the MERS eRegistry. A Fannie survey found only 22% of lenders currently use eNotes, and 62% expect to adopt within two years. 40% named inconsistent state RON laws as their first or second biggest challenge to full RON eClosings. — [HousingWire, 2025](https://www.housingwire.com/articles/fannie-mae-survey-suggests-mortgage-lenders-eye-enote-growth-in-2025/)
- October 2025: eNotes reached a record 12.86% of MERS registrations. The eRegistry later passed 3M eNotes. — [ICE Mortgage Technology blog](https://mortgagetech.ice.com/blog/a-digital-milestone-mers-system-hits-record-enote-share)
- MISMO Digital Mortgage Resource Center (data through **October 2026**):
  - 3,316,304 cumulative unique eNotes;
  - 47,577 eNote registrations in October 2026, down 18.9% year over year;
  - eNote share of MERS registrations 14.26%, up from 12.86% in October 2025;
  - **43 states** with RON legislation;
  - 2,673 counties allowing eRecording. — [MISMO DMRC](https://www.mismo.org/standards-resources/digital-mortgage-resource-center) (from search summary; direct fetch blocked by network, so figures not independently re-read)
- A separate report says eNotes hit about 15% of MERS volume and puts the cost to laggards at about $300 per loan. — [National Mortgage News](https://www.nationalmortgagenews.com/news/enotes-hit-15-of-mers-volume-laggards-risk-300-loan)
- MISMO has updated its eNote standard; the same report cites 3.2M+ registered eNotes. — [NMP](https://nationalmortgageprofessional.com/news/mismo-updates-enote-standard-digital-mortgage-adoption-tops-32m-registered-loans)

**Ginnie Mae digital collateral [PRODUCTION]**
- Ginnie Mae has allowed eNotes to be commingled with paper notes in the same pools since June 1, 2024 issuances. Each eNote must be executed on a Qualified eClosing System and stored in a Qualified eVault. — [Ginnie Mae MBS Guide Appendix V-07](https://www.ginniemae.gov/issuers/program_guidelines/MBSGuideAppendicesLib/Appendix_V-07.pdf); [Ginnie Digital Collateral FAQs](https://www.ginniemae.gov/issuers/issuer_training/Documents/digital_collateral_faqs.pdf)
- May 2026: the digital collateral program exceeds $100B in eNote-backed securities. eNotes are now allowed in Pools Issued for Immediate Transfer (PIIT). — [Gatehouse DC FHA+ May 2026](https://www.gatehousedc.com/fha-plus/may-2026) [newsletter]
- An older figure says about 70% of Ginnie digital collateral was VA-backed eNotes. It is dated (about 3.5 years old). — [Stavvy blog](https://blog.stavvy.com/enote-adoption-mortgage-loan-securitization)

**eClosing platforms [PRODUCTION; vendor claims]**
- **Snapdocs:**
  - supports hybrid, eNote and RON workflows and runs a MISMO-certified eVault;
  - claims 125+ lenders and over 3M closings;
  - its guidance says hybrids at scale enable same-day funding;
  - announced a collateral-delivery initiative with BNY in May 2026. — [Snapdocs hybrid closing](https://www.snapdocs.com/resource-center/blog/what-is-a-hybrid-closing-and-how-does-it-work); [Snapdocs tear sheet Aug 2026](https://siliconvalleyinvestclub.com/companies/snapdocs/tear-sheet.pdf) [vendor/third-party]
- **Proof:** Proof Close supports full and hybrid eClosings plus RON and identity verification. A vendor-commissioned study claims full eClosings can cut up to 7.16 days from processing and funding. — [Proof blog](https://www.proof.com/blog/what-is-a-hybrid-eclosing) [vendor claim]

**Title alternatives**
- FHFA/Fannie **Title Acceptance Pilot** (announced 2024): a small, limited-duration pilot using automated title review for certain refinances, with no title insurance or AOL required. Capitol Lien describes a $75 per-transaction fee. 14 state AGs opposed it. — [FHFA Title Acceptance Pilot FAQs (Mar 2024)](https://www.fhfa.gov/sites/default/files/2024-03/Title-Acceptance-Pilot-FAQs.pdf); [Capitol Lien](https://capitollien.com/fhfa-title-acceptance-pilot-what-to-know/)
- **Status: [ENDED].** HousingWire and NMN report that Fannie scrapped the title waiver pilot. The halt did not affect existing approval of attorney opinion letters (AOLs). A Lendmire page describing it as active appears stale. — [HousingWire](https://www.housingwire.com/articles/fannie-mae-scraps-title-waiver-pilot-program/); [NMN](https://www.nationalmortgagenews.com/news/criticism-praise-follow-fannie-maes-scuttled-title-waiver-pilot); [Lendmire](https://www.lendmire.com/title-insurance-for-homeowners-refinancing/)
- The pilot was refinance-only regardless, so it was not applicable to builder purchases. — [FHFA FAQ](https://www.fhfa.gov/sites/default/files/2024-03/Title-Acceptance-Pilot-FAQs.pdf)
- Fannie began allowing AOLs in place of title insurance for some loans in 2022. Freddie has allowed them since at least 2008. — [Inman, July 2024](https://www.inman.com/2024/07/25/debate-over-title-insurance-alternatives-is-heating-up-again/)

**Funding rails / earnest money**
- Zoccam and AppBrilliance announced real-time earnest-money transfers over the RTP and FedNow networks (2026), positioned as a wire-fraud reduction. — [Digital Transactions](https://www.digitaltransactions.net/zoccam-and-appbrilliance-bring-real-time-to-real-estate-payments-orum-launches-a-fednow-api/) [vendor announcement]
- RTP's per-transaction limit is cited as $1M. — [Old Republic Title](https://oldrepublictitle.com/blog/modern-payment-rails)
- The Federal Reserve publishes FedNow real-estate use-case material. — [FRB Services: real estate](https://www.frbservices.org/financial-services/real-estate.html); [FedNow real estate spotlight](https://www.frbservices.org/financial-services/fednow-service/industry-stories/innovation-spotlight/real-estate-transactions/)
- Risk: instant rails are irrevocable, and impersonation of the title company in a FedNow request-for-payment flow is a cited scenario. — [HousingWire: FedNow instant payments or instant fraud](https://www.housingwire.com/articles/fednow-instant-payments-or-instant-fraud/)
- RTP fraud reported as low: 123 fraud cases out of 35M RTP transactions in April 2025. — [PYMNTS](https://www.pymnts.com/real-time-payments/2025/only-2-of-firms-report-fraud-on-real-time-rails/)

### Inferences
- A builder-owned lender with an affiliated title/escrow agency controls every closing party except the borrower. It is ideally positioned for:
  - default eNote + RON or hybrid closing;
  - an eVault with MERS eRegistry registration;
  - eNote delivery to Fannie/Freddie and Ginnie (including PIIT pools);
  - same-day funding and recording where counties eRecord.
- The 2026 decline in eNote registration *volume* while share rose suggests origination volume fell, not adoption.
- Earnest money, closing funds and seller (builder) proceeds can move on RTP/FedNow inside a closed loop: the builder, lender and title are affiliates, and borrower funds come from a verified, consented bank account already linked for AIM/DU validation. This sharply narrows the wire-fraud attack surface.
- Affiliated title/escrow raises RESPA Section 8 affiliated business arrangement (AfBA) disclosure and anti-steering obligations. This is outside this note's scope but a design constraint.

### Gaps
- Not independently fetched: the MISMO page (network-blocked), so its October 2026 figures come from a search summary.
- No authoritative count of states permitting RON for real-estate closings specifically, or of county recorders accepting RON documents.
- No IPEN (in-person electronic notarization) adoption data found.
- No source on Doma/Title365 status in 2025–2026, or on title-automation vendors serving builders.
- No source confirming any eClosing platform disbursing over FedNow.
- No FHA-specific eClosing adoption percentage found.

---

## 5. Identity and fraud (IDV, deepfakes, synthetic identity, wire fraud, doc tampering)

### Takeaway
AI-generated documents, synthetic identities and deepfaked video identity checks are the top 2026 mortgage fraud concerns. The industry recommends:
- source-data verification over document review;
- cryptographic IDV with active liveness;
- document forensics;
- out-of-band payment controls.

The GSEs themselves are applying AI (Fannie/Palantir) to occupancy and other fraud.

### Cited Findings
- At an MBA Compliance & Risk 2026 panel, speakers said AI is accelerating synthetic identities, fake documents and deed fraud, warning that "perhaps nothing in the loan file is real." Video ID verification can now be faked by AI. — [HousingWire](https://www.housingwire.com/articles/mba-risk-2026-ai-fraud/)
- Radian (MBA Newslink, Oct 23, 2026): document appearance alone may not provide enough assurance. Compromised email or credentials can enable impersonation and payment diversion. — [Radian](https://www.radian.com/insights/Mortgage-Fraud-and-Cybersecurity-Trends-for-2026); [MBA Newslink](https://newslink.mba.org/mba-newslinks/2026/october/mba-newslink-friday-oct-23-2026/mortgage-fraud-and-cybersecurity-trends-for-2026-sponsored-by-radian-guaranty/)
- A vendor claims a 30% year-over-year increase in detected synthetic identity attacks on mortgage applicants. — [deepidv playbook](https://www.deepidv.com/media/playbooks/loan-originator-compliance-playbook-2026) [UNVERIFIED vendor stat]
- FinCEN's Residential Real Estate rule and BSA obligations for mortgage lenders, with litigation status referenced (*Flowers Title*). — [deepidv article](https://www.deepidv.com/media/articles/fincen-residential-mortgage-lenders-originators-2026-status) [vendor; verify status with FinCEN]
- CertifID 2026 State of Wire Fraud: 60% of title professionals report increasing fraud attempts. — [CertifID](https://certifid.com/article/2026-state-of-wire-fraud-report) [vendor]
- NAR, citing FBI figures: Americans lost $275M to real-estate-related fraud in 2025. — [NAR](https://www.nar.realtor/news/real-estate-news/1-in-5-targeted-how-to-prepare-for-rising-scam-threats)
- Fannie/Palantir Crime Detection Unit (May 2025) — see Section 1. — [Scotsman Guide](https://www.scotsmanguide.com/news/fannie-mae-launches-ai-based-fraud-detection-platform-from-palantir/)
- Arch MI recommends combining AI tools with human intuition. — [Arch MI](https://mortgage.archgroup.com/combat-mortgage-fraud-with-ai-powered-tech-and-intuition/)

### Inferences
- The strongest anti-fraud design for a captive lender is to avoid documents altogether:
  - direct-source data (payroll APIs, bank aggregation, IRS transcripts);
  - DU/LPA validation;
  - one cryptographic IDV event at reservation, reused at RON closing through the same identity provider;
  - builder-side identity (the buyer physically walked the model home and signed a contract) as an additional signal.
- New construction carries a lower property-side fraud risk: the property is known, the builder is the seller, and there is no deed-fraud chain. Fraud risk concentrates on borrower identity, income and occupancy (investor buyers posing as owner-occupants are a builder-specific risk, given bulk or investor demand).
- Closing-fund instructions should never travel by email. They should be delivered in-app, with verified-account pull payments (RTP/FedNow request-for-pay) from the account already verified for underwriting.

### Gaps
- No independent (non-vendor) 2025–2026 statistics on deepfake document prevalence in mortgage files.
- FinCEN RRE rule effective status after litigation was not verified from primary sources.

---

## 6. Post-close (AI QC, GSE/Ginnie delivery, servicing retention) and new-construction data integrations (ERP, CO, final inspection, BIM, HERS)

### Takeaway
Primary-source research on AI-driven QC, servicing retention, and builder ERP-to-LOS integrations was thin in this pass. Delivery-side facts:
- eNote delivery is production at all three agencies (Ginnie since June 2024 commingling);
- forward-commitment loans need special delivery codes;
- green MBS eligibility keys on HERS ≤55 (Freddie) and ENERGY STAR (Fannie).

### Cited Findings
- Ginnie eNotes can be commingled with paper since June 2024 and are allowed in PIIT pools (2026). — [Ginnie Appendix V-07](https://www.ginniemae.gov/issuers/program_guidelines/MBSGuideAppendicesLib/Appendix_V-07.pdf); [Gatehouse May 2026](https://www.gatehousedc.com/fha-plus/may-2026)
- Builder forward commitment loans require a delivery identifier code (Fannie/Freddie, 2024). — [Weiner Brodsky Kider](https://www.thewbkfirm.com/industry/freddie-mac-and-fannie-mae-update-requirements-for-builder-forward-commitments)
- Freddie green MBS: HERS ≤55 for new construction from January 2025. — [Freddie Green SF MBS](https://capitalmarkets.freddiemac.com//mbs/green-sfmbs)
- Value acceptance requires SFC 801 and value acceptance + property data requires SFC 774 at delivery. — [Fannie B4-1.4-10](https://selling-guide.fanniemae.com/sel/b4-1.4-10/value-acceptance-appraisal-waiver); [Fannie UAD 3.6 supplement](https://singlefamily.fanniemae.com/media/42571/display)
- Snapdocs/BNY collateral-delivery initiative (May 2026). — [Snapdocs tear sheet](https://siliconvalleyinvestclub.com/companies/snapdocs/tear-sheet.pdf) [third-party]

### Inferences
- **Construction-schedule-driven origination:** builder ERP and scheduling systems (e.g., Hyphen BuildPro/SupplyPro, JD Edwards, Sage, NEWSTAR, Constellation) already emit milestone events: start, frame, drywall, final inspection, CO, close-ready. A captive lender can subscribe to these events to automatically trigger:
  - lock-extension decisions;
  - verification refresh windows;
  - appraisal ordering timed so the "as complete" or completion report lands near the CO;
  - final walk-through photo capture for the completion attestation;
  - closing-disclosure (CD) timing (the TRID 3-business-day rule);
  - RON or hybrid scheduling;
  - title commitment updates.
  These integration patterns are inferred and not documented in the sources pulled.
- **Delivery optimization:** structured flags at delivery can be set automatically from builder and lender data:
  - forward commitment code;
  - green MBS eligibility (HERS from the rater);
  - eNote/eVault status;
  - waiver SFCs.
- AI QC (pre-fund and post-close sampling) on fully data-native files is mostly reconciling sources: AUS data vs verification APIs vs closing documents. This is well suited to automation. No 2025–2026 source with metrics was found.

### Gaps
- No primary sources gathered on:
  - AI-driven QC vendors or results;
  - GSE QC sampling rule changes in 2025–2026;
  - servicing retention data for builder-lender borrowers;
  - specific builder ERP–LOS integrations (Hyphen, BuildPro, JD Edwards, Sage);
  - certificate-of-occupancy data feeds;
  - BIM/digital-twin valuation use.
- These should be treated as design hypotheses, not documented practice.
- Not covered in this pass:
  - Optimal Blue / Polly product specifics;
  - FHA/VA appraisal waiver rules for new construction;
  - VA's 2025–2026 changes;
  - same-day funding statistics;
  - IPEN adoption.
