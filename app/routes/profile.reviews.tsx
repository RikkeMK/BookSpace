import mongoose from "mongoose";
import { data, redirect, useLoaderData } from "react-router";
import type { Route } from "./+types/profile.reviews";
import { sessionStorage } from "~/db/session.server";
import Review from "~/db/models/Review";
import ReviewCard from "~/components/ReviewCard";
import BackButton from "~/components/BackButton";

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;

  if (!sessionUser?._id) {
    return redirect("/login");
  }

  const formData = await request.formData();
  const intent = formData.get("intent");
  const reviewId = formData.get("reviewId");

  if (
    typeof reviewId !== "string" ||
    !mongoose.Types.ObjectId.isValid(reviewId)
  ) {
    return data({ error: "Invalid review ID" }, { status: 400 });
  }

  const review = await Review.findById(reviewId).select("user");
  if (!review) {
    throw new Response("Review not found", { status: 404 });
  }

  if (String(review.user) !== sessionUser._id) {
    throw new Response("Forbidden", { status: 403 });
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

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;
  if (!sessionUser?._id) throw redirect("/login");

  const reviewsRaw = await Review.find({ user: sessionUser._id })
    .populate({ path: "book", select: "title coverImage" })
    .sort({ createdAt: -1 })
    .lean();

  const reviews = (reviewsRaw as any[]).map((review) => ({
    _id: String(review._id),
    rating: review.rating,
    text: review.text,
    createdAt: review.createdAt?.toISOString() ?? new Date().toISOString(),
    userId: sessionUser._id,
    user: { username: "" },
    book: {
      title: review.book?.title ?? "",
      coverImage: review.book?.coverImage ?? undefined,
    },
  }));

  return { reviews, currentUserId: sessionUser._id };
}

export default function ProfileReviews() {
  const { reviews, currentUserId } = useLoaderData<typeof loader>();

  return (
    <div className="grid gap-6 py-6">
      <div className="grid grid-cols-3 items-center">
        <BackButton to="/profile" />
        <h1 className="justify-self-center font-sans font-semibold">
          My reviews
        </h1>
      </div>
      <span className="block h-[0.5px] bg-secondary-black/10"></span>

      {reviews.length > 0 ? (
        reviews.map((review) => (
          <ReviewCard
            key={review._id}
            review={review}
            variant="profile"
            isOwner={review.userId === currentUserId}
          />
        ))
      ) : (
        <p>No reviews yet</p>
      )}
    </div>
  );
}
