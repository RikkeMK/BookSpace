import Book from "~/db/models/Book";
import type { Route } from "./+types/search";
import { useLoaderData } from "react-router";
import SearchBar from "~/components/SearchBar";

export async function loader({ request }: Route.LoaderArgs) {
  const url = new URL(request.url);

  const rawSearch = url.searchParams.get("q") || "";
  const search = rawSearch.trim();

  const rawGenre = url.searchParams.get("genre") || "";
  const genre = rawGenre.trim();

  const filter: any = {};

  if (search) {
    filter.$or = [
      { title: { $regex: search, $options: "i" } },
      { author: { $regex: search, $options: "i" } },
      { genres: { $regex: search, $options: "i" } },
    ];
  }

  if (genre) {
    filter.genres = genre;
  }

  const books = await Book.find(filter).limit(50).lean();
  return { books, search, genre };
}

export default function Search() {
  const { books, search, genre } = useLoaderData<typeof loader>();

  return (
    <div>
      <SearchBar defaultValue={search} placeholder="Search..." />
      <div>
        {/* Temporary content - only search functionality */}
        <h1>Search Results</h1>
        {books.map((book) => (
          <div key={String(book._id)}>
            <img
              src={book.coverImage?.url ?? ""}
              alt={`Cover of ${book.title}`}
            />
            <h3>{book.title}</h3>
            <p>{book.author?.join(", ")}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
