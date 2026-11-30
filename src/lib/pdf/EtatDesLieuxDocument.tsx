import { Document, Page, Text, View, StyleSheet, Font } from "@react-pdf/renderer";
import { FONT_REGULAR, FONT_BOLD } from "./fonts";

Font.register({
  family: "NotoSans",
  fonts: [
    { src: FONT_REGULAR, fontWeight: "normal" },
    { src: FONT_BOLD, fontWeight: "bold" },
  ],
});

export interface EtatDesLieuxProps {
  type: "entrée" | "sortie";
  bailleurNom: string;
  bailleurEmail: string;
  locataireNom: string;
  locatairePrenom: string;
  bienNom: string;
  bienAdresse: string;
  boxNumero: string;
  boxSuperficie: number;
  dateEtat: Date;
  codeAcces?: string | null;
  numeroBadge?: string | null;
}

const fmtDate = (d: Date) =>
  new Date(d).toLocaleDateString("fr-FR", { day: "2-digit", month: "long", year: "numeric" });

const s = StyleSheet.create({
  page: { padding: 48, fontFamily: "NotoSans", fontSize: 10, color: "#1a1a1a", lineHeight: 1.5 },
  titre: { fontSize: 15, fontWeight: "bold", textAlign: "center", marginBottom: 2 },
  sousTitre: { fontSize: 10, textAlign: "center", color: "#555", marginBottom: 20 },
  separator: { borderBottomWidth: 1, borderBottomColor: "#d0d0d0", marginVertical: 12 },
  h2: { fontSize: 10, fontWeight: "bold", color: "#0047AB", marginBottom: 5, marginTop: 2 },
  row: { flexDirection: "row", marginBottom: 2 },
  label: { width: 160, color: "#555" },
  val: { flex: 1, fontWeight: "bold" },
  parties: { flexDirection: "row", gap: 16, marginBottom: 10 },
  partiBox: { flex: 1, padding: 10, backgroundColor: "#f8f8f8", borderRadius: 4 },
  partiLabel: { fontSize: 8, fontWeight: "bold", color: "#888", marginBottom: 3 },
  checkRow: { flexDirection: "row", marginBottom: 6, alignItems: "flex-start" },
  checkbox: {
    width: 14, height: 14, borderWidth: 1, borderColor: "#aaa", borderRadius: 2,
    marginRight: 8, marginTop: 1, flexShrink: 0,
  },
  checkLabel: { flex: 1, fontSize: 10 },
  remarqueBox: {
    marginTop: 4, padding: 6,
    borderWidth: 1, borderColor: "#e0e0e0", borderRadius: 3,
    minHeight: 24,
    color: "#bbb", fontSize: 9,
  },
  section: { marginBottom: 14 },
  sig: { flexDirection: "row", marginTop: 28, gap: 24 },
  sigBox: {
    flex: 1, borderTopWidth: 1, borderTopColor: "#555", paddingTop: 8,
    fontSize: 9, color: "#555",
  },
  footer: {
    position: "absolute", bottom: 24, left: 48, right: 48,
    fontSize: 8, color: "#aaa", textAlign: "center",
    borderTopWidth: 1, borderTopColor: "#e8e8e8", paddingTop: 5,
  },
  bold: { fontWeight: "bold" },
});

function CheckItem({ label }: { label: string }) {
  return (
    <View style={s.checkRow}>
      <View style={s.checkbox} />
      <Text style={s.checkLabel}>{label}</Text>
    </View>
  );
}

function Remarque({ label = "Remarques :" }: { label?: string }) {
  return (
    <View>
      <Text style={{ fontSize: 9, color: "#777", marginTop: 6 }}>{label}</Text>
      <View style={s.remarqueBox}><Text> </Text></View>
    </View>
  );
}

export function EtatDesLieuxDocument(props: EtatDesLieuxProps) {
  const {
    type, bailleurNom, bailleurEmail,
    locataireNom, locatairePrenom,
    bienNom, bienAdresse, boxNumero, boxSuperficie,
    dateEtat, codeAcces, numeroBadge,
  } = props;

  const titre = type === "entrée" ? "ÉTAT DES LIEUX D'ENTRÉE" : "ÉTAT DES LIEUX DE SORTIE";
  const locataireIdentite = `${locatairePrenom} ${locataireNom}`;

  return (
    <Document>
      <Page size="A4" style={s.page}>

        <Text style={s.titre}>{titre}</Text>
        <Text style={s.sousTitre}>
          {bienNom} · Box {boxNumero} · {fmtDate(dateEtat)}
        </Text>

        <View style={s.separator} />

        {/* Parties */}
        <View style={s.parties}>
          <View style={s.partiBox}>
            <Text style={s.partiLabel}>LE BAILLEUR</Text>
            <Text style={s.bold}>{bailleurNom || "—"}</Text>
            <Text>{bailleurEmail}</Text>
          </View>
          <View style={s.partiBox}>
            <Text style={s.partiLabel}>LE LOCATAIRE</Text>
            <Text style={s.bold}>{locataireIdentite}</Text>
          </View>
        </View>

        {/* Bien */}
        <View style={{ marginBottom: 10 }}>
          <View style={s.row}><Text style={s.label}>Bien :</Text><Text style={s.val}>{bienNom}</Text></View>
          <View style={s.row}><Text style={s.label}>Adresse :</Text><Text style={s.val}>{bienAdresse}</Text></View>
          <View style={s.row}><Text style={s.label}>Box n° :</Text><Text style={s.val}>{boxNumero} ({boxSuperficie.toFixed(1)} m²)</Text></View>
          {codeAcces && <View style={s.row}><Text style={s.label}>Code d&apos;accès :</Text><Text style={s.val}>{codeAcces}</Text></View>}
          {numeroBadge && <View style={s.row}><Text style={s.label}>Badge / télécommande :</Text><Text style={s.val}>{numeroBadge}</Text></View>}
        </View>

        <View style={s.separator} />

        {/* Section 1 — Porte / Fermeture */}
        <View style={s.section}>
          <Text style={s.h2}>1. Porte & fermeture</Text>
          <CheckItem label="Porte en bon état (pas de déformation, charnières OK)" />
          <CheckItem label="Système de fermeture fonctionnel (cadenas, serrure, motorisation)" />
          <CheckItem label="Joints d'étanchéité en place" />
          <Remarque />
        </View>

        {/* Section 2 — Serrure / Accès */}
        <View style={s.section}>
          <Text style={s.h2}>2. Clés, badges & codes</Text>
          <CheckItem label="Clé(s) remise(s) : _____ exemplaire(s)" />
          <CheckItem label="Badge(s) / télécommande(s) remis : _____ exemplaire(s)" />
          <CheckItem label="Code d'accès communiqué" />
          <Remarque />
        </View>

        {/* Section 3 — Sol / Murs */}
        <View style={s.section}>
          <Text style={s.h2}>3. Sol, murs & plafond</Text>
          <CheckItem label="Sol propre, sans dégradation visible" />
          <CheckItem label="Murs en bon état (pas de tache, humidité, perforation)" />
          <CheckItem label="Plafond intact (pas de fissure, infiltration)" />
          <Remarque />
        </View>

        {/* Section 4 — Éclairage / Équipement */}
        <View style={s.section}>
          <Text style={s.h2}>4. Éclairage & équipements</Text>
          <CheckItem label="Éclairage fonctionnel (ampoule, interrupteur)" />
          <CheckItem label="Prises / équipements électriques en état" />
          <CheckItem label="Propreté générale du local" />
          <Remarque />
        </View>

        <View style={s.separator} />

        <Text style={{ fontSize: 9, color: "#555", marginBottom: 12 }}>
          Les parties reconnaissent que l&apos;état décrit ci-dessus est conforme à la réalité constatée
          lors de la visite du {fmtDate(dateEtat)}.
        </Text>

        <View style={s.sig}>
          <View style={s.sigBox}>
            <Text>Le Bailleur</Text>
            <Text style={s.bold}>{bailleurNom || "—"}</Text>
            <Text style={{ marginTop: 20, color: "#aaa" }}>Signature :</Text>
          </View>
          <View style={s.sigBox}>
            <Text>Le Locataire</Text>
            <Text style={s.bold}>{locataireIdentite}</Text>
            <Text style={{ marginTop: 20, color: "#aaa" }}>Signature :</Text>
          </View>
        </View>

        <Text style={s.footer}>
          Document généré par GestionPark · {bienNom} · Box {boxNumero} ·
          Fait le {fmtDate(dateEtat)}
        </Text>
      </Page>
    </Document>
  );
}
