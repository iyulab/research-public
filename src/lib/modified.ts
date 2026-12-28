import { execFileSync } from "node:child_process";

// The day each source file last changed, read from the commit history, so that a page's date moves only
// when its text does. Empty when the history is not available; pages then carry no date.
const days = new Map<string, string>();
try {
  const log = execFileSync("git", ["log", "--format=%x00%cs", "--name-only", "--relative", "--", "src"], { encoding: "utf8", maxBuffer: 1 << 28 });
  for (const commit of log.split("\0").slice(1)) {
    const [day, ...files] = commit.split("\n").filter(Boolean);
    for (const f of files) if (!days.has(f)) days.set(f, day);
  }
} catch {
  // Not a repository, or no git.
}

/** The latest day among the files a page is made from. */
export const modified = (files: string[]) => files.map((f) => days.get(f)).filter((d) => d !== undefined).sort().at(-1);
