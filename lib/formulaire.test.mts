// `pnpm test` : le lanceur de tests de Node, qui exécute le TypeScript tel quel.
import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { depassements, erreursDuServeur, limitesDeLongueur } from "./formulaire.ts";

// Le schéma que sert Contact Form 7 6.2.6 pour le formulaire n° 128, relevé le
// 20/12/2026 sur `…/contact-forms/128/feedback/schema` : le champ `message` est
// un champ texte d'une ligne, que Contact Form 7 6.x limite à 400 caractères.
const SCHEMA_DU_20_12 = {
  version: "SWV Core 2026-09-20",
  locale: "fr_FR",
  rules: [
    { rule: "maxlength", field: "first_name", error: "Le champ est trop long.", threshold: "400" },
    { rule: "maxlength", field: "last_name", error: "Le champ est trop long.", threshold: "400" },
    { rule: "maxlength", field: "phone", error: "Le champ est trop long.", threshold: "400" },
    { rule: "maxlength", field: "email", error: "Le champ est trop long.", threshold: "400" },
    { rule: "maxlength", field: "message", error: "Le champ est trop long.", threshold: "400" },
    { rule: "maxlength", field: "availability", error: "Le champ est trop long.", threshold: "400" },
  ],
};

// La réponse de Contact Form 7 à un message de 450 caractères, relevée le même jour.
const REFUS_DU_20_12 = {
  contact_form_id: 128,
  status: "validation_failed",
  message: "Un ou plusieurs champs contiennent une erreur. Veuillez vérifier et essayer à nouveau.",
  invalid_fields: [
    { field: "message", message: "Le champ est trop long.", idref: null, error_id: "wpcf7-f128-o1-ve-message" },
  ],
  posted_data_hash: "",
  into: "#wpcf7-f128-o1",
};

describe("limitesDeLongueur", () => {
  it("lit la longueur maximale de chaque champ dans le schéma du formulaire, sous les noms du site", () => {
    assert.deepEqual(limitesDeLongueur(SCHEMA_DU_20_12), {
      firstName: 400,
      lastName: 400,
      phone: 400,
      email: 400,
      message: 400,
      availability: 400,
    });
  });

  it("suit le schéma quand le champ message devient une zone de texte plus longue", () => {
    const schema = { rules: [{ rule: "maxlength", field: "message", threshold: "4000" }] };
    assert.deepEqual(limitesDeLongueur(schema), { message: 4000 });
  });

  it("ignore les autres règles, les champs inconnus et les seuils illisibles", () => {
    const schema = {
      rules: [
        { rule: "required", field: "email" },
        { rule: "email", field: "email" },
        { rule: "maxlength", field: "your-subject", threshold: "100" },
        { rule: "maxlength", field: "phone", threshold: "beaucoup" },
        { rule: "maxlength", field: "message", threshold: 0 },
      ],
    };
    assert.deepEqual(limitesDeLongueur(schema), {});
  });

  it("ne limite rien quand le schéma est absent ou illisible", () => {
    assert.deepEqual(limitesDeLongueur(undefined), {});
    assert.deepEqual(limitesDeLongueur(null), {});
    assert.deepEqual(limitesDeLongueur({ code: "rest_no_route" }), {});
    assert.deepEqual(limitesDeLongueur("<html>"), {});
  });
});

describe("depassements", () => {
  const limites = { message: 400, availability: 400 };

  it("ne dit rien d'un texte qui tient dans la limite, limite comprise", () => {
    assert.deepEqual(depassements({ message: "a".repeat(400), availability: "Lundi: 9h - 12h" }, limites), {});
  });

  it("dit de combien le message dépasse, sans rien couper", () => {
    assert.deepEqual(depassements({ message: "a".repeat(503) }, limites), {
      message: "Votre message fait 503 caractères, la limite est de 400 : raccourcissez-le de 103 caractères.",
    });
  });

  it("compte un caractère accentué ou une apostrophe typographique pour un seul", () => {
    assert.deepEqual(depassements({ message: "é’".repeat(200) }, limites), {});
  });

  it("vaut aussi pour les autres champs", () => {
    assert.deepEqual(depassements({ availability: "x".repeat(401) }, limites), {
      availability: "Ce champ fait 401 caractères, la limite est de 400 : raccourcissez-le de 1 caractère.",
    });
  });

  it("ne limite pas un champ dont le schéma ne dit rien", () => {
    assert.deepEqual(depassements({ message: "a".repeat(5000) }, {}), {});
  });
});

describe("erreursDuServeur", () => {
  it("rend le refus d'un champ sous le nom que le site lui donne", () => {
    assert.deepEqual(erreursDuServeur(REFUS_DU_20_12), { message: "Le champ est trop long." });
  });

  it("rend chaque champ refusé", () => {
    const reponse = {
      status: "validation_failed",
      invalid_fields: [
        { field: "first_name", message: "Le champ est trop long." },
        { field: "email", message: "L’adresse e-mail saisie n’est pas valide." },
      ],
    };
    assert.deepEqual(erreursDuServeur(reponse), {
      firstName: "Le champ est trop long.",
      email: "L’adresse e-mail saisie n’est pas valide.",
    });
  });

  it("ne rend rien quand le mail est parti ou que le refus ne vise aucun champ du site", () => {
    assert.equal(erreursDuServeur({ status: "mail_sent", invalid_fields: [] }), null);
    assert.equal(erreursDuServeur({ status: "mail_failed" }), null);
    assert.equal(erreursDuServeur({ status: "spam", invalid_fields: [] }), null);
    assert.equal(
      erreursDuServeur({ status: "validation_failed", invalid_fields: [{ field: "your-quiz", message: "Mauvaise réponse." }] }),
      null,
    );
    assert.equal(erreursDuServeur({ status: "validation_failed", invalid_fields: [] }), null);
    assert.equal(erreursDuServeur(undefined), null);
  });

  it("donne un texte par défaut quand Contact Form 7 n'en donne pas", () => {
    const reponse = { status: "validation_failed", invalid_fields: [{ field: "message" }] };
    assert.deepEqual(erreursDuServeur(reponse), { message: "Ce champ n'a pas été accepté : vérifiez-le." });
  });
});
