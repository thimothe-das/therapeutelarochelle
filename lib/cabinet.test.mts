// `pnpm test` : le lanceur de tests de Node, qui exécute le TypeScript tel quel.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { officeGallery, officeParagraphs } from "./cabinet.ts";

// Une entrée du répéteur `images` de la page `my_office`, telle que la rend
// l'API REST au format ACF standard (champs réduits à ceux que lit le site).
function entree(url: string, width: number, height: number, extra: { alt?: string; caption?: string } = {}) {
  return { image: { url, width, height, alt: extra.alt ?? "", caption: extra.caption ?? "" } };
}

describe("officeGallery", () => {
  it("rend les photos du back-office, la plus large en tête, les autres dans leur ordre", () => {
    const photos = officeGallery([
      entree("https://exemple.fr/carte.jpg", 756, 806),
      entree("https://exemple.fr/interieur.jpg", 1152, 864),
      entree("https://exemple.fr/entree.png", 650, 662),
    ]);
    assert.deepEqual(
      photos.map((p) => p.url),
      ["https://exemple.fr/interieur.jpg", "https://exemple.fr/carte.jpg", "https://exemple.fr/entree.png"],
    );
  });

  it("garde l'ordre du back-office quand la première est déjà la plus large", () => {
    const photos = officeGallery([
      entree("https://exemple.fr/a.jpg", 1600, 900),
      entree("https://exemple.fr/b.jpg", 800, 600),
      entree("https://exemple.fr/c.jpg", 600, 800),
    ]);
    assert.deepEqual(
      photos.map((p) => p.url),
      ["https://exemple.fr/a.jpg", "https://exemple.fr/b.jpg", "https://exemple.fr/c.jpg"],
    );
  });

  it("garde le texte alternatif et la légende saisis dans la médiathèque", () => {
    const [photo] = officeGallery([
      entree("https://exemple.fr/a.jpg", 1600, 900, { alt: "Le bureau", caption: "Le cabinet" }),
    ]);
    assert.equal(photo.alt, "Le bureau");
    assert.equal(photo.caption, "Le cabinet");
  });

  it("ne rend aucun cadre pour une entrée sans image", () => {
    const photos = officeGallery([
      { image: false },
      { image: null },
      {},
      entree("", 800, 600),
      entree("https://exemple.fr/a.jpg", 800, 600),
    ]);
    assert.deepEqual(
      photos.map((p) => p.url),
      ["https://exemple.fr/a.jpg"],
    );
  });

  it("rend une galerie vide quand le back-office n'a pas de photo", () => {
    assert.deepEqual(officeGallery(undefined), []);
    assert.deepEqual(officeGallery(null), []);
    assert.deepEqual(officeGallery(false), []);
    assert.deepEqual(officeGallery([]), []);
  });

  it("ne déplace pas une photo dont les dimensions manquent", () => {
    const photos = officeGallery([
      entree("https://exemple.fr/a.jpg", 600, 800),
      { image: { url: "https://exemple.fr/b.jpg", alt: "", caption: "" } },
    ]);
    assert.deepEqual(
      photos.map((p) => p.url),
      ["https://exemple.fr/a.jpg", "https://exemple.fr/b.jpg"],
    );
  });
});

describe("officeParagraphs", () => {
  // Le « Sous titre » de `my_office`, tel que l'API le rend aujourd'hui : un
  // champ « zone de texte » dont les retours à la ligne arrivent en `\r\n`.
  const sousTitre =
    "Je consulte principalement en visio par Zoom.\r\n" +
    "Mon cabinet se situe à Châtelaillon-Plage.\r\n" +
    "En cas de consultation en présentiel, merci de sonner. \r\n" +
    "Je viendrai vous accueillir.";

  it("rend un paragraphe par ligne saisie dans le back-office, dans l'ordre", () => {
    assert.deepEqual(officeParagraphs(sousTitre), [
      "Je consulte principalement en visio par Zoom.",
      "Mon cabinet se situe à Châtelaillon-Plage.",
      "En cas de consultation en présentiel, merci de sonner.",
      "Je viendrai vous accueillir.",
    ]);
  });

  it("ne rend aucun paragraphe vide pour une ligne laissée blanche", () => {
    assert.deepEqual(officeParagraphs("Première.\n\n  \nSeconde.\n"), ["Première.", "Seconde."]);
  });

  it("ne rend rien quand le champ est vide ou absent", () => {
    assert.deepEqual(officeParagraphs(""), []);
    assert.deepEqual(officeParagraphs(undefined), []);
    assert.deepEqual(officeParagraphs(null), []);
    assert.deepEqual(officeParagraphs(false), []);
  });
});
