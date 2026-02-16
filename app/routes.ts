import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),

  // Authenticated routes wrapped in a layout
  route("app", "routes/layout.tsx", [
    index("routes/overview.tsx"),
    route("calendar", "routes/calendar.tsx"),
    route("trash", "routes/trash.tsx"),
    route("profile", "routes/profile.tsx"),
    route("list/:id", "routes/list-details.tsx"),
  ]),
] satisfies RouteConfig;
