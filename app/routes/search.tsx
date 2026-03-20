import Book from "~/db/models/Book";
import type { Route } from "./+types/search";
import { useLoaderData } from "react-router";
import SearchBar from "~/components/SearchBar";
import ToggleTabs from "~/components/ToggleTabs";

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

  const tab = url.searchParams.get("tab") ?? "genres";

  const books = await Book.find(filter).limit(50).lean();
  return { books, search, genre, tab };
}

export default function Search() {
  const { books, search, genre, tab } = useLoaderData<typeof loader>();

  return (
    <div>
      <SearchBar defaultValue={search} placeholder="Search..." />
      <div>
        <ToggleTabs
          tabs={[
            { label: "Genres", value: "genres" },
            { label: "Filters", value: "filters" },
          ]}
          selected={tab}
        />

        {tab === "genres" && (
          <div>
            <h2>Genres</h2>
            {/* Genre filter UI goes here */}
          </div>
        )}

        {tab === "filters" && (
          <div>
            <h2>Filters</h2>
            {/* Additional filter UI goes here */}
          </div>
        )}
      </div>
    </div>
  );
}
