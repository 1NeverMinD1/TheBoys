import { useState } from "react";
import { Link, NavLink, Outlet } from "react-router";
import { useAuth } from "@/store/auth";

const linkClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive
      ? "bg-violet-600/20 text-violet-300"
      : "text-neutral-300 hover:bg-neutral-800 hover:text-white"
  }`;

export function MainLayout() {
  const user = useAuth((s) => s.user);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: "/", label: "Главная", end: true },
    { to: "/clubs", label: "Клубы", end: false },
    { to: "/map", label: "Карта", end: false },
    ...(user ? [{ to: "/profile", label: "Мои брони", end: false }] : []),
    ...(user?.role === "club_admin"
      ? [{ to: "/admin", label: "Кабинет клуба", end: false }]
      : []),
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <header className="sticky top-0 z-[1100] border-b border-neutral-800 bg-neutral-950/80 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4">
          <Link
            to="/"
            onClick={() => setMenuOpen(false)}
            className="text-lg font-black tracking-tight"
          >
            Game<span className="text-violet-400">Clubs</span>
          </Link>

          <nav className="hidden gap-1 md:flex">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            {user ? (
              <Link
                to="/profile"
                className="hidden items-center gap-2 rounded-full border border-neutral-800 py-1 pl-1 pr-3 text-sm transition hover:border-violet-500 sm:flex"
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600 text-xs font-bold">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.name}
              </Link>
            ) : (
              <Link
                to="/login"
                className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold transition hover:bg-violet-500"
              >
                Войти
              </Link>
            )}
            <button
              type="button"
              onClick={() => setMenuOpen((value) => !value)}
              aria-label="Меню"
              className="flex h-10 w-10 flex-col items-center justify-center gap-1.5 rounded-lg border border-neutral-800 md:hidden"
            >
              <span
                className={`h-0.5 w-5 bg-white transition ${menuOpen ? "translate-y-2 rotate-45" : ""}`}
              />
              <span
                className={`h-0.5 w-5 bg-white transition ${menuOpen ? "opacity-0" : ""}`}
              />
              <span
                className={`h-0.5 w-5 bg-white transition ${menuOpen ? "-translate-y-2 -rotate-45" : ""}`}
              />
            </button>
          </div>
        </div>

        {menuOpen && (
          <nav className="space-y-1 border-t border-neutral-800 px-4 py-3 md:hidden">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMenuOpen(false)}
                className={(state) =>
                  `block py-3 text-base ${linkClass(state)}`
                }
              >
                {item.label}
              </NavLink>
            ))}
            {user && (
              <p className="px-3 pt-2 text-sm text-neutral-500">
                Вы вошли как {user.name}
              </p>
            )}
          </nav>
        )}
      </header>
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:py-10">
        <Outlet />
      </main>
      <footer className="border-t border-neutral-800 py-6 text-center text-sm text-neutral-500">
        © {new Date().getFullYear()} GameClubs
      </footer>
    </div>
  );
}
