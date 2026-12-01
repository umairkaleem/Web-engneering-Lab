import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";

export type FeedbackItem = { id: number; name: string; message: string };
export type FeedbackInput = { name: string; message: string };

type IdempotencyRecord = { input: FeedbackInput; item: FeedbackItem };
type CreateResult =
  | { item: FeedbackItem; replayed: boolean; conflict: false }
  | { item: null; replayed: false; conflict: true };

const directory = path.join(process.cwd(), "data");
const file = path.join(directory, "api-feedback.json");
const idempotency = new Map<string, IdempotencyRecord>();

// Serialize writes within this Node process. This is not a cross-instance lock.
let queue: Promise<void> = Promise.resolve();

async function serialized<T>(work: () => Promise<T>): Promise<T> {
  const previous = queue;
  let release!: () => void;
  queue = new Promise<void>((resolve) => { release = resolve; });
  await previous;
  try {
    return await work();
  } finally {
    release();
  }
}

async function ensureFile() {
  await mkdir(directory, { recursive: true });
  try {
    await readFile(file, "utf8");
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== "ENOENT") throw error;
    await writeFile(file, "[]\n", "utf8");
  }
}

async function readItems(): Promise<FeedbackItem[]> {
  await ensureFile();
  const parsed: unknown = JSON.parse(await readFile(file, "utf8"));
  if (!Array.isArray(parsed)) throw new Error("API feedback file must contain a JSON array.");
  return parsed as FeedbackItem[];
}

async function writeItems(items: FeedbackItem[]) {
  await ensureFile();
  const temporary = `${file}.tmp`;
  await writeFile(temporary, `${JSON.stringify(items, null, 2)}\n`, "utf8");
  await rename(temporary, file);
}

export async function getFeedback() {
  return readItems();
}

export async function createFeedback(key: string, input: FeedbackInput): Promise<CreateResult> {
  return serialized(async () => {
    const prior = idempotency.get(key);
    if (prior) {
      if (prior.input.name !== input.name || prior.input.message !== input.message) {
        return { item: null, replayed: false, conflict: true };
      }
      return { item: prior.item, replayed: true, conflict: false };
    }

    const items = await readItems();
    const id = items.reduce((max, item) => Math.max(max, item.id), 0) + 1;
    const item: FeedbackItem = { id, ...input };
    await writeItems([...items, item]);
    idempotency.set(key, { input: { ...input }, item });
    return { item, replayed: false, conflict: false };
  });
}
