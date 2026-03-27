import { data, Form, redirect } from "react-router";
import type { Route } from "./+types/login";
import { authenticator } from "~/db/auth.server";
import { sessionStorage } from "~/db/session.server";
import BackButton from "~/components/BackButton";
import PrimaryButton from "~/components/PrimaryButton";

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
    <div className="min-h-dvh flex flex-col gap-4 py-5">
      <button>
        <BackButton to="/authScreen" />
      </button>
      <h1 className="font-display text-3xl mt-8">
        Welcome,
        <br />
        Log in to continue
      </h1>
      <Form method="post" className="flex flex-1 flex-col gap-3">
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
          Log in
        </PrimaryButton>
      </Form>
    </div>
  );
}
