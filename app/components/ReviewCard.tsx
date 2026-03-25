import { PiUserCircleThin } from "react-icons/pi";
import { TbDots, TbStar, TbStarFilled, TbStarHalfFilled } from "react-icons/tb";

type ReviewCardProps = {
  review: {
    rating: number;
    text?: string;
    createdAt: string;
    user: { username: string; profileImage?: { url: string } };
    book: { title: string; coverImage?: { url: string } };
  };
  variant: "bookDetails" | "profile";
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

export default function ReviewCard({ review, variant }: ReviewCardProps) {
  const imageUrl =
    variant === "bookDetails"
      ? review.user.profileImage?.url
      : review.book.coverImage?.url;

  const safeRating = Math.max(0, Math.min(5, Number(review.rating) || 0));
  const roundedToHalf = Math.round(safeRating * 2) / 2;

  const date = formatDateWithOrdinal(review.createdAt);
  return (
    <div className="grid gap-2">
      <div className="flex justify-between">
        <div className="flex gap-2 items-center">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={
                variant === "bookDetails"
                  ? `${review.user.username ?? "User"}'s profile`
                  : `${review.book.title ?? "Book"} cover`
              }
            />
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
            {/* Change all star rating colors */}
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

        <div className="grid gap-1 items-center justify-items-end">
          <TbDots size={18} />
          <p>{date}</p>
        </div>
      </div>
      <p>{review.text}</p>
    </div>
  );
}
