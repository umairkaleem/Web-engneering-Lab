# API Notes — Lab 08

## Resource contract
- Collection URL: `/api/feedback`
- Item: `{ "id": 123, "name": "Ava", "message": "Helpful session" }`
- GET reads the collection and must not change data.
- POST creates a collection member and requires `Idempotency-Key`.
- Do not return filesystem paths or internal idempotency data.

## Status codes
| Status | Meaning |
|---|---|
| 200 | Successful GET |
| 201 | Created; an identical retry replays the original result |
| 400 | Malformed JSON, invalid query syntax, or missing/invalid key |
| 422 | Well-formed JSON with invalid fields |
| 409 | Same idempotency key reused with different normalized input |

Error shape:
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Name is required."
  }
}
```

## Why POST and GET?
POST creates a new member of the feedback collection. GET is read-only because clients, browsers, caches, and automated tools may repeat GET requests; reading must not create or modify feedback.

## Pagination comparison
**Offset:** `/api/feedback?limit=2&offset=0`. Returns newest first. If a new item is inserted between page requests, positions shift and a later page can repeat or skip an item.

**Cursor:** `/api/feedback?limit=2&after=123`. Returns IDs greater than `after`, ordered ascending. Existing IDs do not shift when a new record is inserted. This lab uses increasing numeric IDs as a simple forward cursor. The API rejects requests containing both `after` and `offset`.

## Storage choice
The API stores its records separately in `data/api-feedback.json`. The Lab 7 `data/feedback.json`, Server Action, and Feedback page are not changed, so the existing Lab 7 feedback remains readable. The API contract does not depend on this storage choice and can later use a relational database.

Public API records contain only `id`, `name`, and `message`. Idempotency keys and normalized requests are kept in a process-local Map and are never returned.

## Idempotency
- New key: create one item and return 201.
- Same key + same trimmed name/message: return the original item with `Idempotency-Replayed: true`; do not insert another item.
- Same key + different normalized input: return 409.
- Key: 1–100 visible ASCII characters.

The Map is lost on process restart and is not shared by multiple server instances. The implementation is suitable only for this lab. Production needs a durable shared idempotency store, a unique constraint on the key, and an atomic database transaction that records the key and creates the feedback item together. A process-local lock cannot coordinate separate instances.

## Actual request/response evidence
Fill this table with the results you personally observe. Do not leave expected values as if they were tested.

| Test | Expected | Observed status / response |
|---|---|---|
| GET `/api/feedback` | 200 | TODO |
| GET `?limit=1&offset=0` | 200 | TODO |
| GET `?limit=51` | 400 | TODO |
| First POST | 201 | TODO |
| Identical POST retry | 201 + `Idempotency-Replayed: true` | TODO |
| Same key, different message | 409 | TODO |
| Malformed JSON | 400 | TODO |
| Empty name | 422 | TODO |
| Message over 1000 chars | 422 | TODO |
| Missing key | 400 | TODO |
| Cursor GET | 200 | TODO |
| Existing Lab 7 Feedback page | Still works | TODO |

## Validation commands and outcomes
- `npm run build` — TODO
- `npm start` — TODO
- GET / POST curl checks — TODO
