// The Cloudflare build container checks out the repository without the
// dependencies. Without them the type check of the test files fails, because
// their type dependencies (vitest, @testing-library) are not in the checkout.
// Install the dependencies when they are missing so a clean checkout builds.
import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

const required = [
  "vite",
  "typescript",
  "vitest",
  "@testing-library/react",
  "@testing-library/jest-dom",
  "@testing-library/user-event",
  "@vitejs/plugin-react",
  "vite-plugin-pwa",
];

const missing = required.filter((name) => !existsSync(join(root, "node_modules", name, "package.json")));
if (missing.length === 0) process.exit(0);

console.log("Installing missing dependencies: " + missing.join(", "));
const result = spawnSync("npm", ["ci", "--include=dev", "--no-audit", "--no-fund"], {
  cwd: root,
  stdio: "inherit",
  shell: process.platform === "win32",
});

if (result.error) {
  console.error(result.error.message);
  process.exit(1);
}
process.exit(result.status ?? 1);
