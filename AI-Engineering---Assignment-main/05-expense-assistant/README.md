# 05. AI Smart Expense Assistant

## Run
From the repository root (needs `GOOGLE_API_KEY`, `GEMINI_MODEL` in `.env`):

```bash
npm run start:05      # http://localhost:3005
npm run demo -- 05    # in a second terminal
```

## Endpoint: `POST /expenses/chat`
Body: `prompt` (non-empty string). Optional bonus: `authorizedExpense: { category, amount }`.

```bash
curl -X POST http://localhost:3005/expenses/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "How much have I spent?"}'
```

| Status | Body | When |
|---|---|---|
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input (the model is not called) |
| 502 | `{"error": "..."}` | AI or search failure, or an empty answer |

## Design notes
- Calculations are plain JavaScript in `finance.js`.
- Four required tools plus `add_expense`. `get_budget_status` also takes an optional `proposedAmount`, as the guide allows.
- `add_expense` writes only if its arguments match `authorizedExpense` in the request body, once per request. This is checked in code, not by the prompt.
- Added expenses are held in memory and reset on restart. Restart before checking the reference totals again.
- There is no user authentication; `authorizedExpense` records consent for one request only.

## Test requests (`requests.json`)
| # | Scenario | Expected |
|---|---|---|
| 1 | Total | INR 13,500 |
| 2 | Food | INR 2,200 |
| 3 | Combined question | Shopping; INR 6,500 |
| 4 | Proposed purchase | Exceeds by INR 1,500 |
| 5 | Advice | Grounded suggestions |
| 6 | Unknown category | No recorded category |
| 7 | Add without authorization (bonus) | Not saved |
| 8 | Add with authorization (bonus) | Saved in memory |
| 9 | Empty prompt | HTTP 400 |

## Screenshots

### Screenshot 1
![Expense assistant screenshot 201](<screenshots/Screenshot (201).png>)

### Screenshot 2
![Expense assistant screenshot 202](<screenshots/Screenshot (202).png>)

### Screenshot 3
![Expense assistant screenshot 203](<screenshots/Screenshot (203).png>)
