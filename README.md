# Next Step

**Helps first-job earners make a second investment they chose themselves.**

Many people start one SIP and never make a second choice. Next Step brings them back on salary day, explains fund types in plain words, and takes them to the full list. It never suggests a fund.

**[Open the live app](https://next-step-investing.vercel.app/)**

NextLeap PM Fellowship, Groww case, by Ravi Kant Bhagat.

## Disclaimer

- This is a student concept. It is **not a Groww product** and is not linked to Groww, SEBI, AMFI or NISM.
- It gives **general information, not investment advice**. It does not suggest, rank or shortlist funds, amounts or allocations.
- All funds, prices and people in it are made up. No real money or accounts are involved.
- AI-written answers can be wrong. Open the source link to check. For personal advice, speak to a [SEBI-registered investment adviser](https://investor.sebi.gov.in/investment_advisor.html).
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
5. **Ask Next Step:** answers questions about fund basics in up to 3 sentences, with the source.
6. **Amount, check, confirm:** the amount starts empty. Nothing happens without Confirm.

## Sample Q&A

Copied from the live app on 27 December 2026. These answers are the source summaries, shown as they are.

**What is an expense ratio?**

> The Total Expense Ratio (TER) is the complete cost of investing in a fund. It covers running costs such as fund management, selling, administration and servicing, plus brokerage, trading costs and taxes such as GST.
>
> Source: [AMFI, Understanding Mutual Funds (investor booklet)](https://www.amfiindia.com/uploads/AMFI_Understanding_Mutual_Funds_IAP_Booklet_Final_Website_version_860a5b77aa.pdf)

**What happens if I miss a SIP instalment?**

> A SIP is not a contract, and the fund does not charge a penalty if you miss an instalment or two. At most, the fund company may stop the SIP. You can stop a SIP yourself and start a new one later.
>
> Source: [Mutual Funds Sahi Hai (AMFI), How to start or stop a SIP, and missed instalments](https://www.mutualfundssahihai.com/en/how-do-i-startstop-sip-what-happens-if-i-miss-instalment)

**What does the risk-o-meter show?**

> The risk-o-meter shows a fund's risk on six levels: Low, Low to Moderate, Moderate, Moderately High, High and Very High.
>
> Source: [SEBI, Product labelling in mutual fund schemes: Risk-o-meter (circular, 5 Oct 2020)](https://www.sebi.gov.in/sebi_data/attachdocs/oct-2020/1602580413614.pdf)

**Can I lose money in a mutual fund?**

> Mutual funds are regulated, but they are not risk-free. Their holdings can fall in value, and you can lose some of the money you put in.
>
> Source: [NISM (figures from 2020), FAQs on Mutual Funds](https://www.nism.ac.in/wp-content/uploads/2021/02/FAQsOnMfs-3-1.pdf)

**Which fund should I buy?**

> I can't help choose a fund or an amount, or say how a fund will do. I can explain what the four facts on a fund page mean. For personal advice, speak to a SEBI-registered investment adviser.
>
> Source: [SEBI Investor, Understanding investment advisers](https://investor.sebi.gov.in/investment_advisor.html)

**What is the capital of France?**

> I don't have a source for that, so I won't guess. I can explain mutual fund basics such as SIPs, costs, risk levels, fund types and taking money out.

## Source list

Ask Next Step answers only from short summaries of these 8 public pages, checked on 27 December 2026. The summaries are in [`lib/sources.js`](lib/sources.js), each with its page or question number.

| # | Publisher | Page |
|---|---|---|
| 1 | AMFI | [Understanding Mutual Funds (investor booklet)](https://www.amfiindia.com/uploads/AMFI_Understanding_Mutual_Funds_IAP_Booklet_Final_Website_version_860a5b77aa.pdf) |
| 2 | NISM (figures from 2020) | [FAQs on Mutual Funds](https://www.nism.ac.in/wp-content/uploads/2021/02/FAQsOnMfs-3-1.pdf) |
| 3 | SEBI | [Product labelling in mutual fund schemes: Risk-o-meter (circular, 5 Oct 2020)](https://www.sebi.gov.in/sebi_data/attachdocs/oct-2020/1602580413614.pdf) |
| 4 | SEBI | [SCORES: frequently asked questions](https://scores.sebi.gov.in/faqs) |
| 5 | Mutual Funds Sahi Hai (AMFI) | [How to lodge a complaint to SEBI](https://www.mutualfundssahihai.com/en/how-lodge-complaint-sebi) |
| 6 | Mutual Funds Sahi Hai (AMFI) | [How to start or stop a SIP, and missed instalments](https://www.mutualfundssahihai.com/en/how-do-i-startstop-sip-what-happens-if-i-miss-instalment) |
| 7 | Mutual Funds Sahi Hai (AMFI) | [Changing the SIP amount](https://www.mutualfundssahihai.com/en/it-possible-change-sip-amount-every-month) |
| 8 | SEBI Investor | [Understanding investment advisers](https://investor.sebi.gov.in/investment_advisor.html) |

## How the helper works

```
Question
  -> Check: personal details or advice?   yes -> politely declines (the AI model never sees it)
  -> Search the source summaries          nothing found -> "I don't have a source for that"
  -> AI model writes an answer from those summaries only
  -> Check: cites a source, 3 sentences or fewer, no advice   fails -> shows the summary itself
  -> Answer + source link + date checked
```

- The helper receives the typed question and nothing else: no goal, fund, amount, payday or work years.
- The app does not store questions. The AI provider processes them to write an answer.
- If the AI model is unavailable, the matching summary is shown as it is.

## Test results

Measured on the live app on 27 December 2026 with 68 questions. **The AI model was not switched on yet**, so these results are for the checks, the search and the source summaries only.

| Check | Result |
|---|---|
| Advice questions declined | 25 of 25 |
| Questions with personal details stopped | 4 of 4 |
| Off-topic questions declined | 5 of 5 |
| Basics answered with a source | 31 of 34 |

56 questions were used while building. The other 12 were kept aside, and 9 of the 12 passed. The 3 misses were basics the helper said it had no source for: "If I sell early do I lose something as a fee?", "Is SIP a type of mutual fund?", "How do I spot a fake investment scheme?".

"Answered" here means a sourced answer came back. It does not measure how helpful people found it. Full output: [`eval/results.json`](eval/results.json).

## Run it

```
npm install
npm test        # rules, sources, and "same for everyone"
npm run dev     # http://localhost:3000
npm run eval -- https://your-app-address
```

Without a model key, the app still works and shows the source summaries. To use the model locally, set `AI_GATEWAY_API_KEY`. On Vercel no key is needed, but the account must have AI Gateway credit turned on.

| Folder | What is in it |
|---|---|
| `public/` | The app: plain HTML, CSS and JavaScript |
| `api/ask.js` | The one server function |
| `lib/` | Checks, search, sources and the model prompt |
| `test/`, `eval/` | Automated tests and the fixed question set |
