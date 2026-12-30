import { createDefaultInterviewState, type Locale } from "../../src/domain/types";

export function exportFixture(locale: Locale = "de") {
  return {
    ...createDefaultInterviewState(locale),
    title: "Leitfaden Énergie – Grüße, français, español, ideeën <Plan> & Team",
    partner: "Klasse 8\nMedienwerkstatt",
    target_minutes: 17,
    checklist: [{ id: "c1", checked: true, text: "Aufnahme geprüft" }, { id: "c2", checked: false, text: "Raum reservieren" }],
    phases: {
      intro: [{ id: "q1", text: "INTRO_START\nWas möchtest du erzählen?", notes: "INTRO_NOTES", estimated_minutes: 2, is_backup: true }],
      main: [{ id: "q2", text: `MAIN_START ${"Langes Wort und mehrzeiliger Text für die Vorbereitung.\n".repeat(65)} ${"W".repeat(600)} MAIN_END`, notes: "MAIN_NOTES\nZweite Zeile", estimated_minutes: 9 }],
      outro: [{ id: "q3", text: "OUTRO_END", notes: "Letzte Notiz", estimated_minutes: 1 }],
    },
    sources: [
      { id: "s1", title: "Sichere Quelle", url: "https://example.org/quelle?x=1&y=2" },
      { id: "s2", title: "Nur Text", url: "javascript:alert(1)" },
    ],
  };
}

