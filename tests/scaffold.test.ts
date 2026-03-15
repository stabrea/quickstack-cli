import { describe, it, expect, beforeEach, afterEach } from "vitest";
import { existsSync } from "node:fs";
import { readFile, rm } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { scaffoldProject } from "../src/generators/scaffold.js";
import type { ProjectConfig } from "../src/types.js";

const TEST_DIR = join(tmpdir(), "quickstack-test-" + Date.now());

function makeConfig(overrides: Partial<ProjectConfig> = {}): ProjectConfig {
  return {
    projectName: "test-project",
    template: "express-api",
    typescript: true,
    linting: true,
    testing: true,
    cicd: true,
    packageManager: "npm",
    ...overrides,
  };
}

describe("scaffoldProject", () => {
  afterEach(async () => {
    try {
      await rm(TEST_DIR, { recursive: true, force: true });
    } catch {
      // ignore cleanup errors
    }
  });

  it("should create package.json", async () => {
    const config = makeConfig();
    const dir = join(TEST_DIR, "pkg-test");
    await scaffoldProject(config, dir);

    const pkgPath = join(dir, "package.json");
    expect(existsSync(pkgPath)).toBe(true);

    const pkg = JSON.parse(await readFile(pkgPath, "utf-8"));
    expect(pkg.name).toBe("test-project");
    expect(pkg.type).toBe("module");
    expect(pkg.scripts.dev).toBeDefined();
    expect(pkg.scripts.build).toBeDefined();
  });

  it("should create tsconfig.json when typescript is enabled", async () => {
    const config = makeConfig({ typescript: true });
    const dir = join(TEST_DIR, "ts-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "tsconfig.json"))).toBe(true);
  });

  it("should not create tsconfig.json when typescript is disabled", async () => {
    const config = makeConfig({ typescript: false });
    const dir = join(TEST_DIR, "no-ts-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "tsconfig.json"))).toBe(false);
  });

  it("should create eslint config when linting is enabled", async () => {
    const config = makeConfig({ linting: true });
    const dir = join(TEST_DIR, "lint-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "eslint.config.js"))).toBe(true);
    expect(existsSync(join(dir, ".prettierrc"))).toBe(true);
  });

  it("should not create eslint config when linting is disabled", async () => {
    const config = makeConfig({ linting: false });
    const dir = join(TEST_DIR, "no-lint-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "eslint.config.js"))).toBe(false);
    expect(existsSync(join(dir, ".prettierrc"))).toBe(false);
  });

  it("should create vitest config when testing is enabled", async () => {
    const config = makeConfig({ testing: true });
    const dir = join(TEST_DIR, "test-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "vitest.config.ts"))).toBe(true);
  });

  it("should create CI workflow when cicd is enabled", async () => {
    const config = makeConfig({ cicd: true });
    const dir = join(TEST_DIR, "ci-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, ".github/workflows/ci.yml"))).toBe(true);
  });

  it("should always create .gitignore and .editorconfig", async () => {
    const config = makeConfig();
    const dir = join(TEST_DIR, "common-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, ".gitignore"))).toBe(true);
    expect(existsSync(join(dir, ".editorconfig"))).toBe(true);
    expect(existsSync(join(dir, "README.md"))).toBe(true);
  });

  it("should scaffold next-app template", async () => {
    const config = makeConfig({ template: "next-app" });
    const dir = join(TEST_DIR, "next-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "src/app/layout.tsx"))).toBe(true);
    expect(existsSync(join(dir, "src/app/page.tsx"))).toBe(true);
    expect(existsSync(join(dir, "tailwind.config.js"))).toBe(true);

    const pkg = JSON.parse(await readFile(join(dir, "package.json"), "utf-8"));
    expect(pkg.dependencies.next).toBeDefined();
    expect(pkg.dependencies.react).toBeDefined();
  });

  it("should scaffold cli-tool template with bin field", async () => {
    const config = makeConfig({ template: "cli-tool" });
    const dir = join(TEST_DIR, "cli-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "src/cli.ts"))).toBe(true);
    expect(existsSync(join(dir, "src/commands/greet.ts"))).toBe(true);

    const pkg = JSON.parse(await readFile(join(dir, "package.json"), "utf-8"));
    expect(pkg.bin).toBeDefined();
    expect(pkg.bin["test-project"]).toBe("./dist/cli.js");
  });

  it("should scaffold react-lib template with library exports", async () => {
    const config = makeConfig({ template: "react-lib" });
    const dir = join(TEST_DIR, "lib-test");
    await scaffoldProject(config, dir);

    expect(existsSync(join(dir, "src/components/Button.tsx"))).toBe(true);
    expect(existsSync(join(dir, "vite.config.ts"))).toBe(true);

    const pkg = JSON.parse(await readFile(join(dir, "package.json"), "utf-8"));
    expect(pkg.exports).toBeDefined();
    expect(pkg.peerDependencies.react).toBeDefined();
  });

  it("should use correct package manager in CI config", async () => {
    const config = makeConfig({ cicd: true, packageManager: "pnpm" });
    const dir = join(TEST_DIR, "pm-test");
    await scaffoldProject(config, dir);

    const ci = await readFile(join(dir, ".github/workflows/ci.yml"), "utf-8");
    expect(ci).toContain("pnpm");
    expect(ci).toContain("pnpm/action-setup");
  });
});
