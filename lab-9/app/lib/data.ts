import { readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export interface Slot {
  day: string;
  start: string;
  end: string;
  room: string;
}

export interface Message {
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

const slotsFile = path.join(process.cwd(), "data", "slots.json");
const feedbackFile = path.join(process.cwd(), "data", "feedback.json");

export async function getSlots(): Promise<Slot[]> {
  const text = await readFile(slotsFile, "utf8");
  return JSON.parse(text) as Slot[];
}

export async function getMessages(): Promise<Message[]> {
  try {
    const text = await readFile(feedbackFile, "utf8");
    return JSON.parse(text) as Message[];
  } catch {
    return [];
  }
}

export async function addMessage(message: Message): Promise<void> {
  const messages = await getMessages();
  await writeFile(
    feedbackFile,
    JSON.stringify([...messages, message], null, 2),
    "utf8",
  );
}
