// Run with:  node --test
// Needs a dev dependency:  npm i -D yaml
import test from "node:test";
import assert from "node:assert/strict";
import YAML from "yaml";
import { ciWorkflow, preCommit } from "./templates.js";

const py = (p, deps = "requirements.txt") => ({ path: p, stack: { node: false, python: true, pythonDeps: deps } });
const node = (p, pm = "npm", lock = false) => ({ path: p, stack: { node: true, python: false, packageManager: pm, hasNodeLock: lock } });

const cases = {
  "python root": [py("")],
  "python pipfile": [py("", "pipfile")],
  "python pyproject": [py("", "pyproject")],
  "node npm, no lockfile": [node("")],
  "node npm with lockfile": [node("", "npm", true)],
  "node pnpm": [node("", "pnpm", true)],
  "node yarn": [node("", "yarn", true)],
  "monorepo": [node("frontend", "npm", true), py("backend")],
  "folder name with a colon": [py("my: app")],
  "folder name with a hash": [py("app #1")],
};

for (const [name, projects] of Object.entries(cases)) {
  test(`generated CI workflow is valid YAML: ${name}`, () => {
    const doc = YAML.parse(ciWorkflow(projects), { strict: true });
    assert.ok(doc.jobs.baseline.steps.length > 0);
    for (const step of doc.jobs.baseline.steps) {
      assert.ok(step.uses || step.run, "every step needs uses or run");
    }
  });
}

test("pre-commit config is valid YAML", () => {
  assert.ok(YAML.parse(preCommit(), { strict: true }).repos.length > 0);
});
