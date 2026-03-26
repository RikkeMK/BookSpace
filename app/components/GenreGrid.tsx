import { Link } from "react-router";

type GenreGridProps = {
  genreData: { genre: string; covers: string[] }[];
  selectedGenre?: string;
};

export const chosenGenres = [
  "Romance",
  "Thriller",
  "Fiction",
  "Fantasy",
  "Drama",
  "Classics",
  "Mystery",
  "Adventure",
];

export default function GenreGrid({
  genreData,
  selectedGenre,
}: GenreGridProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-3 gap-5">
      {genreData.map((genre) => (
        <Link
          to={`/search?genre=${encodeURIComponent(genre.genre)}&tab=genres`}
          key={genre.genre}
          className="flex-1 aspect-3/2 min-w-36 overflow-hidden relative rounded-lg border-2"
        >
          <div className="grid grid-cols-3 gap-2 h-full">
            {[...Array(6)].map((_, index) => (
              <img
                key={index}
                src={genre.covers[index % genre.covers.length]}
                alt={`${genre.genre} `}
                className="aspect-2/3 w-full object-cover"
              />
            ))}
          </div>
          {/* Overlay color has to be changed */}
          <div className="absolute inset-0 bg-primary-brown/66" />
          {/* Text color and font have to be changed */}
          <h1 className="absolute bottom-2 left-2 text-secondary-white font-display text-[26px]">
            {genre.genre}
          </h1>
        </Link>
      ))}
    </div>
  );
}
