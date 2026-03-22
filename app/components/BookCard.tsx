import { BsBookmark } from "react-icons/bs";
import { Link } from "react-router";

type BookCardProps = {
  _id: string;
  title: string;
  author?: string[];
  coverImage?: {
    url?: string | null;
  } | null;
};

export default function BookCard({
  _id,
  title,
  author,
  coverImage,
}: BookCardProps) {
  return (
    <div className="relative pr-11">
      <Link to={`/books/${_id}`} className="grid grid-cols-2 gap-2.5 ">
        <img
          src={coverImage?.url ?? ""}
          alt={`Cover for ${title}`}
          className="aspect-2/3 w-full rounded-lg"
        />
        <div>
          <div className="flex justify-between items-start">
            <h3 className="flex-1 pr-2">{title}</h3>
          </div>

          <p>by {author?.join(", ")}</p>

          {/* Rating display */}

          {/* Reading mode button */}
        </div>
      </Link>
      <button
        onClick={(event) => event.preventDefault()}
        aria-label="Save book"
        className="absolute top-0 right-0"
      >
        <BsBookmark size={24} />
      </button>
    </div>
  );
}
