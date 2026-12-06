// `pnpm test` : le lanceur de tests de Node, qui exécute le TypeScript tel quel.
import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, it } from "node:test";

import { pageUrl } from "./wordpress.ts";

describe("pageUrl", () => {
  const avant = process.env.NEXT_PUBLIC_API_URL;

  beforeEach(() => {
    process.env.NEXT_PUBLIC_API_URL =
      "https://administration.therapeutelarochelle.fr/wp-json/wp/v2";
  });

  afterEach(() => {
    process.env.NEXT_PUBLIC_API_URL = avant;
  });

  it("lit la page par son slug, champs ACF au format standard", () => {
    assert.equal(
      pageUrl("headerbanner"),
      "https://administration.therapeutelarochelle.fr/wp-json/wp/v2/pages?slug=headerbanner&acf_format=standard",
    );
  });

  it("garde les slugs à tiret bas tels quels", () => {
    assert.equal(
      pageUrl("proposed_therapies"),
      "https://administration.therapeutelarochelle.fr/wp-json/wp/v2/pages?slug=proposed_therapies&acf_format=standard",
    );
  });

  it("échappe un slug qui casserait la requête", () => {
    assert.equal(
      pageUrl("a&b"),
      "https://administration.therapeutelarochelle.fr/wp-json/wp/v2/pages?slug=a%26b&acf_format=standard",
    );
  });
});
