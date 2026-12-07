(function () {
  'use strict';

  const eligible = ['buy', 'rent', 'card'];
  const maxQuestions = 3;

  function createPractice() {
    let shown = 0;
    let previousRound = -Infinity;
    return {
      offer({ kind, before, delta, round, computer = false, enabled = true }) {
        if (!enabled || computer || delta === 0 || !eligible.includes(kind) ||
            shown >= maxQuestions || round - previousRound < 2) return null;
        const answer = before + delta;
        const choices = [Math.max(0, answer - 1), answer + 1, answer === 0 ? 2 : answer];
        const offset = (before + round + shown) % choices.length;
        const options = choices.slice(offset).concat(choices.slice(0, offset));
        shown += 1;
        previousRound = round;
        return { answer, options };
      },
    };
  }

  if (typeof module === 'object' && module.exports) module.exports = { createPractice };
  else window.IslandPractice = { createPractice };
}());
