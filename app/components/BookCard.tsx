import { useEffect, useState } from "react";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { TbStar, TbStarFilled, TbStarHalfFilled } from "react-icons/tb";
import { Link, useFetcher } from "react-router";

type BookCardProps = {
  _id: string;
  title: string;
  author?: string[];
  rating?: number | null;
  isSaved?: boolean;
  coverImage?: {
    url?: string | null;
  } | null;
};

export default function BookCard({
  _id,
  title,
  author,
  rating,
  isSaved: initialIsSaved = false,
  coverImage,
}: BookCardProps) {
  const fetcher = useFetcher<{ success?: boolean; saved?: boolean }>();
  const [isSaved, setIsSaved] = useState(initialIsSaved);

  useEffect(() => {
    setIsSaved(initialIsSaved);
  }, [initialIsSaved]);

  useEffect(() => {
    if (fetcher.data?.success && typeof fetcher.data.saved === "boolean") {
      setIsSaved(fetcher.data.saved);
    }
  }, [fetcher.data]);

  const isSubmitting =
    fetcher.state !== "idle" && fetcher.formData?.get("intent") === "saveBook";
  const showFilledBookmark = isSaved;

  return (
    <div className="relative pr-11">
      <Link to={`/books/${_id}`} className="grid grid-cols-2 gap-2.5 ">
        <img
          src={coverImage?.url ?? ""}
          alt={`Cover for ${title}`}
          className="aspect-2/3 w-full rounded-lg"
        />
        <div className="flex h-full flex-col">
          <div className="grid gap-1">
            <div className="flex justify-between items-start">
              <h3 className="flex-1 pr-2 font-display text-xl">{title}</h3>
            </div>

            <p className="font-sans text-xs pb-3">by {author?.join(", ")}</p>

            {typeof rating === "number" && (
              <div
                className="flex items-center gap-0.5"
                aria-label={`Rating ${rating.toFixed(1)} out of 5`}
              >
                {Array.from({ length: 5 }).map((_, index) => {
                  const starValue = index + 1;

                  if (rating >= starValue) {
                    return (
                      <TbStarFilled
                        key={starValue}
                        size={19}
                        aria-hidden="true"
                      />
                    );
                  }

                  if (rating >= starValue - 0.5) {
                    return (
                      <TbStarHalfFilled
                        key={starValue}
                        size={19}
                        aria-hidden="true"
                      />
                    );
                  }

                  return (
                    <TbStar
                      key={starValue}
                      size={19}
                      aria-hidden="true"
                      className="text-secondary-gray"
                    />
                  );
                })}
              </div>
            )}
          </div>

          <button
            aria-label="Reading mode"
            className="mt-auto border-[1.5px] cursor-pointer border-primary-brown rounded-lg px-3 py-2"
          >
            Reading mode
          </button>
        </div>
      </Link>
      <fetcher.Form
        method="post"
        action={`/books/${_id}`}
        className="absolute top-0 right-0"
      >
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
          className="cursor-pointer "
        >
          {showFilledBookmark ? (
            <BsBookmarkFill size={24} className="text-primary-brown" />
          ) : (
            <BsBookmark size={24} className="text-primary-brown" />
          )}
        </button>
      </fetcher.Form>
    </div>
  );
}
