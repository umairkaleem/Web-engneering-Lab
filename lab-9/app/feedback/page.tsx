import type { Metadata } from "next";
import { getMessages } from "../lib/data";
import { saveFeedback } from "./actions";

export const metadata: Metadata = {
  title: "Feedback",
};

export default async function FeedbackPage() {
  const messages = await getMessages();

  return (
    <>
      <h1>Send Feedback</h1>
      <form action={saveFeedback}>
        <div className="field">
          <label htmlFor="name">Name</label>
          <input type="text" id="name" name="name" required />
        </div>
        <div className="field">
          <label htmlFor="email">Email</label>
          <input type="email" id="email" name="email" required />
        </div>
        <div className="field">
          <label htmlFor="message">Message</label>
          <textarea id="message" name="message" rows={4} required />
        </div>
        <button type="submit">Send feedback</button>
      </form>

      <h2>Messages received</h2>
      {messages.length === 0 ? (
        <p className="text-muted">No messages yet.</p>
      ) : (
        <ul className="messages">
          {messages.map((m) => (
            <li key={m.createdAt}>
              <strong>{m.name}:</strong> {m.message}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
