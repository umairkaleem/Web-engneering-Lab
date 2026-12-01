import type { Message } from "./data";

// Idempotency store: key -> the request that used it and the item it created.
// It is a plain Map inside this server process (fine for a lab, see
// API-NOTES.md for the limits). It is kept on globalThis so that it survives
// hot reloads in `npm run dev` and is shared by every request.
interface Entry {
  fingerprint: string;
  result: Promise<Message>;
}

const state = globalThis as unknown as {
  feedbackIdempotency?: Map<string, Entry>;
};
const store = (state.feedbackIdempotency ??= new Map<string, Entry>());

export type Outcome =
  | { kind: "created" | "replayed"; item: Message }
  | { kind: "conflict" };

// Runs create() only the first time a key is seen.
// The check and the store.set() happen with no "await" in between, so two
// requests with the same key can never both create an item.
export async function runOnce(
  key: string,
  fingerprint: string,
  create: () => Promise<Message>,
): Promise<Outcome> {
  const existing = store.get(key);

  if (existing) {
    if (existing.fingerprint !== fingerprint) return { kind: "conflict" };
    return { kind: "replayed", item: await existing.result };
  }

  const result = create();
  store.set(key, { fingerprint, result });

  try {
    return { kind: "created", item: await result };
  } catch (error) {
    store.delete(key); // creating failed, so the key may be tried again
    throw error;
  }
}
