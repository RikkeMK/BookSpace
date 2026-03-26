import { Form, useLoaderData } from "react-router";
import Book from "~/db/models/Book";
import Promotion from "~/db/models/Promotion";
import type { Route } from "./+types/home";
import SearchBar from "~/components/SearchBar";
import BookCarousel from "~/components/BookCarousel";
import Banner from "~/components/Banner";
import { requireUser } from "~/db/session.server";

type CarouselBook = {
  _id: string;
  title: string;
  author?: string[];
  coverImage?: {
    url?: string | null;
  } | null;
};

type Promotion = {
  title: string;
  imageUrl: string;
  link: string;
};

function toCarouselBooks(rawBooks: any[]): CarouselBook[] {
  return rawBooks.map((book) => ({
    _id: String(book._id),
    title: book.title,
    author: book.author,
    coverImage: book.coverImage ?? null,
  }));
}

function toPromotions(rawPromotions: any[]): Promotion[] {
  return rawPromotions
    .map((promotion) => ({
      title: promotion.title,
      imageUrl: promotion.imageUrl,
      link: promotion.link,
    }))
    .filter((promotion) => promotion.imageUrl && promotion.link);
}

export async function loader({ request }: Route.LoaderArgs) {
  const user = await requireUser(request);

  const [
    currentlyReadingRaw,
    recommendedRaw,
    popularRaw,
    shortEscapesRaw,
    top10Raw,
    promotionsRaw,
  ] = await Promise.all([
    Book.find({ ratingsCount: { $gte: 20 } })
      .sort({ updatedAt: -1 })
      .limit(20)
      .lean(),
    Book.find({ rating: { $gte: 4.2 } })
      .sort({ ratingsCount: -1 })
      .limit(20)
      .lean(),
    Book.find().sort({ ratingsCount: -1 }).limit(20).lean(),
    Book.find({ pageCount: { $lte: 250 } })
      .sort({ rating: -1, ratingsCount: -1 })
      .limit(20)
      .lean(),
    Book.find().sort({ rating: -1, ratingsCount: -1 }).limit(10).lean(),
    Promotion.find({ active: true })
      .sort({ order: 1, createdAt: -1 })
      .limit(3)
      .lean(),
  ]);

  return {
    currentlyReading: toCarouselBooks(currentlyReadingRaw),
    recommended: toCarouselBooks(recommendedRaw),
    popular: toCarouselBooks(popularRaw),
    shortEscapes: toCarouselBooks(shortEscapesRaw),
    top10: toCarouselBooks(top10Raw),
    promotions: toPromotions(promotionsRaw),
  };
}

export default function Home() {
  const {
    currentlyReading,
    recommended,
    popular,
    shortEscapes,
    top10,
    promotions,
  } = useLoaderData<typeof loader>();

  return (
    <div>
      <Form action="/logout" method="post">
        <button type="submit">Log out</button>
      </Form>
      <SearchBar />
      <Banner promotions={promotions} />
      {/* BackButton navigate to /search */}
      <BookCarousel
        title="Currently Reading"
        books={currentlyReading}
        moreHref="/search?collection=currently-reading"
      />
      <BookCarousel
        title="Recommended"
        books={recommended}
        moreHref="/search?collection=recommended"
      />
      <BookCarousel
        title="Popular"
        books={popular}
        moreHref="/search?collection=popular"
      />
      <BookCarousel
        title="Short Escapes"
        books={shortEscapes}
        moreHref="/search?collection=short-escapes"
      />
      <BookCarousel
        title="TOP-10 February"
        books={top10}
        moreHref="/search?collection=top10"
      />
    </div>
  );
}
