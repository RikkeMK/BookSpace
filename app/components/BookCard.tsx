import { useEffect, useState } from "react";
import { BsBookmark, BsBookmarkFill } from "react-icons/bs";
import { Link, useFetcher } from "react-router";

type BookCardProps = {
  _id: string;
  title: string;
  author?: string[];
  isSaved?: boolean;
  coverImage?: {
    url?: string | null;
  } | null;
};

export default function BookCard({
  _id,
  title,
  author,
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
        <div>
          <div className="grid gap-1">
            <div className="flex justify-between items-start">
              <h3 className="flex-1 pr-2 font-display text-xl">{title}</h3>
            </div>

            <p className="font-sans text-xs">by {author?.join(", ")}</p>
          </div>

          {/* Rating display */}

          {/* Reading mode button */}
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
