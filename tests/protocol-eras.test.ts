import { after, before, describe, it } from "node:test";
import assert from "node:assert/strict";
import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { fileURLToPath } from "node:url";

import { Client, StreamableHTTPClientTransport } from "@modelcontextprotocol/client";
import { StdioClientTransport } from "@modelcontextprotocol/client/stdio";

import { createHttpApp } from "../src/http.ts";
import { initSageExecutor } from "../src/services/sage-executor.ts";

/*
 * The server answers two protocol eras on the same endpoint:
 *  - MCP 2026-07-28: no handshake, server/discover, a per-request envelope
 *  - the 2025-era protocol: initialize, then requests
 * These tests drive both with the SDK's own client, over HTTP and over stdio,
 * and pin the details older clients depend on.
 */

const MODERN = "2026-07-28";
const KEY = "protocol-era-test-key-0123456789";
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const posixOnly = { skip: process.platform === "win32" };

type Mode = "legacy" | "auto" | { pin: string };

function writeSage(dir: string): void {
  // Stand-in for sage: prints a fixed result for any program.
  fs.writeFileSync(path.join(dir, "sage"), "#!/bin/sh\necho RESULT\n", { mode: 0o755 });
}

async function exercise(client: Client, canRunSage: boolean): Promise<void> {
  const { tools } = await client.listTools();
  assert.equal(tools.length, 10);
  assert.equal(tools[0].name, "sage_evaluate");
  const evaluate = tools.find((tool) => tool.name === "sage_evaluate")!;
  assert.equal(evaluate.annotations?.readOnlyHint, false);
  assert.equal(evaluate.annotations?.destructiveHint, true);
  for (const tool of tools) assert.ok(tool.title, `${tool.name} has a title`);

  // Refused at validation in both eras, before any process starts.
  let refused = false;
  try {
    const result: any = await client.callTool({
      name: "sage_factor",
      arguments: { expression: "__import__('os').system('id')" },
    });
    refused = result.isError === true;
  } catch {
    refused = true;
  }
  assert.equal(refused, true);

  if (canRunSage) {
    const result: any = await client.callTool({ name: "sage_factor", arguments: { expression: "x^2 - 1" } });
    assert.notEqual(result.isError, true);
    assert.equal(result.content[0].text, "RESULT");
  }
}

describe("HTTP serves both protocol eras on /mcp", () => {
  let server: Server;
  let url: string;
  let dir: string;
  const canRunSage = process.platform !== "win32";

  before(async () => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "sagemath-mcp-eras-"));
    if (canRunSage) {
      writeSage(dir);
      await initSageExecutor({ PATH: dir, SAGE_EXECUTION_MODE: "local", SAGE_TIMEOUT: "5000" });
    }
    const app = createHttpApp({ host: "127.0.0.1", port: 0, apiKey: KEY });
    await new Promise<void>((resolve) => {
      server = app.listen(0, "127.0.0.1", () => resolve());
    });
    url = `http://127.0.0.1:${(server.address() as AddressInfo).port}/mcp`;
  });

  after(() => {
    server.closeAllConnections?.();
    server.close();
    fs.rmSync(dir, { recursive: true, force: true });
  });

  async function connect(mode: Mode): Promise<Client> {
    const client = new Client({ name: "era-test", version: "0.0.0" }, { versionNegotiation: { mode } });
    await client.connect(
      new StreamableHTTPClientTransport(new URL(url), { requestInit: { headers: { "X-API-Key": KEY } } })
    );
    return client;
  }

  const post = (body: unknown, headers: Record<string, string> = {}) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json, text/event-stream", ...headers },
      body: JSON.stringify(body),
    });
  const envelope = { "io.modelcontextprotocol/protocolVersion": MODERN, "io.modelcontextprotocol/clientCapabilities": {} };
  const modernHeaders = (method: string) => ({ "X-API-Key": KEY, "Mcp-Method": method, "MCP-Protocol-Version": MODERN });

  it("a negotiating client lands on 2026-07-28", async () => {
    const client = await connect("auto");
    try {
      assert.equal(client.getProtocolEra(), "modern");
      assert.equal(client.getNegotiatedProtocolVersion(), MODERN);
      assert.equal(client.getServerVersion()?.name, "sagemath-mcp-server");
      await exercise(client, canRunSage);
    } finally {
      await client.close();
    }
  });

  it("a client pinned to 2026-07-28 is served", async () => {
    const client = await connect({ pin: MODERN });
    try {
      assert.equal(client.getProtocolEra(), "modern");
      await exercise(client, canRunSage);
    } finally {
      await client.close();
    }
  });

  it("a 2025-era client is still served", async () => {
    const client = await connect("legacy");
    try {
      assert.equal(client.getProtocolEra(), "legacy");
      assert.notEqual(client.getNegotiatedProtocolVersion(), MODERN);
      await exercise(client, canRunSage);
    } finally {
      await client.close();
    }
  });

  it("answers server/discover with versions, identity and cache fields", async () => {
    const res = await post(
      { jsonrpc: "2.0", id: 1, method: "server/discover", params: { _meta: envelope } },
      modernHeaders("server/discover")
    );
    assert.equal(res.status, 200);
    const { result }: any = await res.json();
    assert.ok(result.supportedVersions.includes(MODERN));
    assert.equal(result.resultType, "complete");
    assert.equal(result._meta["io.modelcontextprotocol/serverInfo"].name, "sagemath-mcp-server");
    assert.ok(result.capabilities.tools);
  });

  it("2026-07-28 tools/list carries resultType, ttlMs and cacheScope", async () => {
    const res = await post(
      { jsonrpc: "2.0", id: 2, method: "tools/list", params: { _meta: envelope } },
      modernHeaders("tools/list")
    );
    assert.equal(res.status, 200);
    const { result }: any = await res.json();
    assert.equal(result.tools.length, 10);
    assert.equal(result.resultType, "complete");
    assert.equal(typeof result.ttlMs, "number");
    assert.equal(result.cacheScope, "private");
  });

  it("2025-era requests still get a plain JSON body, not an event stream", async () => {
    const res = await post({ jsonrpc: "2.0", id: 3, method: "tools/list", params: {} }, { "X-API-Key": KEY });
    assert.equal(res.status, 200);
    assert.match(res.headers.get("content-type") ?? "", /^application\/json/);
    const { result }: any = await res.json();
    assert.equal(result.tools.length, 10);
    assert.equal(result.resultType, undefined);
  });

  it("the API key is required in both eras", async () => {
    const modern = await post(
      { jsonrpc: "2.0", id: 4, method: "server/discover", params: { _meta: envelope } },
      { "Mcp-Method": "server/discover", "MCP-Protocol-Version": MODERN }
    );
    assert.equal(modern.status, 401);
    const legacy = await post({ jsonrpc: "2.0", id: 5, method: "tools/list", params: {} });
    assert.equal(legacy.status, 401);
    await assert.rejects(async () => {
      const client = new Client({ name: "era-test", version: "0.0.0" }, { versionNegotiation: { mode: "auto" } });
      await client.connect(new StreamableHTTPClientTransport(new URL(url)));
    });
  });
});

describe("stdio serves both protocol eras", posixOnly, () => {
  let dir: string;

  before(() => {
    dir = fs.mkdtempSync(path.join(os.tmpdir(), "sagemath-mcp-stdio-"));
    writeSage(dir);
  });

  after(() => {
    fs.rmSync(dir, { recursive: true, force: true });
  });

  async function connect(mode: Mode): Promise<Client> {
    const client = new Client({ name: "era-test", version: "0.0.0" }, { versionNegotiation: { mode } });
    await client.connect(
      new StdioClientTransport({
        command: process.execPath,
        args: ["--import", "tsx", path.join(root, "src", "index.ts")],
        cwd: root,
        env: {
          PATH: `${dir}${path.delimiter}${process.env.PATH ?? ""}`,
          SAGE_EXECUTION_MODE: "local",
          SAGE_TIMEOUT: "5000",
        },
        stderr: "ignore",
      })
    );
    return client;
  }

  it("a negotiating client lands on 2026-07-28", async () => {
    const client = await connect("auto");
    try {
      assert.equal(client.getProtocolEra(), "modern");
      assert.equal(client.getNegotiatedProtocolVersion(), MODERN);
      await exercise(client, true);
    } finally {
      await client.close();
    }
  });

  it("a 2025-era client is still served", async () => {
    const client = await connect("legacy");
    try {
      assert.equal(client.getProtocolEra(), "legacy");
      await exercise(client, true);
    } finally {
      await client.close();
    }
  });
});
