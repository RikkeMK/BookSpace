import { useLoaderData } from "react-router";
import type { Route } from "./+types/profile.savedBooks";
import { sessionStorage } from "~/db/session.server";
import { redirect, Link } from "react-router";
import UserBook from "~/db/models/UserBook";
import BackButton from "~/components/BackButton";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;
  if (!sessionUser?._id) throw redirect("/login");

  const savedBooksRaw = await UserBook.find({ user: sessionUser._id })
    .populate({ path: "book", select: "title coverImage _id" })
    .lean();

  const savedBooks = (savedBooksRaw as any[]).map((userBook) => ({
    _id: String(userBook._id),
    status: userBook.status,
    book: {
      _id: String(userBook.book._id),
      title: userBook.book.title,
      coverImage: userBook.book.coverImage ?? undefined,
    },
  }));

  return { savedBooks };
}

export default function ProfileSaved() {
  const { savedBooks } = useLoaderData<typeof loader>();

  return (
    <div className="grid gap-6 py-6">
      <div className="grid grid-cols-3 items-center">
        <BackButton to="/profile" />
        <h1 className="justify-self-center font-sans font-semibold">
          Saved books
        </h1>
      </div>
      <span className="block h-[0.5px] bg-secondary-black/10"></span>

      {savedBooks.length > 0 ? (
        <div className="grid grid-cols-3 gap-3">
          {savedBooks.map((userBook) => (
            <Link key={userBook._id} to={`/books/${userBook.book._id}`}>
              <img
                src={userBook.book.coverImage?.url ?? ""}
                alt={`Cover for ${userBook.book.title}`}
                className="aspect-2/3 w-full object-cover rounded-lg"
              />
              <h3 className="font-display text-lg mt-1.5">
                {userBook.book.title}
              </h3>
            </Link>
          ))}
        </div>
      ) : (
        <p>No saved books yet</p>
      )}
    </div>
  );
}
