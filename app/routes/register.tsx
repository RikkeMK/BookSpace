import User from "~/db/models/User";
import type { Route } from "./+types/register";
import { data, Form, redirect, useNavigate } from "react-router";
import bcrypt from "bcryptjs";
import { sessionStorage } from "~/db/session.server";
import BackButton from "~/components/BackButton";
import PrimaryButton from "~/components/PrimaryButton";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const emailRaw = formData.get("email");
  const passwordRaw = formData.get("password");
  const usernameRaw = formData.get("username");

  if (
    typeof emailRaw !== "string" ||
    typeof passwordRaw !== "string" ||
    typeof usernameRaw !== "string"
  ) {
    return data({ error: "Invalid form submission" }, { status: 400 });
  }

  const email = emailRaw.trim().toLowerCase();
  const password = passwordRaw.trim();
  const username = usernameRaw.trim();

  if (!email || !password || !username) {
    return data({ error: "All fields are required" }, { status: 400 });
  }
  try {
    const existingEmail = await User.findOne({ email });
    if (existingEmail) {
      return data({ error: "Email already in use" }, { status: 400 });
    }

    const existingUsername = await User.findOne({ username });
    if (existingUsername) {
      return data({ error: "Username already in use" }, { status: 400 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      email,
      password: hashedPassword,
      username,
    });

    const session = await sessionStorage.getSession(
      request.headers.get("cookie"),
    );
    session.set("user", { _id: user._id.toString() });
    return redirect("/welcome", {
      headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
    });
  } catch (error) {
    return data({ error: "Registration failed" }, { status: 500 });
  }
}

export default function Register({ actionData }: Route.ComponentProps) {
  const navigate = useNavigate();
  return (
    <div className="min-h-dvh flex flex-col gap-4 py-5">
      <button>
        <BackButton to="/authScreen" />
      </button>
      <h1 className="font-display text-3xl mt-8">
        Welcome,
        <br />
        Sign Up to continue
      </h1>
      <Form method="post" className="flex flex-1 flex-col gap-3">
        <div className="grid">
          <label htmlFor="username" className="font-sans text-xs">
            Name
          </label>
          <input
            id="username"
            type="text"
            name="username"
            placeholder="Username"
            required
            className="h-14 border rounded-[10px]"
          />
        </div>
        <div className="grid">
          <label htmlFor="email" className="font-sans text-xs">
            Email
          </label>
          <input
            id="email"
            type="email"
            name="email"
            placeholder="Email"
            required
            className="h-14 border rounded-[10px]"
          />
        </div>
        <div className="grid">
          <label htmlFor="password" className="font-sans text-xs">
            Password
          </label>
          <input
            id="password"
            type="password"
            name="password"
            placeholder="Password"
            required
            className="h-14 border rounded-[10px]"
          />
        </div>
        {actionData?.error && <p>{actionData.error}</p>}

        <PrimaryButton type="submit" className="mt-auto mb-8 cursor-pointer">
          Sign Up
        </PrimaryButton>
      </Form>
    </div>
  );
}
