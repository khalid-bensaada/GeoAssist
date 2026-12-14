import { STATUT_LABELS } from "../../utils/constants";
import { formatSecteur } from "../../utils/formatSecteur";
import {
  inputClass,
  labelClass,
  secondaryButtonClass,
} from "../../utils/styles";

export default function InterventionFilters({
  filters,
  secteurs,
  onChange,
  onReset,
}) {
  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="space-y-1">
        <label htmlFor="filter-statut" className={labelClass}>
          Statut
        </label>
        <select
          id="filter-statut"
          value={filters.statut}
          onChange={(event) =>
            onChange({ ...filters, statut: event.target.value })
          }
          className={inputClass}
        >
          <option value="">All</option>
          {Object.entries(STATUT_LABELS).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>

      <div className="space-y-1">
        <label htmlFor="filter-secteur" className={labelClass}>
          Secteur
        </label>
        <select
          id="filter-secteur"
          value={filters.secteur}
          onChange={(event) =>
            onChange({ ...filters, secteur: event.target.value })
          }
          className={inputClass}
        >
          <option value="">All</option>
          {secteurs.map((secteur) => (
            <option key={secteur._id} value={secteur._id}>
              {formatSecteur(secteur)}
            </option>
          ))}
        </select>
      </div>

      <button type="button" onClick={onReset} className={secondaryButtonClass}>
        Reset
      </button>
    </div>
  );
}
