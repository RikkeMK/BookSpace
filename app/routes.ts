import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("welcome", "routes/welcome.tsx"),
  route("authScreen", "routes/authScreen.tsx"),
  route("onboarding", "routes/onboarding.tsx"),
  route("search", "routes/search.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("logout", "routes/logout.tsx"),
  route("books/:id", "routes/bookDetails.tsx"),
  route("books/:id/recommended", "routes/recommendedBooks.tsx"),
] satisfies RouteConfig;
