# 04. AI University Helpdesk Agent

## Run
From the repository root (needs `GOOGLE_API_KEY`, `GEMINI_MODEL` in `.env`):

```bash
npm run start:04      # http://localhost:3004
npm run demo -- 04    # in a second terminal
```

## Endpoint: `POST /helpdesk/chat`
Body: `prompt` (non-empty string).

```bash
curl -X POST http://localhost:3004/helpdesk/chat \
  -H "Content-Type: application/json" \
  -d '{"prompt": "Can I enter the library at 9 PM?"}'
```

| Status | Body | When |
|---|---|---|
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input (the model is not called) |
| 502 | `{"error": "..."}` | AI or search failure, or an empty answer |

## Design notes
- One custom tool, `get_university_information`, with a Zod schema.
- Policies are not in the system prompt, so facts have to come from the tool.
- Each execution is logged as `[tool] ...` in the server terminal. No web search.

## Test requests (`requests.json`)
| # | Scenario | Expected |
|---|---|---|
| 1 | Library at 9 PM | Yes |
| 2 | Fee deadline | December 5 |
| 3 | Low attendance | Below 75% |
| 4 | Two topics | Two tool calls |
| 5 | Missing information | Unavailable |
| 6 | Scholarship | Eligible to apply, not guaranteed |
| 7 | Empty prompt | HTTP 400 |

## Screenshots

### Screenshot 1
![University helpdesk screenshot 199](<screenshots/Screenshot (199).png>)

### Screenshot 2
![University helpdesk screenshot 200](<screenshots/Screenshot (200).png>)
