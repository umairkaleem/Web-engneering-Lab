import { useState } from "react";
import { BookRow } from "./BookRow";
import { books } from "./types";

export default function App() {
  const [borrowedIds, setBorrowedIds] = useState<number[]>([]);

  function toggle(id: number) {
    setBorrowedIds((current) =>
      current.includes(id)
        ? current.filter((borrowedId) => borrowedId !== id)
        : [...current, id],
    );
  }

  return (
    <main>
      <h1>Library Book Tracker</h1>
      <table>
        <caption>Library books and whether they are borrowed</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Title</th>
            <th scope="col">Author</th>
            <th scope="col">Action</th>
          </tr>
        </thead>
        <tbody>
          {books.map((book) => (
            <BookRow
              key={book.id}
              book={book}
              borrowed={borrowedIds.includes(book.id)}
              onToggle={toggle}
            />
          ))}
        </tbody>
      </table>
      <p role="status">
        {borrowedIds.length} of {books.length} books borrowed.
      </p>
    </main>
  );
}
