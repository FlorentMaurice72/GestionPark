import Link from "next/link";

interface Props {
  id: number;
  nom: string;
  adresseComplete: string;
  nombreBoxesLoues: number;
  nombreBoxesVacants: number;
  colorIndex: number;
}

type ColorScheme = {
  bg1: string;
  bg2: string;
  sp1: string;
  sp2: string;
  accent: string;
  occ: string;
};

const COLOR_SCHEMES: ColorScheme[] = [
  { bg1: "#132D5E", bg2: "#091C3A", sp1: "#2563EB", sp2: "#1340A0", accent: "#0047AB", occ: "#16a34a" },
  { bg1: "#0E3A3D", bg2: "#082428", sp1: "#00B4C6", sp2: "#007A88", accent: "#0097A7", occ: "#0097A7" },
  { bg1: "#1a1040", bg2: "#0d0828", sp1: "#7c3aed", sp2: "#5b21b6", accent: "#6d28d9", occ: "#16a34a" },
];

const SP_W = 25;
const SP_GAP = 4;
const SP_H = 44;
const VB_W = 300;
const ROW1_Y = 5;
const ALLEY_Y = 51;
const ROW2_Y = 71;

function getLayout(total: number): [number, number] {
  if (total === 0) return [0, 0];
  if (total <= 10) return [total, 0];
  const r1 = Math.min(10, Math.ceil(total / 2));
  return [r1, Math.min(10, total - r1)];
}

function rowStartX(n: number): number {
  if (n <= 0) return 0;
  return (VB_W - (n * SP_W + (n - 1) * SP_GAP)) / 2;
}

function spacePositions(n: number): number[] {
  const sx = rowStartX(n);
  return Array.from({ length: n }, (_, i) => sx + i * (SP_W + SP_GAP));
}

export function PlanParkingCard({ id, nom, adresseComplete, nombreBoxesLoues, nombreBoxesVacants, colorIndex }: Props) {
  const total = nombreBoxesLoues + nombreBoxesVacants;
  const pct = total > 0 ? Math.round((nombreBoxesLoues / total) * 100) : 0;
  const c = COLOR_SCHEMES[colorIndex % COLOR_SCHEMES.length];
  const [r1, r2] = getLayout(total);
  const xs1 = spacePositions(r1);
  const xs2 = spacePositions(r2);
  const bgId = `pkg-bg-${id}`;
  const spId = `pkg-sp-${id}`;
  const singleRow = r2 === 0;
  const row1Y = singleRow ? (120 - SP_H) / 2 : ROW1_Y;

  return (
    <Link
      href={`/biens/${id}`}
      className="group flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-md dark:border-neutral-800 dark:bg-neutral-900"
    >
      {/* Bande d'accent colorée */}
      <div className="h-[3px] w-full shrink-0" style={{ background: c.accent }} />

      {/* Visuel SVG */}
      <div className="relative h-[120px] overflow-hidden">
        <svg
          width="100%"
          height="120"
          viewBox="0 0 300 120"
          preserveAspectRatio="xMidYMid slice"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={bgId} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={c.bg1} />
              <stop offset="100%" stopColor={c.bg2} />
            </linearGradient>
            <linearGradient id={spId} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor={c.sp1} />
              <stop offset="100%" stopColor={c.sp2} />
            </linearGradient>
          </defs>

          {/* Fond */}
          <rect width="300" height="120" fill={`url(#${bgId})`} />

          {/* Allée + marqueur P (seulement si 2 rangées) */}
          {!singleRow && (
            <>
              <rect y={ALLEY_Y} width="300" height="18" fill="white" fillOpacity=".04" />
              <line x1="8" y1="60" x2="130" y2="60" stroke="#F59E0B" strokeWidth="1.1" strokeDasharray="10 6" strokeOpacity=".4" />
              <circle cx="150" cy="60" r="9" fill="#F59E0B" fillOpacity=".18" />
              <text x="150" y="64" textAnchor="middle" fontSize="10" fontWeight="800" fill="#F59E0B" fillOpacity=".75" fontFamily="Inter, system-ui">P</text>
              <line x1="170" y1="60" x2="292" y2="60" stroke="#F59E0B" strokeWidth="1.1" strokeDasharray="10 6" strokeOpacity=".4" />
            </>
          )}

          {/* Rangée 1 */}
          {xs1.map((x, i) => (
            <g key={i}>
              <rect x={x} y={row1Y} width={SP_W} height={SP_H} rx="2.5" fill={`url(#${spId})`} />
              <rect x={x} y={row1Y} width={SP_W} height="6" rx="2.5" fill="white" fillOpacity=".14" />
              <text
                x={x + SP_W / 2}
                y={row1Y + SP_H / 2 + 3}
                textAnchor="middle"
                fontSize="6.5"
                fill="white"
                fillOpacity=".5"
                fontWeight="600"
                fontFamily="Inter, system-ui"
              >
                {String(i + 1).padStart(2, "0")}
              </text>
            </g>
          ))}

          {/* Rangée 2 */}
          {xs2.map((x, i) => (
            <g key={i}>
              <rect x={x} y={ROW2_Y} width={SP_W} height={SP_H} rx="2.5" fill={`url(#${spId})`} />
              <text
                x={x + SP_W / 2}
                y={ROW2_Y + SP_H / 2 + 3}
                textAnchor="middle"
                fontSize="6.5"
                fill="white"
                fillOpacity=".5"
                fontWeight="600"
                fontFamily="Inter, system-ui"
              >
                {String(r1 + i + 1).padStart(2, "0")}
              </text>
            </g>
          ))}

          {/* Label total bas-gauche */}
          <text x="8" y="118" fontSize="9" fill="white" fillOpacity=".5" fontFamily="Inter, system-ui" fontWeight="500">
            {total} box{total > 1 ? "s" : ""}
          </text>
        </svg>

        {/* Fondu bas pour transition douce vers le fond de carte */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-white to-transparent dark:from-neutral-900" />
      </div>

      {/* Corps */}
      <div className="flex flex-col gap-2 px-4 pb-4 pt-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-neutral-900 dark:text-neutral-100">{nom}</h2>
            <p className="text-xs text-neutral-500">{adresseComplete}</p>
          </div>
          <span className="mt-0.5 shrink-0 text-sm text-neutral-400 transition group-hover:text-neutral-600 dark:group-hover:text-neutral-300">
            ›
          </span>
        </div>

        {/* Barre d'occupation */}
        {total > 0 && (
          <div className="flex items-center gap-2">
            <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-700">
              <div className="h-full rounded-full" style={{ width: `${pct}%`, background: c.occ }} />
            </div>
            <span className="text-[11px] font-semibold tabular-nums" style={{ color: c.occ }}>
              {nombreBoxesLoues}&thinsp;/&thinsp;{total}
            </span>
          </div>
        )}

        {/* Badges */}
        <div className="flex gap-2 text-xs">
          <span className="rounded-full bg-green-100 px-2 py-0.5 font-medium text-green-700 dark:bg-green-900/40 dark:text-green-300">
            {nombreBoxesLoues} loués
          </span>
          <span className="rounded-full bg-neutral-200 px-2 py-0.5 font-medium text-neutral-700 dark:bg-neutral-700 dark:text-neutral-200">
            {nombreBoxesVacants} vacants
          </span>
        </div>
      </div>
    </Link>
  );
}
