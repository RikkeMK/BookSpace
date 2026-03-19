import { Authenticator } from "remix-auth";
import { FormStrategy } from "remix-auth-form";
import User from "./models/User";
import bcrypt from "bcryptjs";

export const authenticator = new Authenticator<{ _id: string }>();

authenticator.use(
  new FormStrategy(async ({ form }) => {
    const emailRaw = form.get("email");
    const password = form.get("password");

    if (!emailRaw || typeof emailRaw !== "string" || !emailRaw.trim()) {
      throw new Error("Email is required");
    }

    if (!password || typeof password !== "string" || !password.trim()) {
      throw new Error("Password is required");
    }

    const email = emailRaw.trim().toLowerCase();
    const user = await User.findOne({ email });
    if (!user) {
      throw new Error("Invalid email or password");
    }

    const isValid = await bcrypt.compare(password, user.password);
    if (!isValid) {
      throw new Error("Invalid email or password");
    }

    return { _id: user._id.toString() };
  }),

  "form",
);
