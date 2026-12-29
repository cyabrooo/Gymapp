/* Bausteine des Designs, einmalig aus der genehmigten Vorlage übernommen. */
import type { CSSProperties } from 'react'
export const S = {
  num: { fontFamily: "'Barlow Condensed',Barlow,sans-serif", fontWeight: 600, fontVariantNumeric: "tabular-nums" },
  h1: { margin: 0, fontFamily: "'Barlow Condensed',Barlow,sans-serif", fontWeight: 600, fontSize: 38, lineHeight: 1.05 },
  h3: { margin: "6px 0 -4px", fontSize: 16, fontWeight: 600 },
  p: { margin: 0, color: "#C6CCC0" },
  muted: { color: "#A3AA9E" },
  card: { background: "#181B18", borderRadius: 16, padding: 16, boxSizing: "border-box" },
  opt: { width: "100%", border: 0, borderRadius: 14, background: "#181B18", color: "#F3F5F0", fontFamily: "Barlow,Roboto,sans-serif", fontSize: 16, lineHeight: 1.3, textAlign: "left", padding: "12px 16px", minHeight: 52, display: "flex", alignItems: "center", gap: 12 },
  seg: { display: "flex", padding: 3, borderRadius: 14, background: "#232723" },
  segb: { flex: 1, minHeight: 44, border: 0, borderRadius: 11, fontFamily: "Barlow,Roboto,sans-serif", fontSize: 16, fontWeight: 500 },
  wrap: { display: "flex", flexWrap: "wrap", gap: 8 },
  chip: { minHeight: 44, border: 0, borderRadius: 12, padding: "0 14px", fontFamily: "Barlow,Roboto,sans-serif", fontSize: 16, fontWeight: 500 },
  primary: { minHeight: 54, border: 0, borderRadius: 14, width: "100%", color: "#10140A", fontFamily: "Barlow,Roboto,sans-serif", fontSize: 17, fontWeight: 600, padding: "0 12px" },
  ghost: { minHeight: 44, border: 0, borderRadius: 12, background: "#333833", color: "#F3F5F0", fontFamily: "Barlow,Roboto,sans-serif", fontSize: 15, fontWeight: 500, padding: "0 14px" },
  link: { minHeight: 44, border: 0, background: "transparent", fontFamily: "Barlow,Roboto,sans-serif", fontSize: 16, fontWeight: 500 },
  input: { boxSizing: "border-box", width: "100%", height: 52, border: "1px solid #4A514A", borderRadius: 14, background: "#0C0E0C", color: "#F3F5F0", fontFamily: "Barlow,Roboto,sans-serif", fontSize: 16, padding: "0 16px" },
  round: { border: 0, display: "grid", placeItems: "center", color: "#F3F5F0", flex: "none", padding: 0, width: 46, height: 46, borderRadius: 23, background: "#232723" },
  step: { border: 0, display: "grid", placeItems: "center", color: "#F3F5F0", flex: "none", padding: 0, width: 46, height: 46, borderRadius: 12, background: "#333833" },
  step2: { border: 0, display: "grid", placeItems: "center", color: "#F3F5F0", flex: "none", padding: 0, width: 44, height: 48, borderRadius: 12, background: "transparent" }
} satisfies Record<string, CSSProperties>
