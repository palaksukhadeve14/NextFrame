import { Link } from "react-router-dom";
import LogoMark from "./LogoMark";

export default function Logo({ to = "/" }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5 font-display text-lg font-semibold tracking-tight text-paper">
      <span className="grid h-9 w-9 place-items-center bg-frame border border-paper">
        <LogoMark size={22} />
      </span>
      NextFrame
    </Link>
  );
}
