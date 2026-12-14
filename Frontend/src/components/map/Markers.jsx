import { STATUT_LABELS } from "../../utils/constants";
import { formatSecteur } from "../../utils/formatSecteur";
import { toLeaflet } from "../../utils/geo";

const SITE_COLOR = "#2563eb";

const STATUT_COLORS = {
  a_prendre_en_charge: "#d97706",
  affectee: "#2563eb",
  en_cours: "#7c3aed",
  terminee: "#16a34a",
};

export function buildSiteMarkers(sites) {
  return sites.map((site) => ({
    id: site._id,
    position: toLeaflet(site.location),
    title: site.name,
    color: SITE_COLOR,
    content: (
      <div className="text-sm">
        <p>{site.adresse}</p>
        {site.secteur && <p>{formatSecteur(site.secteur)}</p>}
      </div>
    ),
  }));
}

export function buildInterventionMarkers(interventions) {
  return interventions.map((intervention) => ({
    id: intervention._id,
    position: toLeaflet(intervention.location),
    title: intervention.titre,
    color: STATUT_COLORS[intervention.statut],
    content: (
      <div className="text-sm">
        <p>{STATUT_LABELS[intervention.statut]}</p>
        {intervention.secteur && <p>{formatSecteur(intervention.secteur)}</p>}
      </div>
    ),
  }));
}
