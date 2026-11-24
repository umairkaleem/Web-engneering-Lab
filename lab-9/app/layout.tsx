import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Web Engineering Lab",
  description: "Office hours and feedback, built with Next.js",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a href="#main-content" className="skip-link">
          Skip to main content
        </a>
        <header>
          <p>Web Engineering Lab</p>
          <nav aria-label="Primary">
            <ul>
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/office-hours">Office Hours</Link>
              </li>
              <li>
                <Link href="/feedback">Feedback</Link>
              </li>
            </ul>
          </nav>
        </header>
        <main id="main-content">{children}</main>
        <footer>
          <address>Contact your instructor for help.</address>
        </footer>
      </body>
    </html>
  );
}
