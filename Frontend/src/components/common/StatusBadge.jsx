import { STATUT_LABELS } from "../../utils/constants";

const STATUT_CLASSES = {
  a_prendre_en_charge: "bg-amber-100 text-amber-800",
  affectee: "bg-blue-100 text-blue-800",
  en_cours: "bg-violet-100 text-violet-800",
  terminee: "bg-green-100 text-green-800",
};

export default function StatusBadge({ statut }) {
  const classes = STATUT_CLASSES[statut] || "bg-slate-100 text-slate-700";

  return (
    <span
      className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-medium ${classes}`}
    >
      {STATUT_LABELS[statut] || statut}
    </span>
  );
}
