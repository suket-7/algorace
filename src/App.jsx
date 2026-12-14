import { Moon, Sun } from "lucide-react";
import { useEffect } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router";
import { useTheme } from "./hooks/useTheme";
import HomePage from "./pages/HomePage";
import PathPage from "./pages/PathPage";
import RacePage from "./pages/RacePage";
import SortPage from "./pages/SortPage";

const TITLES = { "/": "AlgoRace", "/sorting": "Sorting · AlgoRace", "/pathfinding": "Pathfinding · AlgoRace", "/race": "Race · AlgoRace" };
const LINKS = [["/sorting", "Sorting"], ["/pathfinding", "Pathfinding"], ["/race", "Race"]];

export default function App() {
  const [theme, toggleTheme] = useTheme();
  const { pathname } = useLocation();
  useEffect(() => {
    document.title = TITLES[pathname] ?? "AlgoRace";
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-x-4 px-4 py-3 sm:px-6">
        <Link to="/" className="text-lg font-extrabold [font-stretch:118%]">AlgoRace</Link>
        <nav className="flex gap-3 max-[374px]:order-last max-[374px]:w-full text-sm sm:ml-auto font-medium sm:gap-6 sm:text-base">
          {LINKS.map(([to, label]) => (
            <NavLink key={to} to={to} className={({ isActive }) => `border-b-2 py-2 ${isActive ? "border-clay" : "border-transparent text-soft hover:text-ink"}`}>{label}</NavLink>
          ))}
        </nav>
        <button type="button" onClick={toggleTheme} aria-label={theme === "dark" ? "Use light mode" : "Use dark mode"} className="-mr-2 ml-auto rounded p-2 sm:ml-0 text-soft hover:text-ink">
          {theme === "dark" ? <Sun size={20} /> : <Moon size={20} />}
        </button>
      </header>
      <main className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/sorting" element={<SortPage />} />
          <Route path="/pathfinding" element={<PathPage />} />
          <Route path="/race" element={<RacePage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      <footer className="mx-auto w-full max-w-6xl px-4 py-8 text-sm text-soft sm:px-6">
        Built by Suket Nayak with React and Canvas. <a className="underline underline-offset-4 hover:text-ink" href="https://github.com/suket-7">GitHub</a>
      </footer>
    </div>
  );
}

function NotFound() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
      <h1 className="text-3xl">This page doesn&apos;t exist</h1>
      <p className="mt-3"><Link to="/" className="underline underline-offset-4">Go to the start</Link></p>
    </div>
  );
}
