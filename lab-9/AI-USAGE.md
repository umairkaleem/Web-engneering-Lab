# AI Usage Declaration

## Lab 08 — API Design and JSON APIs

- **Generated with AI assistance:** Initial draft of the API Route Handler, JSON storage helper, API notes, and request-test commands.
- **Reviewed:** HTTP methods and status codes, query parsing, offset and cursor pagination, body validation, idempotency replay/conflict behavior, response shape, and storage separation from Lab 7.
- **Rejected or changed:** The API uses a separate `data/api-feedback.json` file rather than changing Lab 7's `data/feedback.json` format, to avoid breaking the existing page. The process-local Map is used only because the lab permits it; its limitations are documented.
- **Student verification:** TODO — run the tests, inspect the actual responses, review the code, and record any changes made.
