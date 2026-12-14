import { STATUT_LABELS } from "../../utils/constants";
import { formatDate } from "../../utils/formatDate";
import { cardClass } from "../../utils/styles";

function buildEntries(historique = [], notes = []) {
  const statusEntries = historique.map((item, index) => ({
    key: `statut-${index}`,
    type: "statut",
    text: STATUT_LABELS[item.statut] || item.statut,
    actor: item.acteur,
    date: item.date,
  }));

  const noteEntries = notes.map((item, index) => ({
    key: `note-${index}`,
    type: "note",
    text: item.texte,
    actor: item.auteur,
    date: item.date,
  }));

  return [...statusEntries, ...noteEntries].sort(
    (first, second) => new Date(first.date) - new Date(second.date),
  );
}

export default function JournalList({ historique, notes }) {
  const entries = buildEntries(historique, notes);

  return (
    <section className={`${cardClass} space-y-3`}>
      <h2 className="text-lg font-semibold">Journal</h2>

      {entries.length === 0 ? (
        <p className="text-sm text-slate-500">No entries yet.</p>
      ) : (
        <ul className="space-y-3">
          {entries.map((entry) => (
            <li key={entry.key} className="border-l-4 border-slate-200 pl-3">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span
                  className={`rounded px-1.5 py-0.5 font-medium ${
                    entry.type === "statut"
                      ? "bg-blue-100 text-blue-800"
                      : "bg-slate-100 text-slate-700"
                  }`}
                >
                  {entry.type === "statut" ? "Status" : "Note"}
                </span>
                <span>
                  {entry.actor?.name || "Unknown"}
                  {entry.actor?.role ? ` (${entry.actor.role})` : ""}
                </span>
                <span>{formatDate(entry.date)}</span>
              </div>
              <p className="mt-1 whitespace-pre-wrap text-sm text-slate-800">
                {entry.text}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
