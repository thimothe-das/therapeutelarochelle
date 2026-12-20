// `pnpm test` : le lanceur de tests de Node, qui exécute le TypeScript tel quel.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { homeSection, lienRendezVous } from "./liens.ts";

describe("lienRendezVous", () => {
  it("garde le lien saisi dans le back-office, ancre comprise", () => {
    assert.equal(lienRendezVous("#contact"), "/#contact");
    assert.equal(lienRendezVous("https://www.doctolib.fr/x"), "https://www.doctolib.fr/x");
  });

  it("mène au formulaire quand le back-office ne donne aucun lien (carte « Supervision »)", () => {
    assert.equal(lienRendezVous(""), "/#contact");
    assert.equal(lienRendezVous("  "), "/#contact");
    assert.equal(lienRendezVous(undefined), "/#contact");
    assert.equal(lienRendezVous(null), "/#contact");
  });
});

describe("homeSection", () => {
  it("fait viser l'accueil à une ancre seule, pour qu'elle marche depuis toute page", () => {
    assert.equal(homeSection("#contact"), "/#contact");
    assert.equal(homeSection("#home"), "/#home");
  });

  it("laisse les autres liens tels quels", () => {
    assert.equal(homeSection("/"), "/");
    assert.equal(homeSection("/#contact"), "/#contact");
    assert.equal(homeSection("/mon-cabinet"), "/mon-cabinet");
    assert.equal(homeSection("https://dastech.fr"), "https://dastech.fr");
    assert.equal(homeSection("mailto:a@b.fr"), "mailto:a@b.fr");
  });

  it("ignore les espaces saisies autour du lien", () => {
    assert.equal(homeSection(" #cabinet "), "/#cabinet");
  });
});
