import Link from "next/link";

interface Props {
  nombreImpayes: number;
  nombreNonIdentifiees: number;
  nombreRevisionsDues?: number;
}

export function ActionsUrgentes({ nombreImpayes, nombreNonIdentifiees, nombreRevisionsDues = 0 }: Props) {
  const actions = [
    nombreImpayes > 0
      ? {
          key: "impayes",
          texte: `${nombreImpayes} impayé${nombreImpayes > 1 ? "s" : ""} détecté${nombreImpayes > 1 ? "s" : ""}`,
          href: "/loyers?statut=impaye",
        }
      : null,
    nombreNonIdentifiees > 0
      ? {
          key: "non-identifiees",
          texte: `${nombreNonIdentifiees} virement${nombreNonIdentifiees > 1 ? "s" : ""} CSV non identifié${nombreNonIdentifiees > 1 ? "s" : ""} à classer`,
          href: "/loyers/banque#non-identifiees",
        }
      : null,
    nombreRevisionsDues > 0
      ? {
          key: "revisions",
          texte: `${nombreRevisionsDues} révision${nombreRevisionsDues > 1 ? "s" : ""} de loyer en attente`,
          href: "/loyers/revision",
        }
      : null,
  ].filter((a): a is { key: string; texte: string; href: string } => a !== null);

  if (actions.length === 0) {
    return (
      <div>
        <h2 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">Actions urgentes</h2>
        <p className="text-sm text-neutral-500">Rien à signaler.</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="mb-2 text-sm font-semibold text-neutral-900 dark:text-neutral-100">Actions urgentes</h2>
      <ul className="flex flex-col gap-2">
        {actions.map((action) => (
          <li key={action.key}>
            <Link
              href={action.href}
              className="flex items-center justify-between rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800 hover:bg-red-100 dark:border-red-900 dark:bg-red-900/10 dark:text-red-300 dark:hover:bg-red-900/20"
            >
              {action.texte}
              <span aria-hidden>→</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
