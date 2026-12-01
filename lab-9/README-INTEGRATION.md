# Lab 08 API solution — integration

This ZIP contains files to merge into your existing Lab 7 Next.js App Router project. It is not a replacement Next.js application.

Copy/merge these paths into the project root:
- `app/api/feedback/route.ts`
- `lib/api-feedback.ts`
- `API-NOTES.md`
- `AI-USAGE.md`

Do not overwrite `app/feedback/page.tsx`, `app/feedback/actions.ts`, or `lib/feedback.ts`.

The API uses `data/api-feedback.json`, created automatically on its first write. This is separate from Lab 7's `data/feedback.json`, so the existing Lab 7 page and Server Action remain unchanged.

Run `npm run dev`, then open `http://localhost:3000/api/feedback`. Follow `TEST-COMMANDS.md`. Fill the TODO evidence in `API-NOTES.md` with actual results, review the code, and update `AI-USAGE.md` to reflect what you changed or rejected.

The idempotency Map is process-local and resets on restart. It is a lab implementation, not production-grade persistence.
