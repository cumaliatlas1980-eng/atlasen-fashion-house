import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { FlatCompat } from "@eslint/eslintrc";

const compat = new FlatCompat({ baseDirectory: dirname(fileURLToPath(import.meta.url)) });

export default [
  // Archived project snapshots are preserved for migration/reference, not linted as active app code.
  { ignores: ["legacy-import/**", "legacy-mirror/**", "legacy-branches/**"] },
  ...compat.extends("next/core-web-vitals", "next/typescript")
];
