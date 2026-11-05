import type { Book } from "./types";

interface BookRowProps {
  book: Book;
  borrowed: boolean;
  onToggle: (id: number) => void;
}

export function BookRow({ book, borrowed, onToggle }: BookRowProps) {
  const action = borrowed ? "Return" : "Borrow";

  return (
    <tr className={borrowed ? "borrowed" : undefined}>
      <td>{book.id}</td>
      <th scope="row">{book.title}</th>
      <td>{book.author}</td>
      <td>
        <button
          type="button"
          aria-label={`${action} ${book.title}`}
          onClick={() => onToggle(book.id)}
        >
          {action}
        </button>
      </td>
    </tr>
  );
}
