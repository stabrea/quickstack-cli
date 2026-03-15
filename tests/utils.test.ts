import { describe, it, expect } from "vitest";
import {
  toValidPackageName,
  getInstallCommand,
  getRunCommand,
  getLockfileName,
} from "../src/utils.js";

describe("toValidPackageName", () => {
  it("should lowercase the name", () => {
    expect(toValidPackageName("MyProject")).toBe("myproject");
  });

  it("should replace spaces with hyphens", () => {
    expect(toValidPackageName("my project")).toBe("my-project");
  });

  it("should remove leading dots and underscores", () => {
    expect(toValidPackageName(".hidden")).toBe("hidden");
    expect(toValidPackageName("_private")).toBe("private");
  });

  it("should replace invalid characters with hyphens", () => {
    expect(toValidPackageName("my@project!")).toBe("my-project-");
  });

  it("should trim whitespace", () => {
    expect(toValidPackageName("  my-project  ")).toBe("my-project");
  });
});

describe("getInstallCommand", () => {
  it("should return npm install for npm", () => {
    expect(getInstallCommand("npm")).toBe("npm install");
  });

  it("should return pnpm install for pnpm", () => {
    expect(getInstallCommand("pnpm")).toBe("pnpm install");
  });

  it("should return yarn for yarn", () => {
    expect(getInstallCommand("yarn")).toBe("yarn");
  });
});

describe("getRunCommand", () => {
  it("should return npm run <script> for npm", () => {
    expect(getRunCommand("npm", "dev")).toBe("npm run dev");
  });

  it("should return pnpm <script> for pnpm", () => {
    expect(getRunCommand("pnpm", "dev")).toBe("pnpm dev");
  });

  it("should return yarn <script> for yarn", () => {
    expect(getRunCommand("yarn", "dev")).toBe("yarn dev");
  });
});

describe("getLockfileName", () => {
  it("should return package-lock.json for npm", () => {
    expect(getLockfileName("npm")).toBe("package-lock.json");
  });

  it("should return pnpm-lock.yaml for pnpm", () => {
    expect(getLockfileName("pnpm")).toBe("pnpm-lock.yaml");
  });

  it("should return yarn.lock for yarn", () => {
    expect(getLockfileName("yarn")).toBe("yarn.lock");
  });
});
