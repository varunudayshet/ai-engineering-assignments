# 03. AI Career Research Assistant

## Run
From the repository root (needs `GOOGLE_API_KEY`, `GEMINI_MODEL`, `TAVILY_API_KEY` in `.env`):

```bash
npm run start:03      # http://localhost:3003
npm run demo -- 03    # in a second terminal
```

## Endpoint: `POST /career/analyze`
Body: `targetRole`, `experienceLevel`, `location` (strings), `currentSkills` (array of strings, may be empty). Optional bonus: `weeksAvailable` (whole number 1-52, default 4).

```bash
curl -X POST http://localhost:3003/career/analyze \
  -H "Content-Type: application/json" \
  -d '{"targetRole": "Backend Developer", "currentSkills": ["JavaScript", "Node.js", "Express", "MongoDB"], "experienceLevel": "Fresher", "location": "India"}'
```

| Status | Body | When |
|---|---|---|
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input (the model is not called) |
| 502 | `{"error": "..."}` | AI or search failure, or an empty answer |

## Design notes
- `createAgent()` with `TavilySearch`.
- Grounding is also enforced in code: if no search succeeded, the API returns 502 with a clear explanation; URLs that search did not return are removed; retrieved URLs are appended if the answer cites none.
- Limit: a retrieved URL does not prove the page supports the claim. Open a few links and check.
- To demonstrate search failure, set `TAVILY_API_KEY=invalid` and restart.

## Test requests (`requests.json`)
| # | Scenario | Expected |
|---|---|---|
| 1 | Backend with Node.js | Backend roadmap with sources |
| 2 | Frontend with React | Frontend roadmap |
| 3 | AI Engineer beginner | Beginner-friendly plan |
| 4 | Different location | Location-specific research |
| 5 | Eight weeks (bonus) | Eight-week roadmap |
| 6 | Missing target role | HTTP 400 |

## Screenshots

### Screenshot 1
![Career research screenshot 187](<screenshots/Screenshot (187).png>)

### Screenshot 2
![Career research screenshot 188](<screenshots/Screenshot (188).png>)

### Screenshot 3
![Career research screenshot 189](<screenshots/Screenshot (189).png>)

### Screenshot 4
![Career research screenshot 190](<screenshots/Screenshot (190).png>)

### Screenshot 5
![Career research screenshot 191](<screenshots/Screenshot (191).png>)

### Screenshot 6
![Career research screenshot 192](<screenshots/Screenshot (192).png>)

### Screenshot 7
![Career research screenshot 193](<screenshots/Screenshot (193).png>)

### Screenshot 8
![Career research screenshot 194](<screenshots/Screenshot (194).png>)

### Screenshot 9
![Career research screenshot 195](<screenshots/Screenshot (195).png>)

### Screenshot 10
![Career research screenshot 196](<screenshots/Screenshot (196).png>)

### Screenshot 11
![Career research screenshot 197](<screenshots/Screenshot (197).png>)

### Screenshot 12
![Career research screenshot 198](<screenshots/Screenshot (198).png>)
