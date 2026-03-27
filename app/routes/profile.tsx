import {
  Link,
  Form,
  data,
  redirect,
  useActionData,
  useLoaderData,
} from "react-router";
import type { Route } from "./+types/profile";
import { sessionStorage } from "~/db/session.server";
import User from "~/db/models/User";
import Review from "~/db/models/Review";
import UserBook from "~/db/models/UserBook";
import {
  PiUserCircle,
  PiUserCircleThin,
  PiUserLight,
  PiUserThin,
} from "react-icons/pi";
import { IoSettingsOutline } from "react-icons/io5";
import {
  BsBookmark,
  BsJournalText,
  BsBook,
  BsStar,
  BsChevronRight,
} from "react-icons/bs";
import PrimaryButton from "~/components/PrimaryButton";
import SecondaryButton from "~/components/SecondaryButton";
import { LuShare } from "react-icons/lu";

export async function action({ request }: Route.ActionArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;

  if (!sessionUser?._id) {
    return redirect("/authScreen");
  }

  const formData = await request.formData();
  const intent = formData.get("intent");

  if (intent !== "updateProfileImage") {
    return data({ error: "Unknown intent" }, { status: 400 });
  }

  const file = formData.get("profileImage");

  if (!file || typeof file === "string") {
    return data({ error: "Please choose an image" }, { status: 400 });
  }

  const uploadedFile = file as Blob;

  if (!(uploadedFile.type || "").startsWith("image/")) {
    return data({ error: "Only image files are allowed" }, { status: 400 });
  }

  if (uploadedFile.size > 8_000_000) {
    return data({ error: "Image must be smaller than 8 MB" }, { status: 400 });
  }

  const imageBase64 = Buffer.from(await uploadedFile.arrayBuffer()).toString(
    "base64",
  );
  const imageUrl = `data:${uploadedFile.type};base64,${imageBase64}`;

  await User.findByIdAndUpdate(sessionUser._id, {
    profileImage: { url: imageUrl },
  });

  return data({ success: true, message: "Profile image updated" });
}

export async function loader({ request }: Route.LoaderArgs) {
  const session = await sessionStorage.getSession(
    request.headers.get("cookie"),
  );
  const sessionUser = session.get("user") as { _id: string } | undefined;

  if (!sessionUser?._id) {
    return { user: null, reviewCount: 0, savedCount: 0 };
  }

  const user = await User.findById(sessionUser._id).lean();
  const reviewCount = await Review.countDocuments({ user: sessionUser._id });
  const savedCount = await UserBook.countDocuments({ user: sessionUser._id });

  return {
    user: user ? { ...user, _id: user._id.toString() } : null,
    reviewCount,
    savedCount,
  };
}

export default function Profile() {
  const loaderData = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();
  const { user, reviewCount, savedCount } = loaderData ?? {
    user: null,
    reviewCount: 0,
    savedCount: 0,
  };

  if (!user) {
    return (
      <div className="grid gap-6 py-6 items-center justify-center text-center">
        <h1 className="font-sans font-semibold text-lg">Profile</h1>

        <div className="grid gap-3 justify-center">
          <div className="w-36 h-36 rounded-full border-2 overflow-hidden flex items-center justify-center cursor-pointer">
            <PiUserThin size={100} />
          </div>
          <h1 className="font-sans font-semibold text-xl">Hi!</h1>
        </div>

        <Link to="/register">
          <PrimaryButton>Get started</PrimaryButton>
        </Link>

        <div className="grid gap-3 mt-6">
          <p>Already have an account?</p>
          <Link to="/login">
            <SecondaryButton>Log In</SecondaryButton>
          </Link>
        </div>
      </div>
    );
  }

  const menuItems = [
    {
      to: "/profile/savedBooks",
      icon: <BsBookmark size={20} />,
      label: "Saved books",
    },
    {
      to: "/profile/notes",
      icon: <BsJournalText size={20} />,
      label: "My notes and quotes",
    },
    {
      to: "/profile/myBooks",
      icon: <BsBook size={20} />,
      label: "My books",
    },
    { to: "/profile/reviews", icon: <BsStar size={20} />, label: "My reviews" },
  ];

  const profileImageUrl = (user as { profileImage?: { url?: string } } | null)
    ?.profileImage?.url;

  return (
    <div className="grid gap-6 py-6">
      <div className="flex justify-between items-center">
        <button aria-label="Share profile">
          <LuShare size={24} />
        </button>
        <h1 className="font-sans font-semibold text-lg">Profile</h1>
        <Link to="/settings">
          <IoSettingsOutline size={24} />
        </Link>
      </div>

      <Form
        method="post"
        encType="multipart/form-data"
        className="flex flex-col items-center gap-2"
      >
        <input type="hidden" name="intent" value="updateProfileImage" />
        <input
          id="profile-image-input"
          type="file"
          name="profileImage"
          accept="image/*"
          className="hidden"
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
        />

        <label
          htmlFor="profile-image-input"
          className="w-36 h-36 rounded-full border-2 overflow-hidden flex items-center justify-center cursor-pointer"
          aria-label="Change profile image"
        >
          {profileImageUrl ? (
            <img
              src={profileImageUrl}
              alt="Profile"
              className="w-full h-full object-cover"
            />
          ) : (
            <PiUserThin size={100} />
          )}
        </label>

        <h2 className="font-sans font-semibold text-md">{user.username}</h2>
        <p className="text-sm font-sans">@{user.username}</p>

        {actionData && "error" in actionData && (
          <p className="text-sm text-red-600">{actionData.error}</p>
        )}
        {actionData && "message" in actionData && (
          <p className="text-sm text-green-700">{actionData.message}</p>
        )}
      </Form>

      <div className="flex justify-around text-center">
        <div>
          <p className="font-bold">{reviewCount}</p>
          <p className="text-md font-sans">Reviews</p>
        </div>
        <div>
          <p className="font-bold">0</p>
          <p className="text-md font-sans">Followers</p>
        </div>
        <div>
          <p className="font-bold">0</p>
          <p className="text-md font-sans">Following</p>
        </div>
      </div>

      <div className="grid gap-4">
        {menuItems.map((item) => (
          <Link
            key={item.to}
            to={item.to}
            className="flex justify-between items-center py-4"
          >
            <div className="flex items-center gap-3">
              {item.icon}
              <span className="font-sans font-semibold text-md">
                {item.label}
              </span>
            </div>
            <BsChevronRight size={24} />
          </Link>
        ))}
      </div>

      <Form
        method="post"
        action="/logout"
        className="fixed left-1/2 -translate-x-1/2 bottom-24 z-20"
      >
        <button
          type="submit"
          className="px-6.5 py-2 bg-primary-brown text-secondary-white rounded-[10px] cursor-pointer grid justify-self-center"
        >
          Log Out
        </button>
      </Form>
    </div>
  );
}
