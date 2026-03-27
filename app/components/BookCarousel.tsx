import { BsChevronRight } from "react-icons/bs";
import { Link } from "react-router";

type CarouselBook = {
  _id: string;
  title: string;
  author?: string[];
  coverImage?: {
    url?: string | null;
  } | null;
};

type BookCarouselProps = {
  title: string;
  books: CarouselBook[];
  moreHref: string;
};

export default function BookCarousel({
  title,
  books,
  moreHref,
}: BookCarouselProps) {
  if (!books?.length) {
    return (
      <div className="grid gap-3 py-5">
        <h2 className="font-display text-xl">{title}</h2>
        <p>No books found</p>
      </div>
    );
  }
  return (
    <div className="grid gap-3 pt-5">
      <div className="flex justify-between">
        <h2 className="font-sans text-lg font-semibold">{title}</h2>
        {moreHref && (
          <Link to={moreHref} className="flex items-center">
            More <BsChevronRight size={14} />
          </Link>
        )}
      </div>

      <div className="flex gap-4 overflow-x-auto snap-x-mandatory">
        {books.map((book) => (
          <Link
            to={`/books/${String(book._id)}`}
            key={String(book._id)}
            className="snap-start w-30 sm:w-36 md:w-48 lg:w-52 shrink-0"
          >
            <img
              src={book.coverImage?.url ?? ""}
              alt={`Cover for ${book.title}`}
              className="aspect-2/3 rounded-lg w-full object-cover"
            />
            <h3 className="font-display text-left text-lg mt-1.5 line-clamp-2">
              {book.title}
            </h3>
          </Link>
        ))}
      </div>
    </div>
  );
}
