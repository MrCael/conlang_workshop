/*
    Rule lint tests (diagnostic plan stages 10.7-10.11)
    Run from the project root with: npm run test:rules
    Each case prints its diagnostics (or CRASH) next to the expected result
*/
import { wordGeneratorInterpreter } from "../wordGeneratorInterpreter.js";

const base = `
Phonemes:
    p t k a e i l r n b c x y
Classes:
    Stops / S = { p t k }
    Vowels / V = { a e i }
    Liquids / L = { l r n b c x y }
Syllables:
    Syl / Y = { SVL? }
Words:
    W / W = { Y+ }
Rules:
    `;

const cases = [
  ["l > r, al > r", "SHADOWED_RULE (warning) on l > r only"],
  ["al > r, l > r", "order-independent: SHADOWED_RULE on l > r"],
  ["ab > x, bc > y", "nothing"],
  ["a > a", "NO_OP_RULE"],
  ["l > r, l > r", "DUPLICATE_RULE only"],
  ["l > r, l > n", "CONFLICTING_RULE on l > n, no lint"],
  ["l > n, l > l", "CONFLICTING_RULE on l > l"],
  ["l > r, l > n, l > t", "CONFLICTING_RULE x2"],
  ["p !", "nothing"],
  ["pa !", "nothing"],
  ["p !, pa !", "SHADOWED_RULE (info) on pa !"],
  ["pa !, p !", "SHADOWED_RULE (info) on pa !"],
  ["S !, SS !", "SHADOWED_RULE on SS ! (+ REJECTED_CLASS later in 10.12)"],
  ["SV !, S !", "SHADOWED_RULE on SV !"],
  ["pa !, pa !", "DUPLICATE_RULE on second"],
  ["p !, l > r, al > r", "mixed: SHADOWED_RULE on l > r"],
  ["a > p, ta !", "replace + reject mixed, nothing"],
  ["l > r, al > r, kal > n", "l > r and al > r both SHADOWED_RULE"],
  ["l > l, al > r", "NO_OP vs SHADOWED on same span"],
];

for (const [rules, expect] of cases) {
  const src = base + rules + "\n";
  const offset = base.length;
  let out;
  try {
    out = wordGeneratorInterpreter(src);
  } catch (e) {
    console.log(`\n### ${rules}   [expect: ${expect}]\n  CRASH: ${e.constructor.name}: ${e.message}`);
    continue;
  }
  console.log(`\n### ${rules}   [expect: ${expect}]`);
  const ds = out.diagnostics;
  if (!ds.length) console.log("  (no diagnostics)");
  for (const d of ds) {
    console.log(`  ${d.severity.padEnd(7)} ${d.code.padEnd(17)} '${src.slice(d.from, d.to)}' @${d.from - offset}  ${d.message}`);
  }
}

// sanity: base grammar alone
const plain = wordGeneratorInterpreter(base.replace("Rules:\n    ", ""));
console.log("\n### base grammar without rules:", plain.diagnostics.map((d) => d.code));
