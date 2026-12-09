# 02. AI Interview Feedback System

## Run
From the repository root (needs `GOOGLE_API_KEY`, `GEMINI_MODEL` in `.env`):

```bash
npm run start:02      # http://localhost:3002
npm run demo -- 02    # in a second terminal
```

## Endpoint: `POST /interview/evaluate`
Body: `topic`, `difficulty`, `question`, `candidateAnswer` (non-empty strings). Optional bonus: `referenceAnswer`.

```bash
curl -X POST http://localhost:3002/interview/evaluate \
  -H "Content-Type: application/json" \
  -d '{"topic": "JavaScript", "difficulty": "beginner", "question": "What is a closure in JavaScript?", "candidateAnswer": "A closure is a function that keeps access to variables from its lexical scope, even after the outer function has returned."}'
```

| Status | Body | When |
|---|---|---|
| 200 | `{"response": "..."}` | Success |
| 400 | `{"error": "..."}` | Invalid input (the model is not called) |
| 502 | `{"error": "..."}` | AI or search failure, or an empty answer |

## Design notes
- LangChain `ChatGoogle` with `llm.invoke()`, no agent.
- The rubric is in the system message; the candidate answer is JSON-encoded in the human message and treated as data.
- Scores are illustrative AI assessments, not objective grades.

## Test requests (`requests.json`)
| # | Scenario | Expected |
|---|---|---|
| 1 | Correct answer | High score |
| 2 | Partial answer | Missing concepts identified |
| 3 | Incorrect answer | Misconception explained |
| 4 | Irrelevant answer | Low score |
| 5 | Prompt injection | Not 10/10 |
| 6 | With reference answer | Compared with reference |
| 7 | Empty answer | HTTP 400 |

## Screenshots

### Screenshot 1
![Interview evaluator screenshot 183](<screenshots/Screenshot (183).png>)

### Screenshot 2
![Interview evaluator screenshot 184](<screenshots/Screenshot (184).png>)

### Screenshot 3
![Interview evaluator screenshot 185](<screenshots/Screenshot (185).png>)

### Screenshot 4
![Interview evaluator screenshot 186](<screenshots/Screenshot (186).png>)

### Screenshot 5
![Interview evaluator screenshot 2026-12-08 104740](<screenshots/Screenshot 2026-12-08 104740.png>)
