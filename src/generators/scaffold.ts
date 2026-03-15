import { mkdir } from "node:fs/promises";
import type { GeneratedFile, ProjectConfig } from "../types.js";
import { toValidPackageName, writeFiles } from "../utils.js";
import { getSharedFiles } from "./shared.js";
import {
  getNextAppFiles,
  getExpressApiFiles,
  getCliToolFiles,
  getReactLibFiles,
} from "../templates/index.js";

function buildPackageJson(
  config: ProjectConfig,
  templateData: {
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
    scripts: Record<string, string>;
  },
): GeneratedFile {
  const packageName = toValidPackageName(config.projectName);

  const pkg: Record<string, unknown> = {
    name: packageName,
    version: "0.1.0",
    private: config.template !== "react-lib" && config.template !== "cli-tool",
    type: "module",
    description: "",
    scripts: templateData.scripts,
    dependencies: sortObject(templateData.dependencies),
    devDependencies: sortObject(templateData.devDependencies),
  };

  // Add bin field for CLI tools
  if (config.template === "cli-tool") {
    pkg.bin = {
      [packageName]: "./dist/cli.js",
    };
    pkg.main = "./dist/index.js";
    pkg.types = config.typescript ? "./dist/index.d.ts" : undefined;
    pkg.files = ["dist", "LICENSE", "README.md"];
    pkg.private = false;
  }

  // Add exports for react-lib
  if (config.template === "react-lib") {
    pkg.main = "./dist/index.cjs";
    pkg.module = "./dist/index.mjs";
    pkg.types = config.typescript ? "./dist/index.d.ts" : undefined;
    pkg.exports = {
      ".": {
        import: "./dist/index.mjs",
        require: "./dist/index.cjs",
        types: config.typescript ? "./dist/index.d.ts" : undefined,
      },
    };
    pkg.files = ["dist", "LICENSE", "README.md"];
    pkg.peerDependencies = {
      react: "^18.0.0 || ^19.0.0",
      "react-dom": "^18.0.0 || ^19.0.0",
    };
    pkg.private = false;
  }

  pkg.license = "MIT";
  pkg.engines = { node: ">=18.0.0" };

  // Clean undefined values
  const cleaned = JSON.parse(JSON.stringify(pkg));

  return {
    path: "package.json",
    content: JSON.stringify(cleaned, null, 2) + "\n",
  };
}

function sortObject(obj: Record<string, string>): Record<string, string> {
  return Object.fromEntries(
    Object.entries(obj).sort(([a], [b]) => a.localeCompare(b)),
  );
}

export async function scaffoldProject(
  config: ProjectConfig,
  targetDir: string,
): Promise<void> {
  // Create target directory
  await mkdir(targetDir, { recursive: true });

  // Get template-specific files
  let templateData: {
    files: GeneratedFile[];
    dependencies: Record<string, string>;
    devDependencies: Record<string, string>;
    scripts: Record<string, string>;
  };

  switch (config.template) {
    case "next-app":
      templateData = getNextAppFiles(config);
      break;
    case "express-api":
      templateData = getExpressApiFiles(config);
      break;
    case "cli-tool":
      templateData = getCliToolFiles(config);
      break;
    case "react-lib":
      templateData = getReactLibFiles(config);
      break;
  }

  // Get shared files (gitignore, editorconfig, eslint, prettier, vitest, CI, readme)
  const sharedFiles = getSharedFiles(config);

  // Build package.json
  const packageJson = buildPackageJson(config, templateData);

  // Combine all files
  const allFiles: GeneratedFile[] = [
    packageJson,
    ...sharedFiles,
    ...templateData.files,
  ];

  // Write everything
  await writeFiles(targetDir, allFiles);
}
