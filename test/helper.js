// TESTING - tiny helper so every test case is recorded in a test log (test/test-log.md).
// Each case has an id, what it checks, the input, the expected result and the actual result.
const rows = [];

export function check(id, what, input, expected, actual) {
  const pass = JSON.stringify(expected) === JSON.stringify(actual);
  rows.push({ id, what, input, expected, actual, pass });
  if (!pass) {
    throw new Error(`${id} FAILED: ${what}\n expected: ${JSON.stringify(expected)}\n actual:   ${JSON.stringify(actual)}`);
  }
}

const cell = (v) => String(typeof v === "string" ? v : JSON.stringify(v)).replaceAll("|", "\\|").replaceAll("\n", " ");

// When the test run ends, write the log as a Markdown table (paste into the test plan).
globalThis.addEventListener("unload", () => {
  if (!rows.length) return;
  const stamp = new Date().toISOString().slice(0, 19).replace("T", " ");
  const lines = [
    "# Bean Voyage test log",
    `Run: ${stamp}  |  Passed: ${rows.filter((r) => r.pass).length} / ${rows.length}`,
    "",
    "| ID | What is tested | Input | Expected | Actual | Result |",
    "|----|----------------|-------|----------|--------|--------|",
    ...rows.map((r) => `| ${r.id} | ${cell(r.what)} | ${cell(r.input)} | ${cell(r.expected)} | ${cell(r.actual)} | ${r.pass ? "PASS" : "FAIL"} |`),
  ];
  Deno.writeTextFileSync(new URL("./test-log.md", import.meta.url), lines.join("\n"));
});
