import StatusBadge from "../common/StatusBadge";
import MapView from "../map/MapView";
import { buildSiteMarkers } from "../map/Markers";
import { formatDate } from "../../utils/formatDate";
import { formatSecteur } from "../../utils/formatSecteur";
import { cardClass } from "../../utils/styles";

function Field({ label, children }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-slate-500">
        {label}
      </dt>
      <dd className="text-sm text-slate-800">{children}</dd>
    </div>
  );
}

export default function InterventionDetail({ intervention }) {
  const {
    titre,
    description,
    site,
    secteur,
    statut,
    technicien,
    createdAt,
    closedAt,
  } = intervention;

  return (
    <section className={`${cardClass} space-y-4`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <h1 className="text-2xl font-semibold">{titre}</h1>
        <StatusBadge statut={statut} />
      </div>

      <p className="text-sm text-slate-700">{description}</p>

      <dl className="grid gap-4 sm:grid-cols-2">
        <Field label="Site">
          {site.name} - {site.adresse}
        </Field>
        <Field label="Secteur">{formatSecteur(secteur)}</Field>
        <Field label="Technician">
          {technicien ? technicien.name : "Not assigned yet"}
        </Field>
        <Field label="Created">{formatDate(createdAt)}</Field>
        {closedAt && <Field label="Closed">{formatDate(closedAt)}</Field>}
      </dl>

      <MapView height={224} markers={buildSiteMarkers([site])} />
    </section>
  );
}
