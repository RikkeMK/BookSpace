import mongoose from "mongoose";
import { useEffect, useState } from "react";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { data, redirect, useFetcher, useLoaderData } from "react-router";
import type { Route } from "./+types/bookDetails";
import BackButton from "~/components/BackButton";
import Book from "~/db/models/Book";
import BookStats from "~/components/BookStats";
import BookDescription from "~/components/BookDescription";
import BookCarousel from "~/components/BookCarousel";
import ReviewCard from "~/components/ReviewCard";
import Review from "~/db/models/Review";
import UserBook from "~/db/models/UserBook";
import User from "~/db/models/User";
import { sessionStorage } from "~/db/session.server";
import { ReviewForm } from "~/components/ReviewForm";

type BookDetailsProps = {
  _id: string;
  title: string;
  author?: string[];
  genres?: string[];
  moods?: string[];
  coverImage?: {
    url: string;
  };
};

export async function loader({ params, request }: Route.LoaderArgs) {
  if (!mongoose.Types.ObjectId.isValid(params.id)) {
    throw new Response("Book not found", { status: 404 });
  }

  const book = await Book.findById(params.id).lean();

  if (!book) {
    throw new Response("Book not found", { status: 404 });
  }

  const booksBySameAuthorRaw = await Book.aggregate([
    {
      $match: { _id: { $ne: book._id }, author: { $in: book.author } },
    },
    { $sample: { size: 10 } },
  ]);

  const booksBySameAuthor = booksBySameAuthorRaw.map((book) => ({
    ...book,
    _id: book._id.toString(),
  }));

  const similarBooksRaw = await Book.aggregate([
    {
      $match: { _id: { $ne: book._id }, genres: { $in: book.genres } },
    },
    {
      $match: { _id: { $ne: book._id }, moods: { $in: book.moods } },
    },
    { $sample: { size: 10 } },
  ]);

  const similarBooks = similarBooksRaw.map((book) => ({
    ...book,
    _id: book._id.toString(),
  }));

  const reviewsRaw = await Review.find({ book: book._id })
    .populate({ path: "user", select: "username profileImage" })
    .populate({ path: "book", select: "title coverImage" })
    .sort({ createdAt: -1 })
    .lean();

  const reviews = (reviewsRaw as any[]).map((review) => ({
    _id: String(review._id),
    rating: review.rating,
    text: review.text,
    createdAt: review.createdAt?.toISOString() ?? new Date().toISOString(),
    user: {
      username: review.user?.username ?? "Unknown user",
      profileImage: review.user?.profileImage
        ? { url: review.user.profileImage.url }
        : undefined,
    },
    book: {
      title: review.book?.title ?? book.title,
      coverImage: review.book?.coverImage ?? book.coverImage,
    },
    userId: review.user?._id ? String(review.user._id) : "",
  }));

  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );

  const sessionUser = session.get("user") as { _id: string } | undefined;

  const currentUserId = sessionUser?._id ?? null;
  const currentUser = currentUserId
    ? await User.findById(currentUserId).select("profileImage").lean()
    : null;

  const savedEntry = currentUserId
    ? await UserBook.findOne({ user: currentUserId, book: book._id })
        .select("_id")
        .lean()
    : null;

  const currentUserProfileImageUrl = (
    currentUser as { profileImage?: { url?: string } } | null
  )?.profileImage?.url;

  return {
    book: { ...book, _id: book._id.toString() },
    booksBySameAuthor,
    similarBooks,
    reviews,
    isSaved: !!savedEntry?._id,
    currentUserId,
    currentUserProfileImageUrl,
  };
}

export async function action({ request, params }: Route.ActionArgs) {
  const formData = await request.formData();
  const intent = formData.get("intent");

  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;

  if (!sessionUser?._id) {
    if (intent === "saveBook") {
      return redirect("/authScreen");
    }

    throw new Response("Unauthorized", { status: 401 });
  }

  if (intent === "saveBook") {
    if (!params.id || !mongoose.Types.ObjectId.isValid(params.id)) {
      return data({ error: "Invalid book ID" }, { status: 400 });
    }

    const isSavedRaw = formData.get("isSaved");
    const isSaved = isSavedRaw === "true";

    if (isSaved) {
      await UserBook.deleteOne({ user: sessionUser._id, book: params.id });
      return data({ success: true, saved: false });
    }

    await UserBook.findOneAndUpdate(
      { user: sessionUser._id, book: params.id },
      { $setOnInsert: { status: "want to read" } },
      { upsert: true, new: true },
    );

    return data({ success: true, saved: true });
  }

  if (intent === "create") {
    if (!params.id || !mongoose.Types.ObjectId.isValid(params.id)) {
      return data({ error: "Invalid book ID" }, { status: 400 });
    }

    const text = formData.get("text") as string;
    const rating = Number(formData.get("rating"));

    if (!rating || rating < 0.5 || rating > 5) {
      return data({ error: "Rating is required" }, { status: 400 });
    }

    try {
      await Review.create({
        user: sessionUser._id,
        book: params.id,
        rating,
        text: text?.trim(),
      });
    } catch (error: any) {
      if (error?.code === 11000) {
        return data(
          { error: "You have already reviewed this book" },
          { status: 400 },
        );
      }
      throw error;
    }

    return data({ success: true });
  }

  const reviewId = formData.get("reviewId");

  if (
    typeof reviewId !== "string" ||
    !mongoose.Types.ObjectId.isValid(reviewId)
  ) {
    return data({ error: "Invalid review ID" }, { status: 400 });
  }

  const review = await Review.findById(reviewId).select("user book");
  if (!review) {
    throw new Response("Review not found", { status: 404 });
  }

  if (String(review.user) !== sessionUser._id) {
    throw new Response("Forbidden", { status: 403 });
  }

  if (params.id && String(review.book) !== params.id) {
    return data(
      { error: "Review does not belong to this book" },
      { status: 400 },
    );
  }

  if (intent === "delete") {
    await Review.findByIdAndDelete(reviewId);
    return data({ success: true });
  }

  if (intent === "edit") {
    const text = formData.get("text");
    const ratingRaw = formData.get("rating");
    const rating = Number(ratingRaw);

    if (
      typeof text !== "string" ||
      Number.isNaN(rating) ||
      rating < 0.5 ||
      rating > 5
    ) {
      return data({ error: "Invalid edit data" }, { status: 400 });
    }
    await Review.findByIdAndUpdate(reviewId, { text: text.trim(), rating });
    return data({ success: true });
  }

  return data({ error: "Unknown intent" }, { status: 400 });
}

export default function BookDetail() {
  const {
    book,
    booksBySameAuthor,
    similarBooks,
    reviews,
    isSaved: initiallySaved,
    currentUserId,
    currentUserProfileImageUrl,
  } = useLoaderData<typeof loader>();

  const fetcher = useFetcher<{ success?: boolean; saved?: boolean }>();
  const [isSaved, setIsSaved] = useState(initiallySaved);

  useEffect(() => {
    setIsSaved(initiallySaved);
  }, [initiallySaved]);

  useEffect(() => {
    if (fetcher.data?.success && typeof fetcher.data.saved === "boolean") {
      setIsSaved(fetcher.data.saved);
    }
  }, [fetcher.data]);

  const isSubmitting =
    fetcher.state !== "idle" && fetcher.formData?.get("intent") === "saveBook";

  const hasUserReviewed =
    !!currentUserId &&
    reviews.some((review) => review.userId === currentUserId);

  return (
    <div>
      <div className="flex justify-between pt-6">
        <BackButton to="/" />
        <fetcher.Form method="post">
          <input type="hidden" name="intent" value="saveBook" />
          <input
            type="hidden"
            name="isSaved"
            value={isSaved ? "true" : "false"}
          />
          <button
            type="submit"
            aria-label="Save book"
            disabled={isSubmitting}
            className="cursor-pointer"
          >
            {isSaved ? (
              <BsBookmarkFill size={34} className="text-primary-brown" />
            ) : (
              <BsBookmark size={34} className="text-primary-brown" />
            )}
          </button>
        </fetcher.Form>
      </div>
      <div className="grid gap-5">
        <div className="px-16">
          <img
            src={book.coverImage?.url ?? ""}
            alt={`Cover for ${book.title}`}
            className="aspect-2/3 w-full rounded-lg"
          />
        </div>

        <div className="flex flex-col gap-2 items-center">
          <h1 className="font-display text-3xl text-center">{book.title}</h1>
          <p className="font-sans text-md">by {book.author?.join(", ")}</p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            aria-label="Reading mode"
            className="border-[1.5px] border-primary-brown rounded-lg px-3 py-2"
          >
            Reading mode
          </button>
          <button
            aria-label="Join the chat"
            className="border-[1.5px] border-primary-brown rounded-lg px-3 py-2"
          >
            Join the chat
          </button>
        </div>
        <span className="h-[1.5px] bg-primary-brown"></span>
      </div>
      <BookStats
        rating={book.rating}
        genres={book.genres}
        pageCount={book.pageCount}
      />
      <BookDescription description={book.description} />
      <BookCarousel
        title="Other books by this Author"
        books={booksBySameAuthor}
        moreHref={`/books/${String(book._id)}/recommended?type=author`}
      />
      <BookCarousel
        title="Similar books"
        books={similarBooks}
        moreHref={`/books/${String(book._id)}/recommended?type=similar`}
      />
      <div className="grid gap-5 py-6">
        <h2 className="font-sans text-lg font-semibold">Reviews</h2>
        <ReviewForm
          profileImageUrl={currentUserProfileImageUrl}
          hasReviewed={hasUserReviewed}
        />
        {reviews.length > 0 ? (
          reviews.map((review) => (
            <ReviewCard
              key={review._id}
              review={review}
              variant="bookDetails"
              isOwner={currentUserId === review.userId}
            />
          ))
        ) : (
          <p>No reviews yet</p>
        )}
      </div>
    </div>
  );
}
