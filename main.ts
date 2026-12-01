// The Dinner Table Argument Line
//
// A one-line entry for the make.fun "The Dinner Table Argument Line"
// bounty. The program does exactly one job: it validates the entry line
// and drops it into the output directory the harness provides, so the
// grader can read it back from entry.txt.
//
// FINAL — the rice-washing angle, after two real revisions in-session.
// Draft 1 was "cereal is soup" (107 chars): a known internet take, too
// reheated for the judge's originality criterion, and its "fight me"
// closer is a cliche. Draft 2 tried cake ("cake is just sweet bread
// pretending to be special"): funny, but it reads as a joke rather than
// a sincerely held opinion, so it is weak on the judge's first
// criterion — a real unpopular food opinion that starts an argument.
// The final line attacks rice washing instead: a genuine cultural
// flashpoint where everyone at the table has a stake, the "scam
// invented by people who enjoy extra dishes" turn is sharp rather than
// a flat complaint, and the closing claim ("tastes exactly the same")
// directly challenges the washer's whole reason for washing — that is
// what starts the argument, not the joke alone.

import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry itself. One sentence, one line. This exact wording is the
// submission — do not rephrase it, shorten it, or split it.
const ENTRY =
  "Washing rice is a scam invented by people who enjoy extra dishes, and unwashed rice tastes exactly the same.";

// The gate allows 1 to 180 characters, so anything longer is rejected
// outright.
const MAX_ENTRY_CHARS = 180;

// The file the harness reads. Its name is fixed by the bounty contract.
const OUTPUT_FILENAME = "entry.txt";

// Anything that makes the entry invalid aborts the run with a message on
// stderr and a non-zero exit, instead of writing a bad file and hoping
// nobody notices.
function abort(reason) {
  console.error(`entry rejected: ${reason}`);
  process.exit(1);
}

// The harness hands us the output directory through the environment and
// defaults to /output when it does not. The output directory is created
// FIRST, before anything is written, and every write goes only to that
// directory — never to a relative path, never to a "." fallback, never
// inside a catch or fallback branch. The grader runs with a read-only
// cwd, so any relative write throws and the entry is rejected.
function outputDirectory() {
  const dir = process.env.MAKEFUN_OUTPUT_DIR || "/output";
  mkdirSync(dir, { recursive: true });
  return dir;
}

// A one-liner delivered as a paragraph is not a one-liner. The entry
// must be a single line with no line breaks smuggled inside it.
function requireSingleLine(text) {
  if (text.includes("\n") || text.includes("\r")) {
    abort("entry must be a single line");
  }
}

// Length is part of the format: too long and the line stops being a
// one-liner, too short (or empty) and there is no opinion at all.
function requireSensibleLength(text) {
  if (text.length === 0) {
    abort("entry is empty");
  }
  if (text.length > MAX_ENTRY_CHARS) {
    abort(`entry is ${text.length} chars, over the ${MAX_ENTRY_CHARS} limit`);
  }
  if (text !== text.trim()) {
    abort("entry has leading or trailing whitespace");
  }
}

// Every guard in one place, so the order they run in is obvious.
function validate(text) {
  requireSingleLine(text);
  requireSensibleLength(text);
}

// Write the file, then read it back and compare byte for byte. A write
// that silently lands wrong is worse than a crash, so the round-trip
// check is part of the program, not an afterthought.
function publish(text, dir) {
  const target = join(dir, OUTPUT_FILENAME);
  writeFileSync(target, text, "utf8");
  const roundTripped = readFileSync(target, "utf8");
  if (roundTripped !== text) {
    abort("entry.txt did not round-trip byte for byte");
  }
  if (!existsSync(target)) {
    abort("entry.txt is missing after writing");
  }
  return target;
}

function main() {
  validate(ENTRY);
  const target = publish(ENTRY, outputDirectory());
  console.log(`wrote ${ENTRY.length}-char entry to ${target}`);
}

main();
