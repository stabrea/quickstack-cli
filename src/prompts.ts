import { input, select, confirm } from "@inquirer/prompts";
import type { ProjectConfig, TemplateType, PackageManager } from "./types.js";
import { TEMPLATE_DESCRIPTIONS } from "./constants.js";
import { toValidPackageName } from "./utils.js";

export async function promptForConfig(
  defaults: Partial<ProjectConfig> = {},
): Promise<ProjectConfig> {
  const projectName =
    defaults.projectName ??
    (await input({
      message: "Project name:",
      default: "my-project",
      validate: (value) => {
        if (!value.trim()) return "Project name is required";
        if (!/^[a-zA-Z0-9._-][a-zA-Z0-9._\- ]*$/.test(value.trim())) {
          return "Invalid project name";
        }
        return true;
      },
      transformer: (value) => toValidPackageName(value),
    }));

  const template =
    defaults.template ??
    ((await select({
      message: "Template:",
      choices: [
        {
          value: "next-app",
          name: `next-app     - ${TEMPLATE_DESCRIPTIONS["next-app"]}`,
        },
        {
          value: "express-api",
          name: `express-api  - ${TEMPLATE_DESCRIPTIONS["express-api"]}`,
        },
        {
          value: "cli-tool",
          name: `cli-tool     - ${TEMPLATE_DESCRIPTIONS["cli-tool"]}`,
        },
        {
          value: "react-lib",
          name: `react-lib    - ${TEMPLATE_DESCRIPTIONS["react-lib"]}`,
        },
      ],
    })) as TemplateType);

  const typescript =
    defaults.typescript ??
    (await confirm({
      message: "Include TypeScript?",
      default: true,
    }));

  const linting =
    defaults.linting ??
    (await confirm({
      message: "Include ESLint + Prettier?",
      default: true,
    }));

  const testing =
    defaults.testing ??
    (await confirm({
      message: "Include testing (Vitest)?",
      default: true,
    }));

  const cicd =
    defaults.cicd ??
    (await confirm({
      message: "Include CI/CD (GitHub Actions)?",
      default: true,
    }));

  const packageManager =
    defaults.packageManager ??
    ((await select({
      message: "Package manager:",
      choices: [
        { value: "npm", name: "npm" },
        { value: "pnpm", name: "pnpm" },
        { value: "yarn", name: "yarn" },
      ],
      default: "npm",
    })) as PackageManager);

  return {
    projectName: toValidPackageName(projectName),
    template,
    typescript,
    linting,
    testing,
    cicd,
    packageManager,
  };
}
