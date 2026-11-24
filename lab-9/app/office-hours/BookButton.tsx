"use client";

import { useState } from "react";

export function BookButton({ day }: { day: string }) {
  const [booked, setBooked] = useState(false);
  const action = booked ? "Cancel" : "Book";

  return (
    <button
      type="button"
      aria-pressed={booked}
      aria-label={`${action} ${day}`}
      onClick={() => setBooked(!booked)}
    >
      {action}
    </button>
  );
}
