import { Link, redirect, useLoaderData } from "react-router";
import type { Route } from "./+types/onboarding";
import User from "~/db/models/User";
import { useState } from "react";
import { sessionStorage } from "~/db/session.server";
import Book from "~/db/models/Book";
import BackButton from "~/components/BackButton";
import SearchBar from "~/components/SearchBar";
import SecondaryButton from "~/components/SecondaryButton";
import SelectableTag from "~/components/SelectableTag";
import ProgressBar from "~/components/ProgressBar";
import { useNavigate } from "react-router";
import { CiCircleMinus, CiCirclePlus } from "react-icons/ci";
import Dropdown from "~/components/Dropdown";
import SelectableCard from "~/components/SelectableCard";

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const user = session.get("user") as { _id: string } | undefined;

  //   if (!user?._id) {
  //     throw redirect("/register");
  //   }

  const books = await Book.find().lean();
  return {
    books: books.map((book) => ({ ...book, _id: book._id.toString() })),
  };
}

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const user = session.get("user") as { _id: string } | undefined;

  const formData = await request.formData();
  const favoriteGenres = formData.getAll("genres") as string[];
  const favoriteAuthors = formData.getAll("authors") as string[];
  const dailyGoal = Number(formData.get("dailyGoal"));
  const experienceLevel = formData.get("experienceLevel") as string;

  await User.findByIdAndUpdate(user?._id, {
    favoriteGenres,
    favoriteAuthors,
    "readingGoals.daily": dailyGoal,
    experienceLevel,
    onboardingCompleted: true,
  });

  return redirect("/");
}

const GENRES = [
  "Drama",
  "Horror",
  "Biography",
  "Fantasy",
  "Mystery",
  "Thriller",
  "Travel",
  "Adventure",
  "Fiction",
  "Young Adult",
  "Self-Help",
  "Romance",
  "Science & Nature",
  "Politics",
  "History",
  "Poetry",
  "Classics",
  "True Crime",
  "Religion & Spirituality",
  "Philosophy",
];

const AUTHORS = [
  "Haruki Murakami",
  "Ernest Hemingway",
  "J.K. Rowling",
  "J.R.R. Tolkien",
  "Nora Roberts",
  "Dan Brown",
  "George Orwell",
  "John Green",
  "Colleen Hoover",
  "Nicholas Sparks",
];

const EXPERIENCE_LEVELS = [
  { label: "Beginner", description: "I'm just starting my reading journey." },
  {
    label: "Intermediate",
    description: "I read occasionally and want to explore more.",
  },
  {
    label: "Advanced",
    description: "I'm a seasoned reader looking for new challenges.",
  },
];

export default function Onboarding() {
  const { books } = useLoaderData<typeof loader>();

  const [step, setStep] = useState(1);
  const totalSteps = 5;
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedAuthors, setSelectedAuthors] = useState<string[]>([]);
  const [dailyGoal, setDailyGoal] = useState(30);
  const [goalUnit, setGoalUnit] = useState("minutes");
  const [experienceLevel, setExperienceLevel] = useState("");

  const navigate = useNavigate();

  function toggleGenre(genre: string) {
    setSelectedGenres((prev) =>
      prev.includes(genre)
        ? prev.filter((genre) => genre !== genre)
        : [...prev, genre],
    );
  }

  function toggleAuthor(author: string) {
    setSelectedAuthors((prev) =>
      prev.includes(author)
        ? prev.filter((author) => author !== author)
        : [...prev, author],
    );
  }

  return (
    <div className="grid py-5">
      {step === 1 && (
        <div>
          <div className="flex justify-between pt-6 pb-8">
            <button onClick={() => setStep((step) => step - 1)}>
              <BackButton to="#" />
            </button>
            <button onClick={() => setStep(2)} className="cursor-pointer">
              Skip
            </button>
          </div>
          <div className="grid gap-3 pb-9">
            <h1>Let’s Start with Your Favorite Books!</h1>
            <p>
              What do you love to read? Select your favorite books to help us
              recommend other books you’ll enjoy.
            </p>
          </div>
          {/* Currently not functional */}
          <SearchBar placeholder="Search" action="#" />
          <div className="overflow-y-auto h-100 mt-3">
            <div className="grid grid-cols-4 gap-2">
              {books.map((book) => (
                <img
                  key={book._id}
                  src={book.coverImage?.url ?? ""}
                  alt={book.title}
                  className="aspect-2/3 w-full object-cover rounded"
                />
              ))}
            </div>
          </div>
          <div className="mt-8">
            <ProgressBar currentStep={step} totalSteps={totalSteps} />
          </div>
          <SecondaryButton
            onClick={() => setStep(2)}
            className="cursor-pointer mt-4"
          >
            Next
          </SecondaryButton>
        </div>
      )}
      {step === 2 && (
        <div>
          <div className="flex justify-between pt-6 pb-8">
            <button onClick={() => setStep((step) => step - 1)}>
              <BackButton to="#" />
            </button>
            <button onClick={() => setStep(3)} className="cursor-pointer">
              Skip
            </button>
          </div>
          <div className="grid gap-3 pb-9">
            <h1>What’s Your Favorite Genres?</h1>
            <p>
              What do you love to read? Select your favorite genres to help us
              recommend books you’ll enjoy.
            </p>
          </div>

          {/* Currently not functional */}
          <SearchBar placeholder="Search" action="#" />
          <div className="mt-3 flex flex-wrap gap-2">
            {GENRES.map((genre) => (
              <SelectableTag
                label={genre}
                onToggle={() => toggleGenre(genre)}
                selected={selectedGenres.includes(genre)}
              />
            ))}
          </div>
          <div className="mt-8">
            <ProgressBar currentStep={step} totalSteps={totalSteps} />
          </div>
          <SecondaryButton
            onClick={() => setStep(3)}
            className="cursor-pointer mt-4"
          >
            Next
          </SecondaryButton>
        </div>
      )}
      {step === 3 && (
        <div>
          <div className="flex justify-between pt-6 pb-9">
            <button onClick={() => setStep((step) => step - 1)}>
              <BackButton to="#" />
            </button>
            <button onClick={() => setStep(4)} className="cursor-pointer">
              Skip
            </button>
          </div>
          <div className="grid gap-3 pb-8">
            <h1>Who Are Your Go-To Authors?</h1>
            <p>
              Tell us your favorite authors so we can suggest books and authors
              similar to your taste.
            </p>
          </div>
          {/* Currently not functional */}
          <SearchBar placeholder="Search" action="#" />
          <div className="mt-3 flex flex-wrap gap-2">
            {AUTHORS.map((author) => (
              <SelectableTag
                label={author}
                onToggle={() => toggleAuthor(author)}
                selected={selectedAuthors.includes(author)}
              />
            ))}
          </div>
          <div className="mt-8">
            <ProgressBar currentStep={step} totalSteps={totalSteps} />
          </div>
          <SecondaryButton
            onClick={() => setStep(4)}
            className="cursor-pointer mt-4"
          >
            Next
          </SecondaryButton>
        </div>
      )}
      {step === 4 && (
        <div>
          <div className="flex justify-between pt-6 pb-9">
            <button onClick={() => setStep((step) => step - 1)}>
              <BackButton to="#" />
            </button>
            <button onClick={() => setStep(5)} className="cursor-pointer">
              Skip
            </button>
          </div>
          <div className="grid gap-3">
            <h1>What’s Your Daily Reading Goal?</h1>
            <p>
              Whether it’s finishing a book every week or diving deep into a
              long series, choose your reading goals, and we’ll help you get
              there.
            </p>
          </div>
          <div className="mt-20">
            <div className="mt-8 text-center mb-6"></div>
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setDailyGoal((prev) => Math.max(0, prev - 10))}
              >
                <CiCircleMinus size={76} />
                <span>-10</span>
              </button>
              <div className="grid justify-items-center gap-6">
                <div className="text-6xl font-bold">{dailyGoal}</div>
                <div className="text-lg text-gray-600 ">{goalUnit}</div>
                <Dropdown
                  options={["minutes", "hours"]}
                  value={goalUnit}
                  onChange={setGoalUnit}
                />
              </div>

              <button
                type="button"
                onClick={() => setDailyGoal((prev) => prev + 10)}
              >
                <CiCirclePlus size={76} />
                <span>+10</span>
              </button>
            </div>
          </div>
          <div className="mt-8">
            <ProgressBar currentStep={step} totalSteps={totalSteps} />
          </div>
          <SecondaryButton
            onClick={() => setStep(5)}
            className="cursor-pointer mt-4"
          >
            Next
          </SecondaryButton>
        </div>
      )}
      {step === 5 && (
        <div>
          <div className="flex justify-between pt-6 pb-9">
            <button onClick={() => setStep((step) => step - 1)}>
              <BackButton to="#" />
            </button>
            <button onClick={() => navigate("/")} className="cursor-pointer">
              Skip
            </button>
          </div>
          <div className="grid gap-3">
            <h1>What's Your Reading Experience Level?</h1>
            <p>
              Let us know your reading experience so we can tailor
              recommendations that fit your journey.
            </p>
          </div>
          <div className="mt-9 flex flex-wrap gap-3">
            {EXPERIENCE_LEVELS.map((level) => (
              <SelectableCard
                key={level.label}
                title={level.label}
                description={level.description}
                onSelect={() => setExperienceLevel(level.label)}
                selected={experienceLevel === level.label}
              />
            ))}
          </div>
          <div className="mt-8">
            <ProgressBar currentStep={step} totalSteps={totalSteps} />
          </div>
          <SecondaryButton
            onClick={() => navigate("/")}
            className="cursor-pointer mt-4"
          >
            Finish
          </SecondaryButton>
        </div>
      )}
    </div>
  );
}
