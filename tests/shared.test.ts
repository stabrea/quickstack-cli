import { describe, it, expect } from "vitest";
import {
  generateGitignore,
  generateEditorconfig,
  generateTsconfig,
  generateEslintConfig,
  generatePrettierConfig,
  generateVitestConfig,
  generateGithubActions,
  generateReadme,
} from "../src/generators/shared.js";
import type { ProjectConfig } from "../src/types.js";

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

describe("generateGitignore", () => {
  it("should include node_modules", () => {
    const result = generateGitignore(makeConfig());
    expect(result.content).toContain("node_modules/");
  });

  it("should include dist", () => {
    const result = generateGitignore(makeConfig());
    expect(result.content).toContain("dist/");
  });
});

describe("generateEditorconfig", () => {
  it("should set indent to 2 spaces", () => {
    const result = generateEditorconfig();
    expect(result.content).toContain("indent_size = 2");
    expect(result.content).toContain("indent_style = space");
  });
});

describe("generateTsconfig", () => {
  it("should return null when typescript is disabled", () => {
    expect(generateTsconfig(makeConfig({ typescript: false }))).toBeNull();
  });

  it("should return tsconfig when typescript is enabled", () => {
    const result = generateTsconfig(makeConfig({ typescript: true }));
    expect(result).not.toBeNull();
    expect(result!.path).toBe("tsconfig.json");

    const parsed = JSON.parse(result!.content);
    expect(parsed.compilerOptions.strict).toBe(true);
  });

  it("should include jsx for next-app", () => {
    const result = generateTsconfig(makeConfig({ template: "next-app" }));
    const parsed = JSON.parse(result!.content);
    expect(parsed.compilerOptions.jsx).toBe("preserve");
  });

  it("should include jsx for react-lib", () => {
    const result = generateTsconfig(makeConfig({ template: "react-lib" }));
    const parsed = JSON.parse(result!.content);
    expect(parsed.compilerOptions.jsx).toBe("react-jsx");
  });
});

describe("generateEslintConfig", () => {
  it("should return null when linting is disabled", () => {
    expect(generateEslintConfig(makeConfig({ linting: false }))).toBeNull();
  });

  it("should return eslint config when linting is enabled", () => {
    const result = generateEslintConfig(makeConfig({ linting: true }));
    expect(result).not.toBeNull();
    expect(result!.path).toBe("eslint.config.js");
  });
});

describe("generatePrettierConfig", () => {
  it("should return empty array when linting is disabled", () => {
    expect(generatePrettierConfig(makeConfig({ linting: false }))).toEqual([]);
  });

  it("should return prettierrc and prettierignore", () => {
    const result = generatePrettierConfig(makeConfig({ linting: true }));
    expect(result.length).toBe(2);
    expect(result[0].path).toBe(".prettierrc");
    expect(result[1].path).toBe(".prettierignore");
  });
});

describe("generateVitestConfig", () => {
  it("should return null when testing is disabled", () => {
    expect(generateVitestConfig(makeConfig({ testing: false }))).toBeNull();
  });

  it("should return vitest.config.ts when testing + TS enabled", () => {
    const result = generateVitestConfig(makeConfig({ testing: true, typescript: true }));
    expect(result).not.toBeNull();
    expect(result!.path).toBe("vitest.config.ts");
  });

  it("should return vitest.config.js when testing enabled but TS disabled", () => {
    const result = generateVitestConfig(makeConfig({ testing: true, typescript: false }));
    expect(result!.path).toBe("vitest.config.js");
  });
});

describe("generateGithubActions", () => {
  it("should return null when cicd is disabled", () => {
    expect(generateGithubActions(makeConfig({ cicd: false }))).toBeNull();
  });

  it("should include lint step when linting is enabled", () => {
    const result = generateGithubActions(makeConfig({ linting: true }));
    expect(result!.content).toContain("Lint");
  });

  it("should include test step when testing is enabled", () => {
    const result = generateGithubActions(makeConfig({ testing: true }));
    expect(result!.content).toContain("Test");
  });

  it("should use npm ci for npm", () => {
    const result = generateGithubActions(makeConfig({ packageManager: "npm" }));
    expect(result!.content).toContain("npm ci");
  });

  it("should use pnpm for pnpm", () => {
    const result = generateGithubActions(makeConfig({ packageManager: "pnpm" }));
    expect(result!.content).toContain("pnpm install --frozen-lockfile");
    expect(result!.content).toContain("pnpm/action-setup");
  });

  it("should use yarn for yarn", () => {
    const result = generateGithubActions(makeConfig({ packageManager: "yarn" }));
    expect(result!.content).toContain("yarn --frozen-lockfile");
  });
});

describe("generateReadme", () => {
  it("should include project name as heading", () => {
    const result = generateReadme(makeConfig({ projectName: "my-cool-project" }));
    expect(result.content).toContain("# my-cool-project");
  });

  it("should include TypeScript badge when enabled", () => {
    const result = generateReadme(makeConfig({ typescript: true }));
    expect(result.content).toContain("TypeScript");
  });

  it("should include correct package manager commands", () => {
    const result = generateReadme(makeConfig({ packageManager: "pnpm" }));
    expect(result.content).toContain("pnpm install");
    expect(result.content).toContain("pnpm dev");
  });
});
