import { spawnSync } from "child_process";
import fs from "fs";
import path from "path";
import { verifyPluginZip, fixtureDir, cleanupJsFiles } from "./helpers";

const pluginZipPath = path.resolve(fixtureDir, "dist", "plugin.zip");

const runWebpack = (config = "webpack.config.js") => {
  // Run the webpack bin with the current Node.js instead of npx.
  // On Windows, npx >= 11.21.2 runs bins through cmd.exe with a quoted name,
  // which makes pnpm's .cmd shims resolve the wrong path (npm/cli#10344).
  return spawnSync(
    process.execPath,
    [
      require.resolve("webpack/bin/webpack"),
      "--config",
      config,
      "--mode",
      "production",
    ],
    { cwd: fixtureDir, encoding: "utf-8" },
  );
};

describe("KintonePlugin", () => {
  afterAll(() => {
    // Cleanup the zip
    try {
      fs.unlinkSync(pluginZipPath);
    } catch {
      // noop
    }
    cleanupJsFiles();
  });
  it("should be able to create a plugin zip", { timeout: 300000 }, () => {
    const rs = runWebpack();
    expect(rs.error).toBeUndefined();
    expect(rs.status, `stdout: ${rs.stdout}\nstderr: ${rs.stderr}`).toBe(0);
    verifyPluginZip(pluginZipPath);
  });
});
