import { NextRequest, NextResponse } from "next/server";
import { createFeedback, getFeedback, type FeedbackInput } from "@/lib/api-feedback";

function fail(status: number, code: string, message: string) {
  return NextResponse.json({ error: { code, message } }, { status });
}

function nonNegativeInteger(raw: string | null, fallback: number) {
  if (raw === null) return { value: fallback, valid: true };
  if (!/^(0|[1-9]\d*)$/.test(raw)) return { value: fallback, valid: false };
  const value = Number(raw);
  return { value, valid: Number.isSafeInteger(value) };
}

function positiveInteger(raw: string | null) {
  if (raw === null || !/^[1-9]\d*$/.test(raw)) return null;
  const value = Number(raw);
  return Number.isSafeInteger(value) ? value : null;
}

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limitResult = nonNegativeInteger(params.get("limit"), 10);
  const offsetResult = nonNegativeInteger(params.get("offset"), 0);

  if (!limitResult.valid || !offsetResult.valid) {
    return fail(400, "INVALID_QUERY", "limit and offset must be non-negative whole numbers.");
  }

  const limit = limitResult.value;
  const offset = offsetResult.value;
  if (limit < 1 || limit > 50) {
    return fail(400, "INVALID_LIMIT", "limit must be between 1 and 50.");
  }

  if (params.has("after") && params.has("offset")) {
    return fail(400, "INVALID_QUERY", "Use either after or offset, not both.");
  }

  const items = await getFeedback();

  if (params.has("after")) {
    const after = positiveInteger(params.get("after"));
    if (after === null) {
      return fail(400, "INVALID_CURSOR", "after must be a positive integer feedback ID.");
    }

    const matching = items.filter((item) => item.id > after).sort((a, b) => a.id - b.id);
    const window = matching.slice(0, limit + 1);
    const hasMore = window.length > limit;
    const data = window.slice(0, limit);

    return NextResponse.json({
      data,
      page: {
        limit,
        after,
        nextCursor: hasMore && data.length ? data[data.length - 1].id : null,
        hasMore,
      },
    });
  }

  const newestFirst = [...items].sort((a, b) => b.id - a.id);
  const window = newestFirst.slice(offset, offset + limit + 1);
  return NextResponse.json({
    data: window.slice(0, limit),
    page: { limit, offset, hasMore: window.length > limit },
  });
}

export async function POST(request: NextRequest) {
  const key = request.headers.get("Idempotency-Key");
  if (key === null || key.length < 1 || key.length > 100 || !/^[\x21-\x7E]+$/.test(key)) {
    return fail(400, "INVALID_IDEMPOTENCY_KEY", "Idempotency-Key is required and must contain 1–100 visible ASCII characters.");
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return fail(400, "MALFORMED_JSON", "Request body must contain valid JSON.");
  }

  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    return fail(422, "VALIDATION_ERROR", "Request body must be a JSON object.");
  }

  const record = body as Record<string, unknown>;
  const name = typeof record.name === "string" ? record.name.trim() : "";
  const message = typeof record.message === "string" ? record.message.trim() : "";

  if (!name) return fail(422, "VALIDATION_ERROR", "Name is required.");
  if (name.length > 80) return fail(422, "VALIDATION_ERROR", "Name must be 80 characters or fewer.");
  if (!message) return fail(422, "VALIDATION_ERROR", "Message is required.");
  if (message.length > 1000) return fail(422, "VALIDATION_ERROR", "Message must be 1000 characters or fewer.");

  const result = await createFeedback(key, { name, message } satisfies FeedbackInput);
  if (result.conflict) {
    return fail(409, "IDEMPOTENCY_CONFLICT", "This Idempotency-Key was already used with different feedback.");
  }

  const response = NextResponse.json(result.item, { status: 201 });
  if (result.replayed) response.headers.set("Idempotency-Replayed", "true");
  return response;
}
