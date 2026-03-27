import Book from "~/db/models/Book";
import type { Route } from "./+types/recommendedBooks";
import { useLoaderData } from "react-router";
import BackButton from "~/components/BackButton";
import BookCard from "~/components/BookCard";
import mongoose from "mongoose";
import UserBook from "~/db/models/UserBook";
import { sessionStorage } from "~/db/session.server";

export async function loader({ params, request }: Route.LoaderArgs) {
  const url = new URL(request.url);
  const type = url.searchParams.get("type") ?? "similar";

  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    throw new Response("Book not found", { status: 404 });
  }

  const book = await Book.findById(params.id).lean();

  if (!book) {
    throw new Response("Book not found", { status: 404 });
  }

  let recommendedBooksRaw;

  if (type === "author") {
    recommendedBooksRaw = await Book.aggregate([
      {
        $match: { _id: { $ne: book._id }, author: { $in: book.author } },
      },
    ]);
  } else {
    recommendedBooksRaw = await Book.aggregate([
      {
        $match: { _id: { $ne: book._id }, genres: { $in: book.genres } },
      },
      {
        $match: { _id: { $ne: book._id }, moods: { $in: book.moods } },
      },
      { $sample: { size: 20 } },
    ]);
  }

  const recommendedBooks = recommendedBooksRaw.map((book) => ({
    ...book,
    _id: book._id.toString(),
  }));

  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;

  const savedBooksRaw = sessionUser?._id
    ? await UserBook.find({
        user: sessionUser._id,
        book: { $in: recommendedBooks.map((item) => item._id) },
      })
        .select("book")
        .lean()
    : [];

  const savedBookIds = new Set(
    savedBooksRaw.map((entry) => String((entry as { book: unknown }).book)),
  );

  return {
    book: {
      ...book,
      _id: book._id.toString(),
    },
    recommendedBooks: recommendedBooks.map((item) => ({
      ...item,
      isSaved: savedBookIds.has(item._id),
    })),
    type,
  };
}

export default function RecommendedBooks() {
  const { book, recommendedBooks, type } = useLoaderData<typeof loader>();

  const title =
    type === "author" ? ` ${book.author[0]}` : `More books like ${book.title}`;

  return (
    <div className="relative pt-6">
      <div className="pb-4">
        <div className="absolute">
          <BackButton to={`/books/${book._id}`} />
        </div>
        <h1 className="text-center px-12 font-display text-xl">{title}</h1>
      </div>

      <span className="block h-[0.5px] bg-primary-brown opacity-10"></span>

      <div className="grid gap-5 pt-4">
        {recommendedBooks.map((book) => (
          <BookCard
            key={book._id}
            _id={book._id}
            title={book.title}
            author={book.author}
            rating={book.rating ?? undefined}
            isSaved={book.isSaved}
            coverImage={book.coverImage}
          />
        ))}
      </div>
    </div>
  );
}
