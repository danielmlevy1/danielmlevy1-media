import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { safeError } from "@daniellevy/assistant-kit/safe-error";

/** Rules every app in the suite keeps: the shared contract says what the code does, and logs hold no private details. */

vi.mock("@/lib/firebase/admin", () => ({ adminDb: vi.fn(), adminAuth: vi.fn(), adminStorage: vi.fn() }));
const { MEDIA_TOOLS } = await import("@/lib/assistant/tools");

function row(app: string) {
  const table = /<!-- assistant-tools:start -->([\s\S]*?)<!-- assistant-tools:end -->/.exec(readFileSync("LAUNCHER-INTEGRATION.md", "utf8"));
  const cells = table?.[1].split("\n").map((l) => l.split("|").slice(1, -1).map((c) => c.trim().replace(/`/g, ""))).find((c) => c[0] === app);
  return cells && { how: cells[1], address: cells[2], writes: cells[3] === "yes" };
}

describe("LAUNCHER-INTEGRATION.md", () => {
  it("lists this app's assistant tools at their real address, and whether they can change things", () => {
    const base = /["'`](\/[a-z-]+)["'`]/.exec(readFileSync("lib/base-path.ts", "utf8"))?.[1];
    expect(existsSync("app/api/assistant/route.ts")).toBe(true);
    expect(row("media")).toEqual({ how: "app route", address: `${base}/api/assistant`, writes: MEDIA_TOOLS.some((t) => t.kind === "write") });
  });
});

describe("error logs", () => {
  it("never carry the message, only what kind and where", () => {
    const line = safeError(Object.assign(new Error("Rosenberg oncology invoice"), { code: 7 }));
    expect(line).toMatch(/^Error code=7/);
    expect(line).not.toMatch(/Rosenberg/);
  });

  it("go through safeError everywhere on the server", () => {
    const bad: string[] = [];
    const walk = (dir: string) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = join(dir, e.name);
        if (e.isDirectory()) walk(p);
        else if (/\.tsx?$/.test(e.name) && p !== join("lib", "firebase", "client.ts")) {
          for (const m of readFileSync(p, "utf8").matchAll(/console\.(?:error|warn|log)\(([\s\S]*?)\);\n/g)) {
            const rest = m[1].replace(/safeError\(\w+\)/g, "").replace(/"(?:[^"\\]|\\.)*"/g, "");
            if (/\b(?:e|err|error|\w+Err)\b|\.message\b/.test(rest)) bad.push(`${p}: ${m[1].slice(0, 80)}`);
          }
        }
      }
    };
    ["app", "lib"].forEach(walk);
    expect(bad).toEqual([]);
  });
});
