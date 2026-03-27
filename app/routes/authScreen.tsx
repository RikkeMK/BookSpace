import { Link, useLoaderData, useNavigate } from "react-router";
import type { Route } from "./+types/authScreen";
import { sessionStorage } from "~/db/session.server";
import Book from "~/db/models/Book";
import PrimaryButton from "~/components/PrimaryButton";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const user = session.get("user") as { _id: string } | undefined;

  const booksRaw = await Book.aggregate([{ $sample: { size: 8 } }]);

  return {
    books: booksRaw.map((book) => ({
      _id: String(book._id),
      title: book.title,
      coverImage: book.coverImage?.url ?? null,
    })),
  };
}

export default function AuthScreen() {
  const { books } = useLoaderData<typeof loader>();
  const navigate = useNavigate();

  return (
    <div className="grid gap-9 py-5">
      <Link to="/login" className="justify-self-end">
        <button className="w-32 border-[1.5px] border-primary-brown p-2.5 rounded-[10px] cursor-pointer">
          Log in
        </button>
      </Link>

      <div className="grid grid-cols-4 gap-2 -mx-8">
        {books.map((book) => (
          <img
            key={book._id}
            src={book.coverImage ?? undefined}
            alt={`Cover of ${book.title}`}
            draggable={false}
            className="aspect-2/3 w-full object-cover"
          />
        ))}
      </div>

      <div>
        <h1 className="font-display text-3xl">
          Dive in with Book Space, where books meet
          <br /> connection
        </h1>
      </div>

      <div className="grid gap-3.5 ">
        <PrimaryButton
          onClick={() => navigate("/register")}
          className="cursor-pointer"
        >
          Create an account
        </PrimaryButton>

        <Link to="/search" className="w-full grid justify-items-center">
          <button className="w-43 p-2.5 cursor-pointer">
            Explore the app first
          </button>
        </Link>
      </div>
    </div>
  );
}
