// Builds the CommonJS entry. The ESM entry is index.js itself.
// Chevrotain 11 is ESM-only, so it is bundled into the CommonJS file to let
// require() work on every supported Node version.
import { build } from "esbuild";
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";

rmSync("dist", { recursive: true, force: true });
mkdirSync("dist", { recursive: true });

await build({
  entryPoints: ["index.js"],
  outfile: "dist/index.cjs",
  bundle: true,
  format: "cjs",
  platform: "neutral",
  mainFields: ["module", "main"],
  target: ["es2020"],
  legalComments: "none",
  banner: { js: "/* dhis2-rule-engine. Includes Chevrotain (Apache-2.0) and DHIS2 WHO data (BSD-3-Clause). See NOTICE. */" }
});

const types = readFileSync("index.d.ts", "utf8");
writeFileSync("dist/index.d.cts", types);
