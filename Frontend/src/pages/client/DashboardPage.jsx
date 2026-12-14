import { useEffect, useState } from "react";
import { getErrorMessage } from "../../api/axios";
import { parSecteur } from "../../api/statistique.api";
import EmptyState from "../../components/common/EmptyState";
import ErrorMessage from "../../components/common/ErrorMessage";
import Loader from "../../components/common/Loader";
import { toDateInputValue } from "../../utils/formatDate";
import {
  cardClass,
  inputClass,
  labelClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "../../utils/styles";

const EMPTY_FILTERS = { debut: "", fin: "" };

function lastDays(days) {
  const end = new Date();
  const start = new Date();

  start.setDate(end.getDate() - (days - 1));

  return { debut: toDateInputValue(start), fin: toDateInputValue(end) };
}

function SummaryCard({ label, value }) {
  return (
    <div className={cardClass}>
      <p className="text-xs uppercase tracking-wide text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{value}</p>
    </div>
  );
}

export default function DashboardPage() {
  const [draft, setDraft] = useState(EMPTY_FILTERS);
  const [applied, setApplied] = useState(EMPTY_FILTERS);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let ignore = false;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const data = await parSecteur(applied.debut, applied.fin);

        if (!ignore) {
          setRows(data);
        }
      } catch (err) {
        if (!ignore) {
          setRows([]);
          setError(getErrorMessage(err));
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      ignore = true;
    };
  }, [applied, reloadKey]);

  const rangeError =
    draft.debut && draft.fin && draft.debut > draft.fin
      ? "The start date must be before the end date"
      : "";

  function handleApply(event) {
    event.preventDefault();

    if (rangeError) {
      return;
    }

    setApplied({ ...draft });
  }

  function handleReset() {
    setDraft(EMPTY_FILTERS);
    setApplied(EMPTY_FILTERS);
  }

  const totalInterventions = rows.reduce((sum, row) => sum + row.total, 0);
  const totalTerminees = rows.reduce((sum, row) => sum + row.termines, 0);
  const completionRate =
    totalInterventions > 0
      ? `${Math.round((totalTerminees / totalInterventions) * 100)}%`
      : "—";

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Statistiques</h1>

      <form onSubmit={handleApply} className="flex flex-wrap items-end gap-3">
        <div className="space-y-1">
          <label htmlFor="stats-debut" className={labelClass}>
            Du
          </label>
          <input
            id="stats-debut"
            type="date"
            value={draft.debut}
            onChange={(event) =>
              setDraft({ ...draft, debut: event.target.value })
            }
            className={inputClass}
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="stats-fin" className={labelClass}>
            Au
          </label>
          <input
            id="stats-fin"
            type="date"
            value={draft.fin}
            onChange={(event) =>
              setDraft({ ...draft, fin: event.target.value })
            }
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          disabled={Boolean(rangeError)}
          className={primaryButtonClass}
        >
          Appliquer
        </button>

        <button
          type="button"
          onClick={handleReset}
          className={secondaryButtonClass}
        >
          Réinitialiser
        </button>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setDraft(lastDays(7))}
            className={secondaryButtonClass}
          >
            7 jours
          </button>
          <button
            type="button"
            onClick={() => setDraft(lastDays(30))}
            className={secondaryButtonClass}
          >
            30 jours
          </button>
        </div>
      </form>

      <ErrorMessage message={rangeError} />

      {loading ? (
        <Loader />
      ) : error ? (
        <div className="space-y-3">
          <ErrorMessage message={error} />
          <button
            type="button"
            onClick={() => setReloadKey((value) => value + 1)}
            className={secondaryButtonClass}
          >
            Réessayer
          </button>
        </div>
      ) : rows.length === 0 ? (
        <EmptyState message="Aucune intervention sur cette période" />
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-3">
            <SummaryCard label="Total" value={totalInterventions} />
            <SummaryCard label="Terminées" value={totalTerminees} />
            <SummaryCard label="Taux d'achèvement" value={completionRate} />
          </div>

          <div className={`${cardClass} overflow-x-auto p-0`}>
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-4 py-3">Secteur</th>
                  <th className="px-4 py-3 text-right">Total</th>
                  <th className="px-4 py-3 text-right">Terminées</th>
                  <th className="px-4 py-3 text-right">Délai moyen (min)</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {rows.map((row) => (
                  <tr key={row.secteurId}>
                    <td className="px-4 py-3">
                      <span className="font-medium">
                        {row.code} - {row.libelle}
                      </span>
                      {!row.actif && (
                        <span className="ml-2 rounded-full bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                          Inactif
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right">{row.total}</td>
                    <td className="px-4 py-3 text-right">{row.termines}</td>
                    <td className="px-4 py-3 text-right">
                      {row.delaiMoyenMinutes === null
                        ? "—"
                        : row.delaiMoyenMinutes}
                    </td>
                  </tr>
                ))}
              </tbody>

              <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold">
                <tr>
                  <td className="px-4 py-3">Total</td>
                  <td className="px-4 py-3 text-right">{totalInterventions}</td>
                  <td className="px-4 py-3 text-right">{totalTerminees}</td>
                  <td className="px-4 py-3 text-right">—</td>
                </tr>
              </tfoot>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
