# 06. AI Shopping Advisor and Market Comparison Agent

## Run
From the repository root (needs `GOOGLE_API_KEY`, `GEMINI_MODEL`, `TAVILY_API_KEY` in `.env`):

```bash
npm run start:06      # http://localhost:3006
npm run demo -- 06    # in a second terminal
```

## Endpoint: `POST /shopping/chat`
Body: `prompt` (non-empty string).

```bash
curl -X POST http://localhost:3006/shopping/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "What is the price of MacBook Air?"}'
```

| Status | Body | When |
|---|---|---|
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input (the model is not called) |
| 502 | `{"error": "..."}` | AI or search failure, or an empty answer |

## Design notes
- Three required custom tools (`search_product`, `filter_products`, `check_stock`), the bonus `calculate_bundle`, and Tavily.
- Filtering and totals are plain JavaScript; `maxPrice` is inclusive.
- URLs not returned by search are removed, and search failures are disclosed.
- Tool selection and stock wording are decided by the model, so check the terminal logs when testing.

## Test requests (`requests.json`)
| # | Scenario | Expected |
|---|---|---|
| 1 | Price lookup | INR 90,000 |
| 2 | Budget filter | Lenovo, ASUS, Dell with stock |
| 3 | Stock | Out of stock |
| 4 | Recommendation | ASUS Vivobook |
| 5 | Online comparison | Store tool + Tavily, sources |
| 6 | Bundle | calculate_bundle used |
| 7 | General knowledge | No tools |
| 8 | Empty prompt | HTTP 400 |

## Screenshots

### Screenshot 1
![Shopping advisor screenshot 204](<screenshots/Screenshot (204).png>)

### Screenshot 2
![Shopping advisor screenshot 206](<screenshots/Screenshot (206).png>)

### Screenshot 3
![Shopping advisor screenshot 207](<screenshots/Screenshot (207).png>)

### Screenshot 4
![Shopping advisor screenshot 208](<screenshots/Screenshot (208).png>)
