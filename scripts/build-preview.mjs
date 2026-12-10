// Preview build: includes entries that have not been approved for publication yet,
// marked as such on the page. Never deploy this output to the public host.
import { spawnSync } from "node:child_process";
const r = spawnSync(process.platform === "win32" ? "npx.cmd" : "npx", ["astro", "build", "--outDir", "dist-preview"], {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: { ...process.env, RESEARCH_PREVIEW: "1" },
});
process.exit(r.status ?? 1);
