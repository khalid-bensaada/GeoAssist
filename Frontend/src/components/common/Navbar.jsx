import { NavLink, useNavigate } from "react-router-dom";
import useAuth from "../../hooks/useAuth";
import { ROLES } from "../../utils/constants";

const LINKS = {
  [ROLES.CLIENT]: [
    { to: "/client/sites", label: "Sites" },
    { to: "/client/interventions/nouvelle", label: "Signaler" },
    { to: "/client/interventions", label: "Mes interventions", end: true },
    { to: "/client/statistiques", label: "Statistiques" },
  ],
  [ROLES.TECHNICIEN]: [
    { to: "/technicien/position", label: "Position" },
    { to: "/technicien/rechercher", label: "Rechercher" },
    { to: "/technicien/missions", label: "Mes missions" },
  ],
};

function linkClass({ isActive }) {
  const base = "rounded-md px-3 py-2 text-sm font-medium transition-colors";

  return isActive
    ? `${base} bg-blue-600 text-white`
    : `${base} text-slate-600 hover:bg-slate-100`;
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const links = LINKS[user.role] || [];

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <ul className="flex flex-wrap items-center gap-1">
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} className={linkClass}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-3">
          <span className="text-sm text-slate-700">{user.name}</span>
          <button
            type="button"
            onClick={handleLogout}
            className="rounded-md border border-slate-300 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100"
          >
            Logout
          </button>
        </div>
      </div>
    </nav>
  );
}
