// Smart fridge, 2 AM, fourth door opening: one judgemental family update.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const SENTENCE =
  "Family update: this is the fourth 2 AM visit, and the leftovers have officially filed a restraining order.";

const LIMIT = 280;
const mustMention = ["family", "fourth", "2 am", "leftovers"];
const mustNotMention = ["as an ai", "lorem", "insert ", "tbd"];

function assert(condition: boolean, message: string): void {
  if (!condition) throw new Error(message);
}

function validate(sentence: string): void {
  assert(sentence.trim().length > 0, "sentence is empty");
  assert(sentence.length <= LIMIT, `sentence exceeds ${LIMIT} characters`);
  assert(!sentence.includes("\n") && !sentence.includes("\r"), "must be one line");
  assert(/^[\x20-\x7e]*$/.test(sentence), "must be printable ASCII");
  assert(sentence.endsWith("."), "must end with a period");
  assert(!sentence.includes("  "), "must not contain double spaces");

  const folded = sentence.toLowerCase();
  for (const term of mustMention) {
    assert(folded.includes(term), `missing required topic phrase: ${term}`);
  }
  for (const term of mustNotMention) {
    assert(!folded.includes(term), `banned stock phrase found: ${term}`);
  }

  const wordTotal = sentence.split(/\s+/).length;
  assert(wordTotal >= 10 && wordTotal <= 35, `word count ${wordTotal} out of range`);

  // Exactly one sentence: a single terminal period, no other sentence breaks.
  const periods = (sentence.match(/\./g) ?? []).length;
  assert(periods === 1, `expected exactly one period, found ${periods}`);
  assert(!/[!?]/.test(sentence), "fridge stays deadpan: no ! or ? allowed");

  // It is a group-chat message, so it should open like one, and the visit
  // count should be spelled out as an ordinal rather than a bare digit.
  assert(sentence.startsWith("Family update:"), "must open as a family update");
  assert(
    /\b(first|second|third|fourth|fifth)\b/.test(folded),
    "visit count must be an ordinal word",
  );
}

validate(SENTENCE);

const outputDir = process.env.MAKEFUN_OUTPUT_DIR;
if (!outputDir) {
  throw new Error("MAKEFUN_OUTPUT_DIR environment variable is required");
}

mkdirSync(outputDir, { recursive: true });
const body = `${SENTENCE}\n`;
const filePath = join(outputDir, "entry.txt");
writeFileSync(filePath, body, "utf8");

const roundTrip = readFileSync(filePath, "utf8");
assert(roundTrip === body, "written entry.txt does not match payload byte for byte");
assert(
  Buffer.byteLength(roundTrip, "utf8") === SENTENCE.length + 1,
  "entry.txt must be the sentence plus exactly one newline byte",
);
assert(
  roundTrip.endsWith("\n") && !roundTrip.endsWith("\n\n"),
  "entry.txt must end with a single trailing newline",
);

process.stdout.write(body);
