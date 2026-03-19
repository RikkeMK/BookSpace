import User from "~/db/models/User";
import type { Route } from "./+types/register";
import { data, Form, redirect } from "react-router";
import bcrypt from "bcryptjs";
import { sessionStorage } from "~/db/session.server";

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const email = formData.get("email") as string;
  const password = formData.get("password") as string;
  const username = formData.get("username") as string;

  try {
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return data({ error: "Email already in use" }, { status: 400 });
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
    return redirect("/", {
      headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
    });
  } catch (error) {
    return data({ error: "Registration failed" }, { status: 400 });
  }
}

export default function Register({ actionData }: Route.ComponentProps) {
  return (
    <div>
      <h1>Welcome, Sign Up to continue</h1>
      <Form method="post">
        <div>
          <label htmlFor="username">Name</label>
          <input type="text" name="username" placeholder="Username" required />
        </div>
        <div>
          <label htmlFor="email">Email</label>
          <input type="email" name="email" placeholder="Email" required />
        </div>
        <div>
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            placeholder="Password"
            required
          />
        </div>
        {actionData?.error && <p>{actionData.error}</p>}

        <button type="submit">Sign Up</button>
      </Form>
    </div>
  );
}
