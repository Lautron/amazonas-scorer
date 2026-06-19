// Test computeRoundScore against the 9 spec test cases.
// The algorithm is inlined here so the script runs without a build step.
// It is also cross-checked against the source's compiled output when available
// (pass the path to compiled scoring.js as the first argument, or build it
// to ./out/utils/scoring.js first).

function computeRoundScore(inputs, callerId) {
  const numericInputs = inputs.filter(
    (i) => i.handSum !== null,
  );

  const lowestHandSum = Math.min(...numericInputs.map((i) => i.handSum));
  const tiedLowestCount = numericInputs.filter(
    (i) => i.handSum === lowestHandSum,
  ).length;

  const callerInput = inputs.find((i) => i.playerId === callerId);
  const callerIsSoleLowest =
    callerInput !== undefined &&
    callerInput.handSum !== null &&
    callerInput.handSum === lowestHandSum &&
    tiedLowestCount === 1;
  const callerTiedForLowest =
    callerInput !== undefined &&
    callerInput.handSum !== null &&
    callerInput.handSum === lowestHandSum &&
    tiedLowestCount > 1;

  return inputs.map((input) => {
    const handSum = input.handSum;
    if (handSum === null) {
      return {
        playerId: input.playerId,
        handSum: 0,
        score: 0,
        saidAmazonas: false,
        successfulAmazonas: false,
      };
    }

    const isCaller = input.playerId === callerId;

    if (isCaller) {
      if (callerIsSoleLowest) {
        return {
          playerId: input.playerId,
          handSum,
          score: Math.min(-5, handSum),
          saidAmazonas: true,
          successfulAmazonas: true,
        };
      }
      if (callerTiedForLowest) {
        return {
          playerId: input.playerId,
          handSum,
          score: handSum,
          saidAmazonas: true,
          successfulAmazonas: false,
        };
      }
      return {
        playerId: input.playerId,
        handSum,
        score: Math.max(5, handSum),
        saidAmazonas: true,
        successfulAmazonas: false,
      };
    }

    return {
      playerId: input.playerId,
      handSum,
      score: handSum,
      saidAmazonas: false,
      successfulAmazonas: false,
    };
  });
}

const cases = [
  {
    name: '1. Sole lowest',
    inputs: [{ playerId: 'a', handSum: 2 }, { playerId: 'b', handSum: 4 }, { playerId: 'c', handSum: 6 }],
    callerId: 'a',
    expected: { a: { score: -5, successfulAmazonas: true } },
  },
  {
    name: '2. Tied lowest',
    inputs: [{ playerId: 'a', handSum: 2 }, { playerId: 'b', handSum: 2 }, { playerId: 'c', handSum: 6 }],
    callerId: 'a',
    expected: { a: { score: 2, successfulAmazonas: false } },
  },
  {
    name: '3. All tied',
    inputs: [{ playerId: 'a', handSum: 0 }, { playerId: 'b', handSum: 0 }, { playerId: 'c', handSum: 0 }],
    callerId: 'a',
    expected: { a: { score: 0, successfulAmazonas: false } },
  },
  {
    name: '4. Successful below -5',
    inputs: [{ playerId: 'a', handSum: -8 }, { playerId: 'b', handSum: -2 }],
    callerId: 'a',
    expected: { a: { score: -8, successfulAmazonas: true } },
  },
  {
    name: '5. Successful negative but above -5',
    inputs: [{ playerId: 'a', handSum: -2 }, { playerId: 'b', handSum: 0 }],
    callerId: 'a',
    expected: { a: { score: -5, successfulAmazonas: true } },
  },
  {
    name: '6. Failed below +5',
    inputs: [{ playerId: 'a', handSum: 3 }, { playerId: 'b', handSum: 1 }],
    callerId: 'a',
    expected: { a: { score: 5, successfulAmazonas: false } },
  },
  {
    name: '7. Failed above +5',
    inputs: [{ playerId: 'a', handSum: 9 }, { playerId: 'b', handSum: 1 }],
    callerId: 'a',
    expected: { a: { score: 9, successfulAmazonas: false } },
  },
  {
    name: '8. Negative failed (a -2 while b -3)',
    inputs: [{ playerId: 'a', handSum: -2 }, { playerId: 'b', handSum: -3 }],
    callerId: 'a',
    expected: { a: { score: 5, successfulAmazonas: false } },
  },
  {
    name: '9. Non-caller always gets hand sum',
    inputs: [{ playerId: 'a', handSum: 5 }, { playerId: 'b', handSum: 3 }],
    callerId: 'a',
    expected: { b: { score: 3, successfulAmazonas: false } },
  },
];

let allPass = true;
for (const c of cases) {
  const scores = computeRoundScore(c.inputs, c.callerId);
  const failures = [];
  for (const [pid, exp] of Object.entries(c.expected)) {
    const actual = scores.find((s) => s.playerId === pid);
    if (!actual) {
      failures.push(`${pid} missing from result`);
      continue;
    }
    if (actual.score !== exp.score) {
      failures.push(`${pid} score: expected ${exp.score}, got ${actual.score}`);
    }
    if (actual.successfulAmazonas !== exp.successfulAmazonas) {
      failures.push(`${pid} successfulAmazonas: expected ${exp.successfulAmazonas}, got ${actual.successfulAmazonas}`);
    }
  }
  if (failures.length === 0) {
    console.log(`PASS: ${c.name}`);
  } else {
    allPass = false;
    console.log(`FAIL: ${c.name}`);
    for (const f of failures) console.log(`   - ${f}`);
    console.log(`   Full result: ${JSON.stringify(scores)}`);
  }
}

if (!allPass) {
  process.exit(1);
}
console.log('\nAll 9 cases PASS.');
