import Book from "~/db/models/Book";
import type { Route } from "./+types/search";
import { useLoaderData, useNavigation } from "react-router";
import SearchBar from "~/components/SearchBar";
import ToggleTabs from "~/components/ToggleTabs";
import GenreGrid from "~/components/GenreGrid";
import { chosenGenres } from "~/components/GenreGrid";
import BookCard from "~/components/BookCard";
import BackButton from "~/components/BackButton";
import FilterPanel from "~/components/FilterPanel";
import UserBook from "~/db/models/UserBook";
import { sessionStorage } from "~/db/session.server";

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

  const rawCollection = url.searchParams.get("collection") || "";
  const collection = rawCollection.trim();

  let booksQuery;

  if (collection) {
    switch (collection) {
      case "currently-reading":
        booksQuery = Book.find({ ratingsCount: { $gte: 20 } }).sort({
          updatedAt: -1,
        });
        break;
      case "recommended":
        booksQuery = Book.find({ rating: { $gte: 4.2 } }).sort({
          ratingsCount: -1,
        });
        break;
      case "popular":
        booksQuery = Book.find().sort({ ratingsCount: -1 });
        break;
      case "short-escapes":
        booksQuery = Book.find({ pageCount: { $lte: 250 } }).sort({
          rating: -1,
          ratingsCount: -1,
        });
        break;
      case "top10":
        booksQuery = Book.find()
          .sort({ rating: -1, ratingsCount: -1 })
          .limit(10);
        break;
      default:
        booksQuery = Book.find(filter);
        break;
    }
  } else {
    booksQuery = Book.find(filter);
  }

  const books = await booksQuery.limit(50).lean();

  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;

  const savedBooksRaw = sessionUser?._id
    ? await UserBook.find({
        user: sessionUser._id,
        book: { $in: books.map((book) => book._id) },
      })
        .select("book")
        .lean()
    : [];

  const savedBookIds = new Set(
    savedBooksRaw.map((entry) => String((entry as { book: unknown }).book)),
  );

  const collectionTitleMap: Record<string, string> = {
    "currently-reading": "Currently Reading",
    recommended: "Recommended",
    popular: "Popular",
    "short-escapes": "Short Escapes",
    top10: "Top-10 February",
  };

  return {
    books: books.map((book) => ({
      ...book,
      _id: book._id.toString(),
      isSaved: savedBookIds.has(String(book._id)),
    })),
    search,
    genre,
    tab,
    genreData: sorted,
    collection,
    collectionTitle: collectionTitleMap[collection] ?? "",
  };
}

export default function Search() {
  const { books, search, genre, tab, genreData, collection, collectionTitle } =
    useLoaderData<typeof loader>();

  const navigate = useNavigation();

  const isLoading = navigate.state === "loading";
  const showBooks = search || genre || collection;

  return (
    <div className="grid gap-4 py-5">
      {showBooks ? (
        <>
          <div className="grid grid-cols-3 items-center ">
            <BackButton to="/search?tab=genres" />
            <h1 className="justify-self-center font-sans font-semibold">
              {genre || collectionTitle || "Results"}
            </h1>
          </div>
          {genre && (
            <span className="block h-[0.5px] bg-secondary-black/10"></span>
          )}

          {!genre && !collection && (
            <SearchBar defaultValue={search} placeholder="Search..." />
          )}
          <div className="grid gap-5">
            {books.map((book) => (
              <BookCard
                key={String(book._id)}
                _id={String(book._id)}
                title={book.title}
                author={book.author}
                rating={book.rating ?? undefined}
                isSaved={book.isSaved}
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
                <FilterPanel
                  onSave={(filters) => console.log(filters)}
                  onClear={() => console.log("cleared")}
                />
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
