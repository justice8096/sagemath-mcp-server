import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/*
 * Two Claude plugins live in this repository:
 *  - plugin/        the directory listing: one skill, nothing that runs
 *  - plugin-local/  the full plugin: the same skill plus a pinned npx server
 * These checks keep both, the marketplace entry and every pinned command in
 * step with the package version, and guard the rules the Claude directory
 * blocks a submission on.
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const json = (file: string) => JSON.parse(read(file));

const pkg = json("package.json");
const pin = `${pkg.name}@${pkg.version}`;

function filesIn(dir: string): string[] {
  const out: string[] = [];
  const walk = (d: string) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else out.push(path.relative(path.join(root, dir), full).split(path.sep).join("/"));
    }
  };
  walk(path.join(root, dir));
  return out.sort();
}

function wordCount(file: string): number {
  return read(file).replace(/```[\s\S]*?```/g, "").split(/\s+/).filter(Boolean).length;
}

describe("directory plugin (plugin/): skills only", () => {
  const plugin = json("plugin/.claude-plugin/plugin.json");

  it("carries its own version (not below the package), a valid name and a license", () => {
    // This folder no longer pins the server, so its version moves on its own.
    const parts = (v: string) => v.split(".").map(Number);
    const [a, b] = [parts(plugin.version), parts(pkg.version)];
    assert.match(plugin.version, /^\d+\.\d+\.\d+$/);
    assert.ok(a[0] > b[0] || (a[0] === b[0] && (a[1] > b[1] || (a[1] === b[1] && a[2] >= b[2]))), "plugin/ version is below the package version");
    assert.equal(plugin.name, "sage-math-tools");
    // The directory reads a display name that is only a project's name as
    // the project maintainer's own. It must say who makes the plugin.
    assert.equal(plugin.displayName, `Sage Math Tools by ${plugin.author.name}`);
    assert.match(plugin.name, /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$/);
    assert.equal(plugin.license, "CC0-1.0");
    assert.ok(wordCount("plugin/README.md") >= 40);
  });

  it("contains nothing that runs on the user's computer", () => {
    // The directory accepts local MCP servers, hooks and scripts only from
    // Verified organizations. This folder is exactly these files.
    assert.deepEqual(filesIn("plugin"), [
      ".claude-plugin/icon.png",
      ".claude-plugin/plugin.json",
      "LICENSE",
      "README.md",
      "skills/symbolic-math/SKILL.md",
    ]);
    for (const key of ["mcpServers", "hooks", "lspServers", "commands", "agents"]) {
      assert.equal(plugin[key], undefined, `plugin.json must not declare ${key}`);
    }
  });

  it("names the companion plugin and gives no server address or setup command", () => {
    // The directory refuses text that tells Claude or the user to add a
    // server the plugin does not declare. Naming the plugin that has the
    // server is allowed; its address and its setup command are not.
    const readme = read("plugin/README.md");
    const skillText = read("plugin/skills/symbolic-math/SKILL.md");
    assert.ok(readme.includes("sage-math-tools-local"));
    assert.ok(skillText.includes("sage-math-tools-local"));
    assert.ok(!/server|you add/i.test(plugin.description), "plugin.json description must not mention a server to add");
    for (const [name, text] of [["README.md", readme], ["SKILL.md", skillText]] as const) {
      for (const banned of [/\bnpx\b/, /claude mcp add/, /mcpServers/, /\/plugin install/, /sagemath-mcp-server@/, /claude_desktop_config/, /\bMCP\b/, /Docker/, /Node\.js/, /\b(add|install|set up) (the|a|this|that|its) (server|plugin|companion)/i]) {
        assert.ok(!banned.test(text), `plugin/${name} must not contain ${banned}`);
      }
    }
  });
});

describe("full plugin (plugin-local/): starts the server", () => {
  const plugin = json("plugin-local/.claude-plugin/plugin.json");
  const mcp = json("plugin-local/.mcp.json");
  const marketplace = json(".claude-plugin/marketplace.json");

  it("carries the package version and its own name", () => {
    assert.equal(plugin.version, pkg.version);
    assert.equal(plugin.name, "sage-math-tools-local");
    assert.equal(plugin.license, "CC0-1.0");
    assert.ok(wordCount("plugin-local/README.md") >= 40);
  });

  it("is the plugin this repository's marketplace offers", () => {
    assert.equal(marketplace.plugins.length, 1);
    const entry = marketplace.plugins[0];
    assert.equal(entry.name, plugin.name);
    assert.equal(entry.source, "./plugin-local");
    assert.equal(entry.version, pkg.version);
  });

  it("starts the server with npx pinned to this exact version", () => {
    const server = mcp.mcpServers.sagemath;
    assert.equal(server.command, "npx");
    assert.deepEqual(server.args, ["-y", pin]);
    assert.equal(server.env, undefined);
  });

  it("ships no package manifest, lockfile or system file", () => {
    const names = filesIn("plugin-local").map((f) => path.posix.basename(f));
    for (const banned of ["package.json", "package-lock.json", ".npmrc", ".DS_Store", "Thumbs.db", "CLAUDE.md"]) {
      assert.ok(!names.includes(banned), `${banned} must not be in plugin-local/`);
    }
  });
});

describe("listing icon", () => {
  // The directory reads the icon from plugin.json's `icon` field, not from
  // the file name, so a bundled image with no field leaves the listing bare.
  for (const dir of ["plugin", "plugin-local"]) {
    it(`${dir} names its icon in plugin.json and the file is a square PNG`, () => {
      const manifest = json(`${dir}/.claude-plugin/plugin.json`);
      assert.equal(manifest.icon, "./.claude-plugin/icon.png");
      const png = fs.readFileSync(path.join(root, dir, manifest.icon));
      assert.equal(png.subarray(1, 4).toString("latin1"), "PNG");
      const width = png.readUInt32BE(16);
      const height = png.readUInt32BE(20);
      assert.equal(width, height);
      assert.ok(width >= 512 && width <= 2048);
      assert.ok(png.length < 2 * 1024 * 1024);
    });
  }
});

describe("the symbolic-math skill", () => {
  const skill = read("plugin/skills/symbolic-math/SKILL.md");

  it("is the same file in both plugins", () => {
    assert.equal(read("plugin-local/skills/symbolic-math/SKILL.md"), skill);
  });

  it("has front matter and carries no setup command", () => {
    assert.match(skill, /^---\r?\nname: symbolic-math\r?\ndescription: .+\r?\n---\r?\n/);
    assert.ok(!/\bnpx\b/.test(skill));
  });

  it("names only tools the server registers", () => {
    const named = new Set(skill.match(/sage_[a-z_]+/g));
    const registered = new Set<string>();
    for (const file of fs.readdirSync(path.join(root, "src", "tools"))) {
      for (const m of read(path.join("src", "tools", file)).matchAll(/"(sage_[a-z_]+)"/g)) registered.add(m[1]);
    }
    assert.equal(registered.size, 10);
    assert.deepEqual([...named].sort(), [...registered].sort());
  });
});
