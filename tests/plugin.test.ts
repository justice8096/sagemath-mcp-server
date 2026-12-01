import { describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

/*
 * The Claude plugin in plugin/ starts this server through a pinned npx
 * command. These checks keep the plugin, the marketplace entry and the pin in
 * step with the package version, and guard the rules the plugin directory
 * blocks a submission on.
 */

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const read = (file: string) => fs.readFileSync(path.join(root, file), "utf8");
const json = (file: string) => JSON.parse(read(file));

describe("Claude plugin", () => {
  const pkg = json("package.json");
  const plugin = json("plugin/.claude-plugin/plugin.json");
  const mcp = json("plugin/.mcp.json");
  const marketplace = json(".claude-plugin/marketplace.json");

  it("carries the package version everywhere", () => {
    assert.equal(plugin.version, pkg.version);
    const entry = marketplace.plugins.find((p: any) => p.name === plugin.name);
    assert.ok(entry, "marketplace lists the plugin");
    assert.equal(entry.version, pkg.version);
    assert.equal(entry.source, "./plugin");
  });

  it("starts the server with npx pinned to this exact version", () => {
    const server = mcp.mcpServers.sagemath;
    assert.equal(server.command, "npx");
    assert.deepEqual(server.args, ["-y", `${pkg.name}@${pkg.version}`]);
    assert.equal(server.env, undefined);
  });

  it("has a valid name, a license and a README long enough to list", () => {
    assert.match(plugin.name, /^[a-z0-9][a-z0-9-]{0,62}[a-z0-9]$/);
    assert.equal(plugin.license, "CC0-1.0");
    assert.ok(fs.existsSync(path.join(root, "plugin", "LICENSE")));
    const prose = read("plugin/README.md").replace(/```[\s\S]*?```/g, "");
    assert.ok(prose.split(/\s+/).filter(Boolean).length >= 40);
  });

  it("the skill names only tools the server registers", () => {
    const skill = read("plugin/skills/symbolic-math/SKILL.md");
    assert.match(skill, /^---\nname: symbolic-math\ndescription: .+\n---\n/);
    const named = new Set(skill.match(/sage_[a-z_]+/g));
    const registered = new Set<string>();
    for (const file of fs.readdirSync(path.join(root, "src", "tools"))) {
      for (const m of read(path.join("src", "tools", file)).matchAll(/"(sage_[a-z_]+)"/g)) registered.add(m[1]);
    }
    assert.equal(registered.size, 10);
    assert.deepEqual([...named].sort(), [...registered].sort());
  });

  it("ships no package manifest, lockfile or system file in the plugin folder", () => {
    const names: string[] = [];
    const walk = (dir: string) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        names.push(entry.name);
        if (entry.isDirectory()) walk(path.join(dir, entry.name));
      }
    };
    walk(path.join(root, "plugin"));
    for (const banned of ["package.json", "package-lock.json", ".npmrc", ".DS_Store", "Thumbs.db", "CLAUDE.md"]) {
      assert.ok(!names.includes(banned), `${banned} must not be in plugin/`);
    }
  });
});
