// Matching transaction bancaire -> Location, fonctions pures.
//
// Matching exact  : une Location est candidate si un de ses matching_inputs
//                   apparaît comme sous-chaîne dans le libellé.
// Matching fuzzy  : suggererLocations cherche les mots du libellé dans les
//                   infos de chaque location (nom, prénom, box, bien) pour
//                   proposer des rapprochements à confirmer manuellement.

export interface LocationMatchable {
  id: number;
  matchingInputs: string[];
}

export type ResultatMatching =
  | { statut: "trouve"; locationId: number }
  | { statut: "aucune_correspondance" }
  | { statut: "correspondances_multiples"; locationIds: number[] };

// Plage Unicode des diacritiques combinants (accents détachés après
// normalisation NFD) — construite à partir des points de code (backslash-u
// explicite), les caractères combinants littéraux ne survivent pas de façon
// fiable à l'édition de fichiers.
function hex4(codePoint: number): string {
  return codePoint.toString(16).padStart(4, "0");
}

const DEBUT_DIACRITIQUES = 0x0300;
const FIN_DIACRITIQUES = 0x036f;
const DIACRITIQUES = new RegExp(
  `[\\u${hex4(DEBUT_DIACRITIQUES)}-\\u${hex4(FIN_DIACRITIQUES)}]`,
  "g",
);

export function normaliser(texte: string): string {
  return texte.normalize("NFD").replace(DIACRITIQUES, "").toLowerCase().trim();
}

// Mots génériques présents dans les libellés bancaires — à ignorer
const MOTS_GENERIQUES = new Set([
  "virt", "vire", "sepa", "regl", "prlv", "remb", "cred", "debi", "paye",
  "euro", "chez", "pour", "vers", "votre", "notre", "avec", "sans", "chez",
  "type", "motif", "reference", "ref", "code", "emis", "recu", "envoi",
  "loyer", "garage", "location", "bail", "locat",
]);

export interface SuggestionMatching {
  locationId: number;
  motCle: string; // mot original du libellé (en majuscules) à sauvegarder
}

export function suggererLocations(
  libelle: string,
  locations: Array<{
    id: number;
    locataireNom: string;
    locatairePrenom: string;
    boxNumero: string;
    bienNom: string;
  }>,
): SuggestionMatching[] {
  // Découper le libellé en tokens significatifs
  const tokens = libelle
    .split(/[\s\-\/\\.,;:_°#@&()+]+/)
    .filter((m) => {
      const n = normaliser(m);
      return (
        n.length >= 4 &&
        !MOTS_GENERIQUES.has(n) &&
        !/^\d+$/.test(n) &&           // pas purement numérique
        !/^[a-z]{1,2}\d{5,}/.test(n) // pas une ref type C08V26335
      );
    });

  const suggestions: SuggestionMatching[] = [];

  for (const location of locations) {
    const cibles = [
      normaliser(location.locataireNom),
      normaliser(location.locatairePrenom),
      normaliser(location.boxNumero),
      normaliser(location.bienNom),
    ].filter((c) => c.length >= 3);

    for (const token of tokens) {
      const tokenNorm = normaliser(token);
      const correspond = cibles.some(
        (c) => c.includes(tokenNorm) || (tokenNorm.length >= 4 && tokenNorm.includes(c)),
      );

      if (correspond && !suggestions.some((s) => s.locationId === location.id)) {
        suggestions.push({ locationId: location.id, motCle: token.toUpperCase() });
        break;
      }
    }
  }

  // Les mots-clés les plus longs en premier (plus spécifiques)
  return suggestions.sort((a, b) => b.motCle.length - a.motCle.length);
}

// Extrait le mot le plus distinctif d'un libellé bancaire (pour mémorisation
// manuelle). Retourne null si aucun token significatif n'est trouvé.
export function extraireMotCleLibelle(libelle: string): string | null {
  const tokens = libelle
    .split(/[\s\-\/\\.,;:_°#@&()+]+/)
    .filter((m) => {
      const n = normaliser(m);
      return (
        n.length >= 4 &&
        !MOTS_GENERIQUES.has(n) &&
        !/^\d+$/.test(n) &&
        !/^[a-z]{1,2}\d{5,}/.test(n)
      );
    });
  if (tokens.length === 0) return null;
  return tokens.reduce((a, b) => (a.length >= b.length ? a : b)).toUpperCase();
}

export function trouverLocationCorrespondante(
  libelle: string,
  locations: LocationMatchable[],
): ResultatMatching {
  const libelleNormalise = normaliser(libelle);

  const correspondances = locations.filter((location) =>
    location.matchingInputs.some((input) => {
      const inputNormalise = normaliser(input);
      return inputNormalise.length > 0 && libelleNormalise.includes(inputNormalise);
    }),
  );

  if (correspondances.length === 0) {
    return { statut: "aucune_correspondance" };
  }
  if (correspondances.length === 1) {
    return { statut: "trouve", locationId: correspondances[0].id };
  }
  return { statut: "correspondances_multiples", locationIds: correspondances.map((l) => l.id) };
}
