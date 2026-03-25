import Book from "~/db/models/Book";
import type { Route } from "./+types/search";
import { useLoaderData, useNavigation } from "react-router";
import SearchBar from "~/components/SearchBar";
import ToggleTabs from "~/components/ToggleTabs";
import GenreGrid from "~/components/GenreGrid";
import { chosenGenres } from "~/components/GenreGrid";
import BookCard from "~/components/BookCard";
import BackButton from "~/components/BackButton";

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

  const genreData = await Book.aggregate([
    { $unwind: "$genres" },
    { $match: { genres: { $in: chosenGenres } } },
    { $sample: { size: 1000 } },
    {
      $group: {
        _id: "$genres",
        covers: { $push: "$coverImage.url" },
      },
    },
    {
      $project: {
        genre: "$_id",
        covers: { $slice: ["$covers", 3] },
      },
    },
  ]);

  const sorted = chosenGenres
    .map((g) => genreData.find((genre) => genre._id === g))
    .filter(Boolean);

  const tab = url.searchParams.get("tab") ?? "genres";

  const books = await Book.find(filter).limit(50).lean();
  return {
    books: books.map((book) => ({ ...book, _id: book._id.toString() })),
    search,
    genre,
    tab,
    genreData: sorted,
  };
}

export default function Search() {
  const { books, search, genre, tab, genreData } =
    useLoaderData<typeof loader>();

  const navigate = useNavigation();

  const isLoading = navigate.state === "loading";
  const showBooks = search || genre;

  return (
    <div className="grid gap-4">
      {showBooks ? (
        <>
          <div className="grid grid-cols-3 items-center pt-6">
            <BackButton to="/search?tab=genres" />
            <h1 className="justify-self-center">{genre || "Results"}</h1>
          </div>
          {genre && (
            <span className="block h-[0.5px] bg-black opacity-10"></span>
          )}

          {!genre && (
            <SearchBar defaultValue={search} placeholder="Search..." />
          )}
          <div className="grid gap-5">
            {books.map((book) => (
              <BookCard
                key={String(book._id)}
                _id={String(book._id)}
                title={book.title}
                author={book.author}
                coverImage={book.coverImage}
              />
            ))}
          </div>
        </>
      ) : (
        <>
          <SearchBar defaultValue={search} placeholder="Search..." />
          <div className="grid gap-6">
            <ToggleTabs
              tabs={[
                { label: "Genres", value: "genres" },
                { label: "Filters", value: "filters" },
              ]}
              selected={tab}
            />

            {tab === "genres" && (
              <div>
                <GenreGrid genreData={genreData} selectedGenre={genre} />
              </div>
            )}

            {tab === "filters" && (
              <div>
                <h2>Filters</h2>
                {/* Additional filter UI goes here */}
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
