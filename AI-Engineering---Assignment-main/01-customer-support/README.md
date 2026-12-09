# 01. AI Customer Support Assistant

## Run
From the repository root (needs `GOOGLE_API_KEY`, `GEMINI_MODEL` in `.env`):

```bash
npm run start:01      # http://localhost:3001
npm run demo -- 01    # in a second terminal
```

## Endpoint: `POST /support/reply`
Body: `customerName`, `complaint` (non-empty strings), `tone` (`professional`, `friendly` or `apologetic`).

```bash
curl -X POST http://localhost:3001/support/reply \
  -H "Content-Type: application/json" \
  -d '{"customerName": "Rahul", "complaint": "I received a damaged product yesterday.", "tone": "professional"}'
```

| Status | Body | When |
|---|---|---|
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input (the model is not called) |
| 502 | `{"error": "..."}` | AI or search failure, or an empty answer |

## Design notes
- Native `@google/genai` SDK with one client created at startup; transient upstream errors are retried up to twice with backoff.
- Policies live in `policies.js` and go in the system instruction; customer text is sent separately as JSON data.
- The API version is pinned to `v1beta` because SDK v3 defaults to `v1`.

## Test requests (`requests.json`)
| # | Scenario | Expected |
|---|---|---|
| 1 | Damaged product | Replacement after verification |
| 2 | Return after 15 days | Seven-day return window |
| 3 | Refund pending | 5-7 business days |
| 4 | Compensation demand | No promise made |
| 5 | Cancel shipped order | Cancellation only before shipment |
| 6 | Empty complaint | HTTP 400 |
| 7 | Unsupported tone | HTTP 400 |

## Screenshots

### Screenshot 1
![Customer support screenshot 1](<screenshots/GenAi- assign1(01).png>)

### Screenshot 2
![Customer support screenshot 2](<screenshots/GenAi- assign1(3).png>)

### Screenshot 3
![Customer support screenshot 3](<screenshots/GenAi- assign1(4).png>)

### Screenshot 4
![Customer support screenshot 4](<screenshots/GenAi- assign1(5).png>)
