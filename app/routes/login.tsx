import { data, Form, redirect } from "react-router";
import type { Route } from "./+types/login";
import { authenticator } from "~/db/auth.server";
import { sessionStorage } from "~/db/session.server";

export async function action({ request }: Route.ActionArgs) {
  try {
    const user = await authenticator.authenticate("form", request);
    if (!user) {
      return redirect("/login");
    }

    const session = await sessionStorage.getSession(
      request.headers.get("cookie"),
    );
    session.set("user", user);
    return redirect("/?loggedIn=true", {
      headers: { "Set-Cookie": await sessionStorage.commitSession(session) },
    });
  } catch (error) {
    console.log("Auth error:", error);
    if (error instanceof Error) {
      return data({ error: error.message }, { status: 400 });
    }
  }
}

export default function Login({ actionData }: Route.ComponentProps) {
  return (
    <div>
      <h1>Welcome, Log in to continue</h1>
      <Form method="post">
        <label htmlFor="email">Email</label>
        <input
          id="email"
          type="email"
          name="email"
          placeholder="Email"
          required
        />
        <label htmlFor="password">Password</label>
        <input
          id="password"
          type="password"
          name="password"
          placeholder="Password"
          required
        />
        {actionData?.error && <p>{actionData.error}</p>}
        <button type="submit">Log in</button>
      </Form>
    </div>
  );
}
