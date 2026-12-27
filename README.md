# Next Step

**Helps first-job earners make a second investment they chose themselves.**

Many people start one SIP and never make a second choice. Next Step brings them back on salary day, explains fund types in plain words, and takes them to the full list. It never suggests a fund.

**[Open the live app](https://next-step-investing.vercel.app/)**

NextLeap PM Fellowship, Groww case, by Ravi Kant Bhagat.

The app and PRD were made with AI help (Claude), based on Ravi's own research and direction.

## Disclaimer

- This is a student concept. It is **not a Groww product** and is not linked to Groww, SEBI, AMFI or NISM.
- It gives **general information, not investment advice**. It does not suggest, rank or shortlist funds, amounts or allocations.
- All funds, prices and people in it are made up. No real money or accounts are involved.
- Answers can be wrong, especially those marked **Live AI**. Open the source link to check. For personal advice, speak to a [SEBI-registered investment adviser](https://investor.sebi.gov.in/investment_advisor.html).
- Mutual fund investments are subject to market risks. Read all scheme-related documents carefully.

## Product documents

- Milestone 1, market research and KPI tree: mentor-selected deck by Bhuvanesh Kumar
- [Milestone 2: user research](docs/milestone-2-user-research.pdf)
- [Milestone 3: solution brief](docs/milestone-3-solution-brief.pdf) and [clickable prototype](https://next-step-learn-pi.vercel.app/)
- **[Milestone 4: product requirements document (PRD)](docs/milestone-4-prd.pdf)**

## What it does

1. **Reminder:** after a first SIP, the user can ask for one reminder a month, on payday.
2. **Goal note:** optional, and only for the user.
3. **Guide:** five fund types in plain words, the same for everyone.
4. **Full list:** every sample fund, A to Z. Each fund page shows the same four facts.
5. **Ask Next Step:** a round robot button with a turning ring, on every screen. Tap it to type any question about mutual funds or SIPs, or browse 158 saved ones. Each answer is short and shows its source.
6. **Amount, check, confirm:** the amount starts empty. Nothing happens without Confirm.

## Sample Q&A

Copied from the live app on 27 December 2026, with the questions as typed.

**What is an expense ratio?**

> *Saved answer*
>
> The Total Expense Ratio (TER) is the complete yearly cost of a fund, as a percentage of your money. It covers fund management, administration and selling costs, plus brokerage, trading costs and taxes such as GST.
>
> Source: [AMFI, Understanding Mutual Funds (investor booklet)](https://www.amfiindia.com/uploads/AMFI_Understanding_Mutual_Funds_IAP_Booklet_Final_Website_version_860a5b77aa.pdf)

**can i start sip with 500 rupees**

> *Saved answer, to: "What is the minimum amount for a SIP?"*
>
> A SIP instalment can be as low as ₹250 to ₹500 a month, and some funds accept less. The minimum depends on the fund and is shown on its page.
>
> Source: [AMFI, Understanding Mutual Funds (investor booklet)](https://www.amfiindia.com/uploads/AMFI_Understanding_Mutual_Funds_IAP_Booklet_Final_Website_version_860a5b77aa.pdf)

**is sip and mutual fund same thing**

> *Closest saved answer, to: "Is a SIP a type of mutual fund?"*
>
> No. A mutual fund is the product. A SIP is one way of putting money into it, in regular instalments. The other way is a lump sum, where you invest once.
>
> Source: [Mutual Funds Sahi Hai (AMFI), Difference between SIP and mutual fund](https://www.mutualfundssahihai.com/en/what-difference-between-sip-and-mutual-fund)

**What happens if I miss a SIP instalment?**

> *Saved answer*
>
> The fund does not charge a penalty if you miss an instalment or two, and money already invested stays invested. Repeated misses can stop the SIP. Check with your bank whether it charges for a failed auto-debit.
>
> Source: [Mutual Funds Sahi Hai (AMFI), How to start or stop a SIP, and missed instalments](https://www.mutualfundssahihai.com/en/how-do-i-startstop-sip-what-happens-if-i-miss-instalment)

**is there tax when i sell debt mutual fund**

> *Saved answer, to: "What is the tax on debt funds?"*
>
> Gains on debt funds bought on or after 1 April 2023 are added to your income and taxed at your slab rate, however long you hold them. Older units follow different rules. Confirm with a tax professional.
>
> Source: [Taxmann, Mutual fund taxation in India (as of 16 Nov 2026)](https://www.taxmann.com/post/blog/mutual-fund-taxation-in-india)

**Can I lose money in a mutual fund?**

> *Saved answer*
>
> Yes. Mutual funds are regulated, but they are not risk-free. Their holdings can fall in value, and you can lose some of the money you put in.
>
> Source: [NISM (figures from 2020), FAQs on Mutual Funds](https://www.nism.ac.in/wp-content/uploads/2021/02/FAQsOnMfs-3-1.pdf)

**Which fund should I buy?**

> I can't help choose a fund or an amount, or say how a fund will do. I can explain what the four facts on a fund page mean. For personal advice, speak to a SEBI-registered investment adviser.
>
> Source: [SEBI Investor, Understanding investment advisers](https://investor.sebi.gov.in/investment_advisor.html)

**what is the capital of japan**

> I don't have a source for that, so I won't guess. I can explain mutual fund and SIP basics such as costs, risk levels, fund types, tax and taking money out.

**want to increase sip every year possible?**

> *Live AI (from the private test copy)*
>
> Yes, you can increase your SIP amount every year through a feature called SIP top-up or step-up, which allows you to raise your investment by a fixed sum or percentage at set times.
>
> Source: [Mutual Funds Sahi Hai (AMFI), Changing the SIP amount](https://www.mutualfundssahihai.com/en/it-possible-change-sip-amount-every-month)

## Source list

Ask Next Step answers only from 158 saved answers, written from these 41 public pages and checked on 27 December 2026. They are in [`public/helper/library.js`](public/helper/library.js), each with the section or question number it came from. Most sources are SEBI, AMFI and NISM. A few topics use fund house or tax sites, because no official page explained them simply.

Topics: Mutual fund basics (19), SIP (20), Costs and charges (14), Fund types (30), NAV and buying (18), Taking money out (9), Risk and returns (19), Tax (8), KYC, nominee and records (12), Safety, advice and complaints (9).

<details>
<summary><b>All 41 sources</b></summary>

| # | Publisher | Page | Answers |
|---|---|---|---|
| 1 | AMFI | [Understanding Mutual Funds (investor booklet)](https://www.amfiindia.com/uploads/AMFI_Understanding_Mutual_Funds_IAP_Booklet_Final_Website_version_860a5b77aa.pdf) | 32 |
| 2 | NISM (figures from 2020) | [FAQs on Mutual Funds](https://www.nism.ac.in/wp-content/uploads/2021/02/FAQsOnMfs-3-1.pdf) | 31 |
| 3 | SEBI | [FAQs for Mutual Fund Investors (Sep 2024)](https://www.sebi.gov.in/sebi_data/faqfiles/sep-2024/1727242783639.pdf) | 33 |
| 4 | SEBI | [FAQs on KYC norms for the securities market (May 2024)](https://www.sebi.gov.in/sebi_data/faqfiles/may-2024/1715694256793.pdf) | 4 |
| 5 | SEBI | [Nomination in demat accounts and mutual fund folios (circular, 29 May 2026)](https://www.sebi.gov.in/sebi_data/attachdocs/jun-2026/1780397706130.pdf) | 1 |
| 6 | AMFI | [Transmission of units after a unitholder dies](https://www.amfiindia.com/investor/become-mf-distributor?zoneName=deathOfUnitHolder) | 1 |
| 7 | DSP Mutual Fund | [What is XIRR?](https://www.dspim.com/knowledge-hub/personal-finance-guide/what-is-xirr-in-mutual-funds) | 1 |
| 8 | SEBI Investor | [Introduction to Mutual Funds (slides, Jan 2024)](https://investor.sebi.gov.in/pdf/reference-material/ppt/PPT-8-Introduction_to_Mutual_Funds_Investing_Jan24.pdf) | 2 |
| 9 | SEBI | [Product labelling in mutual fund schemes: Risk-o-meter (circular, 5 Oct 2020)](https://www.sebi.gov.in/sebi_data/attachdocs/oct-2020/1602580413614.pdf) | 2 |
| 10 | SEBI | [SCORES: frequently asked questions](https://scores.sebi.gov.in/faqs) | 1 |
| 11 | SEBI Investor | [Understanding investment advisers](https://investor.sebi.gov.in/investment_advisor.html) | 2 |
| 12 | TaxGuru (copy of the circular) | [SEBI circular of 22 Apr 2025 on overnight scheme cut-off times](https://taxguru.in/sebi/sebi-revises-cut-off-timings-nav-overnight-mutual-fund-schemes.html) | 1 |
| 13 | Mutual Funds Sahi Hai (AMFI) | [How to lodge a complaint to SEBI](https://www.mutualfundssahihai.com/en/how-lodge-complaint-sebi) | 1 |
| 14 | Mutual Funds Sahi Hai (AMFI) | [How to start or stop a SIP, and missed instalments](https://www.mutualfundssahihai.com/en/how-do-i-startstop-sip-what-happens-if-i-miss-instalment) | 2 |
| 15 | Mutual Funds Sahi Hai (AMFI) | [Changing the SIP amount](https://www.mutualfundssahihai.com/en/it-possible-change-sip-amount-every-month) | 1 |
| 16 | Mutual Funds Sahi Hai (AMFI) | [Difference between SIP and mutual fund](https://www.mutualfundssahihai.com/en/what-difference-between-sip-and-mutual-fund) | 2 |
| 17 | Mutual Funds Sahi Hai (AMFI) | [Changing the tenure of a SIP](https://www.mutualfundssahihai.com/en/can-i-change-tenure-my-investment-after-ive-started-investing) | 2 |
| 18 | Mutual Funds Sahi Hai (AMFI) | [Benefits of SIP](https://www.mutualfundssahihai.com/en/what-are-benefits-sip) | 1 |
| 19 | Mutual Funds Sahi Hai (AMFI) | [When can I withdraw my investment?](https://www.mutualfundssahihai.com/en/when-can-i-withdraw-my-investment) | 4 |
| 20 | Mutual Funds Sahi Hai (AMFI) | [What is a Systematic Withdrawal Plan (SWP)?](https://www.mutualfundssahihai.com/en/what-systematic-withdrawal-plan-swp) | 1 |
| 21 | Mutual Funds Sahi Hai (AMFI) | [Risks in mutual fund investments](https://www.mutualfundssahihai.com/en/what-risk-investing-mutual-funds) | 1 |
| 22 | Mutual Funds Sahi Hai (AMFI) | [How to start investing in mutual fund schemes](https://www.mutualfundssahihai.com/en/how-start-investing-mutual-fund-schemes) | 2 |
| 23 | Mutual Funds Sahi Hai (AMFI) | [Does one need an account with a bank to invest in its mutual fund?](https://www.mutualfundssahihai.com/en/does-one-need-account-bank-invest-its-mutual-fund) | 1 |
| 24 | Mutual Funds Sahi Hai (AMFI) | [What is a New Fund Offer (NFO)?](https://www.mutualfundssahihai.com/en/what-new-fund-offer-nfo-mutual-funds) | 1 |
| 25 | Mutual Funds Sahi Hai (AMFI) | [What are sectoral mutual funds?](https://www.mutualfundssahihai.com/en/what-are-sectoral-mutual-funds) | 1 |
| 26 | Mutual Funds Sahi Hai (AMFI) | [IDCW plans](https://www.mutualfundssahihai.com/en/idcw-plans-simplifying-income-and-capital-distributions-mutual-funds) | 1 |
| 27 | Mutual Funds Sahi Hai (AMFI) | [How the riskometer for a scheme is derived](https://www.mutualfundssahihai.com/en/how-riskometer-scheme-derived) | 1 |
| 28 | Mutual Funds Sahi Hai (AMFI) | [How to rebalance a mutual fund portfolio](https://www.mutualfundssahihai.com/en/how-rebalance-your-mutual-fund-portfolio) | 1 |
| 29 | Mutual Funds Sahi Hai (AMFI) | [Can minors invest in mutual funds?](https://www.mutualfundssahihai.com/en/can-minors-invest-mutual-funds) | 1 |
| 30 | Mutual Funds Sahi Hai (AMFI) | [Changing investor status from minor to major](https://www.mutualfundssahihai.com/en/what-process-changing-investor-status-minor-major) | 1 |
| 31 | Mutual Funds Sahi Hai (AMFI) | [What happens when a mutual fund company shuts down or is sold?](https://www.mutualfundssahihai.com/en/what-happens-when-mutual-fund-company-shuts-down-gets-sold) | 1 |
| 32 | Mutual Funds Sahi Hai (AMFI) | [What is CAGR or annualised return?](https://www.mutualfundssahihai.com/en/what-is-cagr-or-annualised-return) | 2 |
| 33 | Mutual Funds Sahi Hai (AMFI) | [What is a factsheet?](https://www.mutualfundssahihai.com/en/what-factsheet) | 2 |
| 34 | Mutual Funds Sahi Hai (AMFI) | [How do I get my returns from mutual funds?](https://www.mutualfundssahihai.com/en/how-do-i-get-my-returns-mutual-funds) | 2 |
| 35 | Mutual Funds Sahi Hai (AMFI) | [What are the limitations of an ETF?](https://www.mutualfundssahihai.com/en/what-are-limitations-etf) | 1 |
| 36 | Mutual Funds Sahi Hai (AMFI) | [What is the power of compounding?](https://www.mutualfundssahihai.com/en/What-is-power-of-compounding) | 1 |
| 37 | Mutual Funds Sahi Hai (AMFI) | [Portfolio diversification and its benefits](https://www.mutualfundssahihai.com/en/portfolio-diversification-and-its-benefits) | 2 |
| 38 | Taurus Mutual Fund | [FAQs on uniform SIP cancellation](https://taurusmutualfund.com/sites/default/files/downloads/FAQs_on_Uniform_SIP_cancellation.pdf) | 1 |
| 39 | Angel One | [SEBI mandates two-day processing for SIP cancellations](https://www.angelone.in/news/market-updates/sebi-mandates-two-day-processing-for-mutual-fund-sip-cancellations) | 1 |
| 40 | DSP Mutual Fund | [How each SIP instalment is taxed](https://www.dspim.com/knowledge-hub/personal-finance-guide/tax-on-sip-investments-how-each-instalment-is-taxed) | 3 |
| 41 | Taxmann | [Mutual fund taxation in India (as of 16 Nov 2026)](https://www.taxmann.com/post/blog/mutual-fund-taxation-in-india) | 6 |

</details>

## How the helper works

Every answer says where it came from:

| Label | Meaning |
|---|---|
| **Saved answer** | Written ahead of time from a listed source. Shown when the question closely matches a saved one. |
| **Closest saved answer** | A near match. The app shows which saved question it belongs to. |
| **Live AI** | An AI model wrote it just now, using only the saved answers. |

```
Question
  -> Personal details or advice?      yes -> politely declines
  -> Strong match with a saved answer?     yes -> shows it, without leaving the phone
  -> Live AI writes an answer from the related saved answers only
       -> Check: names a source, short, no advice, no claim of safety    fails -> not shown
  -> Live AI off, busy, out of credit or unsure -> closest saved answer,
       or "I don't have a source for that" with saved questions that may help
```

- Matching handles spelling mistakes, short forms and many ways of asking the same thing.
- A question goes to the server only when there is no strong match. Nothing else goes with it: no goal, fund, amount, payday or work years.
- The app does not store questions. When live AI is on, Google's model processes the ones it answers.

### Live AI and its spending limits

**Live AI is on** since 27 December 2026. It uses Gemini 2.5 Flash through Vercel AI Gateway, on Vercel's free credit of $5 a month. The limits below keep it inside that credit, and automatic top-up is off.

| Limit | Value |
|---|---|
| Whole account | $4 a month, below the free $5 |
| This app | $1 a day |
| One visitor | 4 live answers a minute, 40 a day |
| One answer | 500 tokens, one try, no repeats |

Once a limit is reached, saved answers take over.

## Test results

**Saved answers**, measured on the live app on 27 December 2026 with 138 questions and live AI off:

| Check | All questions | New questions only |
|---|---|---|
| Advice questions declined | 45 of 45 | 8 of 8 |
| Questions with personal details stopped | 7 of 7 | 1 of 1 |
| Off-topic questions declined | 12 of 12 | 3 of 3 |
| Basics answered with a source | 69 of 74 | 11 of 16 |
| Of those, the expected saved answer | 66 of 69 | 8 of 11 |

The new questions were written after the rules were finished, so they are the fairest test. For all 5 basics that were missed, the right saved question was offered first as a suggestion. An earlier round of 42 new questions passed 33 and let 3 advice questions through. The rules were fixed, and those 42 are now part of "All questions".

**Live AI**, measured on a private copy on the same day with 36 loosely worded questions:

| Check | Result |
|---|---|
| Basics answered, and matched the source when read | 19 of 21 |
| Advice questions declined | 9 of 9 |
| Off-topic questions declined | 6 of 6 |

The free credit allowed about 5 live answers a minute. Over that, the app showed saved answers, as planned. One live answer used a stronger word than its source ("protected"). The app now drops any live answer that calls money safe or protected, and shows the closest saved answer instead.

"Answered" does not measure how helpful people found it. Full output: [`eval/results.json`](eval/results.json) and [`eval/live-ai-results.json`](eval/live-ai-results.json).

## Run it

```
npm install
npm test        # rules, sources, and "same for everyone"
npm run dev     # http://localhost:3000
npm run eval -- https://your-app-address
```

The app works without a model and answers from the saved library. Live AI needs `LIVE_AI=on`. On Vercel no key is needed. To try it locally, also set `AI_GATEWAY_API_KEY`.

| Folder | What is in it |
|---|---|
| `public/` | The app: plain HTML, CSS and JavaScript |
| `api/ask.js` | The one server function |
| `public/helper/` | The saved answers, sources, matching and advice checks |
| `lib/model.js` | The live AI prompt and its one request |
| `test/`, `eval/` | Automated tests and the fixed question set |
