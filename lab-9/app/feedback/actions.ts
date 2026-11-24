"use server";

import { revalidatePath } from "next/cache";
import { addMessage } from "../lib/data";

export async function saveFeedback(formData: FormData): Promise<void> {
  const name = String(formData.get("name") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim();
  const message = String(formData.get("message") ?? "").trim();

  if (name === "" || !email.includes("@") || message === "") return;

  await addMessage({
    name,
    email,
    message,
    createdAt: new Date().toISOString(),
  });

  revalidatePath("/feedback");
}
