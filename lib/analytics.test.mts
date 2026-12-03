// `pnpm test` : le lanceur de tests de Node, qui exécute le TypeScript tel quel.
import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";

import { eventForHref, telHref, trackEvent } from "./analytics.ts";

describe("eventForHref", () => {
  it("compte un lien d'appel comme « Clic téléphone »", () => {
    assert.equal(eventForHref("tel:0749108283"), "Clic téléphone");
    assert.equal(eventForHref("TEL:+33749108283"), "Clic téléphone");
    assert.equal(eventForHref(" tel:0749108283"), "Clic téléphone");
  });

  it("compte un lien de courriel comme « Clic email »", () => {
    assert.equal(eventForHref("mailto:therapeutelarochelle@gmail.com"), "Clic email");
    assert.equal(eventForHref("MAILTO:a@b.fr?subject=Rendez-vous"), "Clic email");
  });

  it("compte un lien Doctolib comme « Clic Doctolib »", () => {
    assert.equal(eventForHref("https://www.doctolib.fr/psychotherapeute/x"), "Clic Doctolib");
    assert.equal(eventForHref("https://doctolib.fr/"), "Clic Doctolib");
  });

  it("ne compte rien d'autre", () => {
    for (const href of [
      "#contact",
      "/a-propos",
      "https://wa.me/33749108283",
      "https://maps.google.com/?q=Châtelaillon-Plage",
      "https://doctolib.fr.example.com/",
      "https://faux-doctolib.fr/",
      "http://[illisible",
      "",
    ]) {
      assert.equal(eventForHref(href), null, href);
    }
  });
});

describe("telHref", () => {
  it("retire les espaces et les points du numéro saisi dans le back-office", () => {
    assert.equal(telHref("07 49 10 82 83"), "tel:0749108283");
    assert.equal(telHref("07.49.10.82.83"), "tel:0749108283");
  });

  it("donne un lien que eventForHref compte", () => {
    assert.equal(eventForHref(telHref("07 49 10 82 83")), "Clic téléphone");
  });
});

describe("trackEvent", () => {
  const scope = globalThis as unknown as { window?: unknown };
  afterEach(() => {
    delete scope.window;
  });

  it("transmet le nom et les données au script Umami", () => {
    const calls: unknown[] = [];
    scope.window = { umami: { track: (...args: unknown[]) => calls.push(args) } };
    trackEvent("Formulaire envoyé", { page: "/" });
    assert.deepEqual(calls, [["Formulaire envoyé", { page: "/" }]]);
  });

  it("ne gêne pas le visiteur quand Umami est absent ou en échec", () => {
    scope.window = {};
    assert.doesNotThrow(() => trackEvent("Clic email"));
    scope.window = {
      umami: {
        track: () => {
          throw new Error("bloqué");
        },
      },
    };
    assert.doesNotThrow(() => trackEvent("Clic email"));
  });
});
