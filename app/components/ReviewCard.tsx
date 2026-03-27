import { useEffect, useRef, useState } from "react";
import { MdDelete, MdEdit } from "react-icons/md";
import { PiUserCircleThin } from "react-icons/pi";
import { TbDots, TbStar, TbStarFilled, TbStarHalfFilled } from "react-icons/tb";
import { VscThumbsdown, VscThumbsup } from "react-icons/vsc";
import { useFetcher } from "react-router";

type ReviewCardProps = {
  review: {
    _id: string;
    userId: string;
    rating: number;
    text?: string;
    createdAt: string;
    user: { username: string; profileImage?: { url: string } };
    book: { title: string; coverImage?: { url: string } };
  };
  variant: "bookDetails" | "profile";
  isOwner: boolean;
};

function getOrdinal(day: number) {
  if (day > 3 && day < 21) return "th";
  switch (day % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
}

function formatDateWithOrdinal(dateString: string) {
  const date = new Date(dateString);
  const day = date.getDate();
  const suffix = getOrdinal(day);

  const month = new Intl.DateTimeFormat("en-GB", {
    month: "long",
  }).format(date);

  const year = date.getFullYear();

  return `${day}${suffix} ${month}, ${year}`;
}

export default function ReviewCard({
  review,
  variant,
  isOwner,
}: ReviewCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [editOpen, setEditOpen] = useState(false);

  const [editRating, setEditRating] = useState(review.rating);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const shownRating = hoverRating ?? editRating;
  const ratingPickerRef = useRef<HTMLDivElement>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);

  const imageUrl =
    variant === "bookDetails"
      ? review.user.profileImage?.url
      : review.book.coverImage?.url;

  const safeRating = Math.max(0, Math.min(5, Number(review.rating) || 0));
  const roundedToHalf = Math.round(safeRating * 2) / 2;

  const getRatingFromClientX = (clientX: number, rect: DOMRect) => {
    const relativeX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const rawRating = (relativeX / rect.width) * 5;
    const snappedRating = Math.round(rawRating * 2) / 2;
    return Math.max(0.5, Math.min(5, snappedRating));
  };

  const updateRatingFromPointer = (
    clientX: number,
    commit: boolean = false,
  ) => {
    if (!ratingPickerRef.current) return;
    const newRating = getRatingFromClientX(
      clientX,
      ratingPickerRef.current.getBoundingClientRect(),
    );
    setHoverRating(newRating);
    if (commit) {
      setEditRating(newRating);
    }
  };

  const fetcher = useFetcher<{ success: boolean; error?: string }>();

  useEffect(() => {
    if (fetcher.data?.success) {
      setEditOpen(false);
      setMenuOpen(false);
      setConfirmDelete(false);
    }
  }, [fetcher.data]);

  const date = formatDateWithOrdinal(review.createdAt);
  return (
    <div className="grid gap-2">
      <div className="flex justify-between">
        <div className="flex gap-2 items-center">
          {imageUrl ? (
            <div className="w-12 h-12 rounded-full overflow-hidden shrink-0">
              <img
                src={imageUrl}
                alt={
                  variant === "bookDetails"
                    ? `${review.user.username ?? "User"}'s profile`
                    : `${review.book.title ?? "Book"} cover`
                }
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div>
              <PiUserCircleThin size={48} />
            </div>
          )}
          <div className="grid gap-1">
            <h1>
              {variant === "bookDetails"
                ? review.user.username
                : review.book.title}
            </h1>

            <div className="flex items-center gap-1">
              {Array.from({ length: 5 }).map((_, index) => {
                const starValue = index + 1;
                if (roundedToHalf >= starValue) {
                  return (
                    <TbStarFilled
                      key={index}
                      size={16}
                      className="text-black"
                    />
                  );
                }
                if (roundedToHalf >= starValue - 0.5) {
                  return (
                    <TbStarHalfFilled
                      key={index}
                      size={16}
                      className="text-black"
                    />
                  );
                }
                return (
                  <TbStar key={index} size={16} className="text-gray-400" />
                );
              })}
            </div>
          </div>
        </div>

        <div className="flex self-stretch flex-col items-end">
          {isOwner && (
            <div className="relative">
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                aria-label="Review options"
                className="cursor-pointer"
              >
                <TbDots size={24} />
              </button>

              {menuOpen && (
                <div className="absolute top-6 right-0 bg-white border border-black rounded-2xl  w-40">
                  <button
                    type="button"
                    onClick={() => {
                      setMenuOpen(false);
                      setEditOpen(true);
                      setEditRating(review.rating);
                    }}
                    className="flex justify-between items-center w-full py-2.5 px-3.5 cursor-pointer"
                  >
                    Edit
                    <MdEdit size={24} />
                  </button>
                  <span className="block h-px w-full bg-primary-brown"></span>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmDelete(true);
                      setMenuOpen(false);
                    }}
                    className="flex justify-between items-center w-full py-2.5 px-3.5 cursor-pointer text-red-600"
                  >
                    Delete
                    <MdDelete size={24} />
                  </button>
                </div>
              )}
            </div>
          )}

          {isOwner && editOpen && (
            <div className="fixed inset-0 z-30 grid place-items-center bg-primary-brown/30">
              <fetcher.Form
                method="post"
                className="w-[90%] max-w-sm rounded-lg bg-white p-4"
              >
                <input type="hidden" name="intent" value="edit" />
                <input type="hidden" name="reviewId" value={review._id} />
                <input type="hidden" name="rating" value={editRating} />

                <label htmlFor="rating-picker">Rating: {shownRating}</label>
                <div className="w-full">
                  <div
                    className="inline-flex w-fit gap-1"
                    ref={ratingPickerRef}
                    onPointerDown={(
                      event: React.PointerEvent<HTMLDivElement>,
                    ) => {
                      setIsDragging(true);
                      updateRatingFromPointer(event.clientX, true);
                    }}
                    onPointerMove={(
                      event: React.PointerEvent<HTMLDivElement>,
                    ) => {
                      updateRatingFromPointer(event.clientX, isDragging);
                    }}
                    onPointerUp={() => {
                      setIsDragging(false);
                      setHoverRating(null);
                    }}
                    onPointerLeave={() => {
                      if (!isDragging) {
                        setHoverRating(null);
                      }
                    }}
                  >
                    {Array.from({ length: 5 }).map((_, index) => {
                      const starValue = index + 1;

                      if (shownRating >= starValue) {
                        return (
                          <TbStarFilled
                            key={starValue}
                            size={40}
                            className="text-black"
                          />
                        );
                      }

                      if (shownRating >= starValue - 0.5) {
                        return (
                          <TbStarHalfFilled
                            key={starValue}
                            size={40}
                            className="text-black"
                          />
                        );
                      }

                      return (
                        <TbStar
                          key={starValue}
                          size={40}
                          className="text-gray-400"
                        />
                      );
                    })}
                  </div>
                </div>

                <label htmlFor="review text">Review:</label>
                <textarea
                  name="text"
                  defaultValue={review.text ?? ""}
                  className="w-full border border-primary-brown rounded px-2 py-1 focus:outline-primary-brown"
                  rows={6}
                />

                <div className="mt-3 flex justify-end gap-4">
                  <button
                    type="button"
                    onClick={() => setEditOpen(false)}
                    className="cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button type="submit" className="cursor-pointer">
                    Save
                  </button>
                </div>
              </fetcher.Form>
            </div>
          )}

          {isOwner && confirmDelete && (
            <div className="fixed inset-0 z-40 grid place-items-center bg-primary-brown/30">
              <div className="w-[90%] max-w-sm rounded-lg bg-white p-4">
                <h3 className="">Delete review?</h3>
                <p className="mt-2  ">This action cannot be undone.</p>

                <div className="mt-4 flex justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="cursor-pointer"
                  >
                    Cancel
                  </button>

                  <fetcher.Form method="post">
                    <input type="hidden" name="intent" value="delete" />
                    <input type="hidden" name="reviewId" value={review._id} />
                    <button
                      type="submit"
                      className="cursor-pointer text-red-600"
                    >
                      Yes, delete
                    </button>
                  </fetcher.Form>
                </div>
              </div>
            </div>
          )}

          <p className="mt-auto">{date}</p>
        </div>
      </div>
      <p>{review.text}</p>
      <div className="flex gap-6 pt-2">
        {/* No functionality implemented yet */}
        <button className="flex gap-1 items-center">
          <VscThumbsup size={22} />
          Helpful
        </button>
        <button className="flex gap-1 items-center">
          <VscThumbsdown size={22} />
          Not helpful
        </button>
      </div>
    </div>
  );
}
