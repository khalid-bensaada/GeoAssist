const AppError = require("./AppError");
const { TRANSITIONS } = require("./constants");

function verifierTransition(statutActuel, statutCible) {
  const allowed = TRANSITIONS[statutActuel] || [];

  if (!allowed.includes(statutCible)) {
    throw new AppError(
      `Transition from ${statutActuel} to ${statutCible} is not allowed`,
      409,
    );
  }
}

module.exports = { verifierTransition };
