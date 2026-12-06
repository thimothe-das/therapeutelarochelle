// `pnpm test` : le lanceur de tests de Node, qui exécute le TypeScript tel quel.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { homeSection } from "./liens.ts";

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
