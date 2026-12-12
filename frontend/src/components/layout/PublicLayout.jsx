import { Link, Outlet } from "react-router-dom";
import Logo from "./Logo";
import Button from "../ui/Button";
import { useAuth } from "../../context/AuthContext";

export function Navbar() {
  const { user } = useAuth();
  return (
    <div className="sticky top-0 z-30 border-b border-line/70 bg-ink-900/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-5 sm:px-8" aria-label="Main">
        <Logo />
        <div className="hidden items-center gap-7 text-[0.82rem] text-muted md:flex">
          <Link to="/#how" className="hover:text-paper">How to Start</Link>
          <Link to="/#reflection" className="hover:text-paper">AI Reflection</Link>
          <Link to="/#control" className="hover:text-paper">Your Control</Link>
        </div>
        <div className="flex items-center gap-2">
          {user ? (
            <Button to="/dashboard" size="sm">Open dashboard</Button>
          ) : (
            <>
              <Button to="/login" variant="secondary" size="sm">Log in</Button>
              <Button to="/register" size="sm">Register</Button>
            </>
          )}
        </div>
      </nav>
    </div>
  );
}

export function Footer() {
  return (
    <footer className="border-t border-line/70 px-5 py-10 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4">
        <div>
          <Logo />
          <p className="mt-2 text-sm text-muted">Look back. Shape what comes next.</p>
        </div>
        <p className="max-w-xs text-xs text-faint">The student stays in control. AI only assists when invited.</p>
      </div>
    </footer>
  );
}

/** Public pages sit inside the sage "frame" from the landing-page reference. */
export default function PublicLayout() {
  return (
    <div className="min-h-screen">
      <div className="mx-auto min-h-screen max-w-[1180px] border-x border-frame bg-ink-900">
        <Navbar />
        <Outlet />
        <Footer />
      </div>
    </div>
  );
}
