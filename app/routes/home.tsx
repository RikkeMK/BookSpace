import { useLoaderData } from "react-router";
import Book from "~/db/models/Book";
import type { Route } from "./+types/home";

export async function loader() {
  const books = await Book.find().limit(20).lean();
  return { books };
}

export default function Home() {
  const { books } = useLoaderData<typeof loader>();

  return (
    <div>
      {/* Temporary home page content */}
      <h1>Welcome to the Book App</h1>
      <p>Explore our collection of books and manage your library.</p>
      <h2>Featured Books</h2>
      <div>
        {books.map((book) => (
          <div key={String(book._id)}>
            <img
              src={book.coverImage?.url ?? ""}
              alt={`Cover for ${book.title}`}
            />
            <h3>{book.title}</h3>
            <p>{book.author?.join(", ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
