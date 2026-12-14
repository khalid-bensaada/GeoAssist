const AppError = require("../src/utils/AppError");
const {
  verifierEligibilite,
  construireMiseAJourPriseEnCharge,
  verifierTransition,
} = require("../src/services/intervention.rules");

const TECHNICIEN_ID = "64b7f0c2a1b2c3d4e5f60718";
const FIXED_DATE = new Date("2026-12-12T10:00:00.000Z");
const LOCATION = { type: "Point", coordinates: [-7.5898, 33.5731] };

const eligibleTechnicien = {
  disponible: true,
  location: LOCATION,
  missionActive: null,
};

describe("prise en charge update", () => {
  test("builds the update for a valid assignment", () => {
    const update = construireMiseAJourPriseEnCharge(TECHNICIEN_ID, FIXED_DATE);

    expect(update.$set.statut).toBe("affectee");
    expect(update.$set.technicien).toBe(TECHNICIEN_ID);

    expect(update.$push.historique).toEqual({
      statut: "affectee",
      acteur: TECHNICIEN_ID,
      date: FIXED_DATE,
    });
  });

  test("pushes exactly one history entry", () => {
    const update = construireMiseAJourPriseEnCharge(TECHNICIEN_ID, FIXED_DATE);

    expect(Object.keys(update.$push)).toEqual(["historique"]);
    expect(Array.isArray(update.$push.historique)).toBe(false);
    expect(update.$push.historique.$each).toBeUndefined();
  });
});

describe("technician eligibility", () => {
  test.each([
    ["is not available", { ...eligibleTechnicien, disponible: false }],
    [
      "has an active mission",
      { ...eligibleTechnicien, missionActive: "64b7f0c2a1b2c3d4e5f60999" },
    ],
    ["has no location", { ...eligibleTechnicien, location: undefined }],
    [
      "has an empty location",
      { ...eligibleTechnicien, location: { type: "Point", coordinates: [] } },
    ],
  ])("rejects a technician who %s", (label, technicien) => {
    expect.assertions(2);

    try {
      verifierEligibilite(technicien);
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(409);
    }
  });

  test("accepts an available technician with a location and no mission", () => {
    expect(() => verifierEligibilite(eligibleTechnicien)).not.toThrow();
  });
});

describe("status transitions", () => {
  test("rejects closing a mission that is still affectee", () => {
    expect.assertions(2);

    try {
      verifierTransition("affectee", "terminee");
    } catch (error) {
      expect(error).toBeInstanceOf(AppError);
      expect(error.statusCode).toBe(409);
    }
  });

  test.each([
    ["affectee", "en_cours"],
    ["en_cours", "terminee"],
  ])("allows %s to %s", (from, to) => {
    expect(() => verifierTransition(from, to)).not.toThrow();
  });

  test.each([
    ["terminee", "en_cours"],
    ["en_cours", "affectee"],
    ["terminee", "affectee"],
  ])("rejects %s to %s", (from, to) => {
    expect(() => verifierTransition(from, to)).toThrow(AppError);
  });
});
