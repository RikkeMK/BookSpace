import { useRef, useState } from "react";
import { PiUserCircleThin } from "react-icons/pi";
import { TbSend, TbStar, TbStarFilled, TbStarHalfFilled } from "react-icons/tb";
import { Form } from "react-router";

type ReviewFormProps = {
  profileImageUrl?: string;
  hasReviewed?: boolean;
};

export function ReviewForm({
  profileImageUrl,
  hasReviewed = false,
}: ReviewFormProps) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const ratingPickerRef = useRef<HTMLDivElement>(null);
  const shownRating = hover || rating;

  const getHalfStar = (clientX: number, rect: DOMRect) => {
    const relativeX = Math.max(0, Math.min(clientX - rect.left, rect.width));
    const rawRating = (relativeX / rect.width) * 5;
    const snappedRating = Math.round(rawRating * 2) / 2;
    return Math.max(0.5, Math.min(5, snappedRating));
  };

  const updateFromPointer = (clientX: number, commit = false) => {
    if (!ratingPickerRef.current) return;
    const nextRating = getHalfStar(
      clientX,
      ratingPickerRef.current.getBoundingClientRect(),
    );
    setHover(nextRating);
    if (commit) {
      setRating(nextRating);
    }
  };

  return (
    <Form method="post" className={`grid  ${hasReviewed ? "opacity-60" : ""}`}>
      <input type="hidden" name="intent" value="create" />
      <input type="hidden" name="rating" value={rating} />

      <div className="grid grid-cols-[3rem_1fr] items-start gap-3">
        <div aria-hidden="true" className="h-12 w-12" />
        <div
          className={`inline-flex w-fit gap-1 ${hasReviewed ? "cursor-not-allowed" : ""}`}
          ref={ratingPickerRef}
          onPointerDown={(event: React.PointerEvent<HTMLDivElement>) => {
            if (hasReviewed) return;
            setIsDragging(true);
            updateFromPointer(event.clientX, true);
          }}
          onPointerMove={(event: React.PointerEvent<HTMLDivElement>) => {
            if (hasReviewed) return;
            updateFromPointer(event.clientX, isDragging);
          }}
          onPointerUp={() => {
            setIsDragging(false);
            setHover(0);
          }}
          onPointerLeave={() => {
            setIsDragging(false);
            setHover(0);
          }}
        >
          {Array.from({ length: 5 }).map((_, index) => {
            const starValue = index + 1;

            return (
              <div key={starValue} className="cursor-pointer">
                {shownRating >= starValue ? (
                  <TbStarFilled size={40} className="text-black" />
                ) : shownRating >= starValue - 0.5 ? (
                  <TbStarHalfFilled size={40} className="text-black" />
                ) : (
                  <TbStar size={40} className="text-gray-400" />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-[3rem_1fr] items-center gap-3">
        {profileImageUrl ? (
          <img
            src={profileImageUrl}
            alt="Your profile"
            className="h-12 w-12 rounded-full object-cover"
          />
        ) : (
          <div className="h-12 w-12">
            <PiUserCircleThin size={48} />
          </div>
        )}

        <div className="flex items-center gap-2">
          <textarea
            name="text"
            placeholder="Write your review..."
            className="w-full rounded-xl border p-2 h-10 focus:outline-primary-brown"
            disabled={hasReviewed}
          />

          <button
            type="submit"
            className="cursor-pointer disabled:cursor-not-allowed"
            disabled={hasReviewed}
          >
            <TbSend size={24} />
          </button>
        </div>
      </div>

      {hasReviewed && (
        <p className="text-sm text-gray-600 pt-2 ">
          You have already reviewed this book.
        </p>
      )}
    </Form>
  );
}
