import { createBrowserRouter } from "react-router";
import { MainLayout } from "@/app/layout/MainLayout";
import { HomePage } from "@/pages/HomePage";
import { CatalogPage } from "@/pages/CatalogPage";
import { MapPage } from "@/pages/MapPage";
import { ClubPage } from "@/pages/ClubPage";
import { BookingPage } from "@/pages/BookingPage";
import { NotFoundPage } from "@/pages/NotFoundPage";
import { LoginPage } from "@/pages/LoginPage";
import { ProfilePage } from "@/pages/ProfilePage";
import { AdminPage } from "@/pages/AdminPage";

export const router = createBrowserRouter([
  {
    path: "/",
    element: <MainLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: "clubs", element: <CatalogPage /> },
      { path: "clubs/:clubId", element: <ClubPage /> },
      { path: "clubs/:clubId/booking", element: <BookingPage /> },
      { path: "map", element: <MapPage /> },
      { path: "login", element: <LoginPage /> },
      { path: "profile", element: <ProfilePage /> },
      { path: "admin", element: <AdminPage /> },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
