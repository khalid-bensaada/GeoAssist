import { Link } from "react-router-dom";
import StatusBadge from "../common/StatusBadge";
import { formatDate } from "../../utils/formatDate";
import { formatSecteur } from "../../utils/formatSecteur";

export default function InterventionCard({
  intervention,
  to,
  highlight = false,
}) {
  const borderClass = highlight
    ? "border-blue-500 ring-2 ring-blue-200"
    : "border-slate-200";

  return (
    <li
      className={`flex flex-wrap items-start justify-between gap-3 rounded-xl border bg-white p-4 shadow-sm ${borderClass}`}
    >
      <div className="space-y-1">
        <div className="flex flex-wrap items-center gap-2">
          <p className="font-medium">{intervention.titre}</p>
          {highlight && (
            <span className="rounded bg-blue-600 px-1.5 py-0.5 text-xs font-medium text-white">
              Active mission
            </span>
          )}
        </div>
        <p className="text-sm text-slate-600">{intervention.site?.name}</p>
        <p className="text-sm text-slate-500">
          {formatSecteur(intervention.secteur)}
        </p>
        <p className="text-xs text-slate-400">
          {formatDate(intervention.createdAt)}
        </p>
      </div>

      <div className="flex flex-col items-end gap-2">
        <StatusBadge statut={intervention.statut} />
        <Link
          to={to}
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Details
        </Link>
      </div>
    </li>
  );
}
