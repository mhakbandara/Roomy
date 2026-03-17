import { Link, NavLink } from "react-router-dom";
import { cn } from "../../utils/cn";
import Button from "../common/Button";

export default function Navbar({ links = [], rightSlot, className }) {
  return (
    <div className={cn("border-b border-slate-200 bg-white", className)}>
      <div className="mx-auto max-w-7xl px-6 h-14 flex items-center justify-between">
        <Link
          to="/dashboard"
          className="font-semibold text-slate-900 tracking-tight"
        >
          Roomify
        </Link>
        <div className="flex items-center gap-3">
          <nav className="hidden md:flex items-center gap-1 text-sm">
            {links.map((l) =>
              l.href ? (
                <a
                  key={l.href}
                  href={l.href}
                  className="px-3 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50"
                >
                  {l.label}
                </a>
              ) : (
                <NavLink
                  key={l.to}
                  to={l.to}
                  className={({ isActive }) =>
                    cn(
                      "px-3 py-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-50",
                      isActive ? "text-slate-900 bg-slate-50" : "",
                    )
                  }
                >
                  {l.label}
                </NavLink>
              ),
            )}
          </nav>
          {rightSlot ? rightSlot : <Button variant="secondary">Account</Button>}
        </div>
      </div>
    </div>
  );
}
