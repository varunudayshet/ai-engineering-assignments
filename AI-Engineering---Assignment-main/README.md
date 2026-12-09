# AI Engineering: Week 1 Assignments

Six independent Express backends, progressing from a single SDK call to a multi-tool agent.

| # | Application | Endpoint | Port |
|---|---|---|---|
| 01 | [AI Customer Support Assistant](01-customer-support/) | `POST /support/reply` | 3001 |
| 02 | [AI Interview Feedback System](02-interview-evaluator/) | `POST /interview/evaluate` | 3002 |
| 03 | [AI Career Research Assistant](03-career-research/) | `POST /career/analyze` | 3003 |
| 04 | [AI University Helpdesk Agent](04-university-helpdesk/) | `POST /helpdesk/chat` | 3004 |
| 05 | [AI Smart Expense Assistant](05-expense-assistant/) | `POST /expenses/chat` | 3005 |
| 06 | [AI Shopping Advisor and Market Comparison Agent](06-shopping-advisor/) | `POST /shopping/chat` | 3006 |

## Setup
Requires **Node.js 22 or newer**.

```bash
npm install
cp .env.example .env     # Windows: copy .env.example .env
```

Fill in `.env`:
- `GOOGLE_API_KEY`: all assignments
- `GEMINI_MODEL`: any Gemini model your key can use that supports tool calling
- `TAVILY_API_KEY`: assignments 03 and 06

## Run
```bash
npm run start:01           # 01 to 06
npm run demo -- 01         # second terminal: send the sample requests
npm run demo -- 01 2       # send only request 2
npm test                   # offline tests; no API keys or network calls to AI services
```

## Layout
```
shared/      validation, HTTP handling, model setup, agent helpers, URL grounding
01-.. 06-..  one folder per assignment: server.js, logic, README, requests.json, screenshots/
tests/       automated tests with fake models and a faked search API
scripts/     demo request runner
```

## What the automated tests cover
Validation (400), upstream failures (502), business-rule reference values, tool schemas,
agent tool execution and response extraction, and URL grounding. They use fake models, so they
do **not** measure the quality of real Gemini answers. Check that with `npm run demo`.

## Dependency versions
Versions are pinned in `package.json`. If your class uses different ones, re-run `npm test` after changing them.
