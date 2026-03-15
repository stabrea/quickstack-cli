import { Command } from "commander";
import chalk from "chalk";
import ora from "ora";
import { resolve } from "node:path";
import { existsSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { promptForConfig } from "./prompts.js";
import { scaffoldProject } from "./generators/scaffold.js";
import { VERSION, PACKAGE_NAME } from "./constants.js";
import { getInstallCommand, getRunCommand } from "./utils.js";
import type { TemplateType, PackageManager } from "./types.js";

const BANNER = `
${chalk.bold.cyan("   ___        _      _    ____  _             _    ")}
${chalk.bold.cyan("  / _ \\ _   _(_) ___| | _/ ___|| |_ __ _  ___| | __")}
${chalk.bold.cyan(" | | | | | | | |/ __| |/ \\___ \\| __/ _\` |/ __| |/ /")}
${chalk.bold.cyan(" | |_| | |_| | | (__|   < ___) | || (_| | (__|   < ")}
${chalk.bold.cyan("  \\__\\_\\\\__,_|_|\\___|_|\\_\\____/ \\__\\__,_|\\___|_|\\_\\")}
${chalk.gray("  Scaffold projects with best practices")}
`;

function runGitCommand(args: string[], cwd: string): void {
  execFileSync("git", args, { cwd, stdio: "ignore" });
}

function runInstallCommand(pm: PackageManager, cwd: string): void {
  switch (pm) {
    case "pnpm":
      execFileSync("pnpm", ["install"], { cwd, stdio: "ignore", timeout: 120_000 });
      break;
    case "yarn":
      execFileSync("yarn", [], { cwd, stdio: "ignore", timeout: 120_000 });
      break;
    default:
      execFileSync("npm", ["install"], { cwd, stdio: "ignore", timeout: 120_000 });
      break;
  }
}

async function main(): Promise<void> {
  const program = new Command();

  program
    .name(PACKAGE_NAME)
    .description("Scaffold new projects with best practices")
    .version(VERSION)
    .argument("[project-name]", "Name of the project")
    .option("-t, --template <template>", "Template: next-app, express-api, cli-tool, react-lib")
    .option("--typescript", "Include TypeScript")
    .option("--no-typescript", "Exclude TypeScript")
    .option("--linting", "Include ESLint + Prettier")
    .option("--no-linting", "Exclude ESLint + Prettier")
    .option("--testing", "Include Vitest")
    .option("--no-testing", "Exclude Vitest")
    .option("--cicd", "Include GitHub Actions CI")
    .option("--no-cicd", "Exclude GitHub Actions CI")
    .option("--pm <manager>", "Package manager: npm, pnpm, yarn")
    .option("--no-install", "Skip dependency installation")
    .option("--no-git", "Skip git initialization")
    .action(async (projectNameArg: string | undefined, options: Record<string, unknown>) => {
      console.log(BANNER);

      // Build defaults from CLI flags
      const defaults: Record<string, unknown> = {};

      if (projectNameArg) defaults.projectName = projectNameArg;
      if (options.template) defaults.template = options.template as TemplateType;
      if (typeof options.typescript === "boolean") defaults.typescript = options.typescript;
      if (typeof options.linting === "boolean") defaults.linting = options.linting;
      if (typeof options.testing === "boolean") defaults.testing = options.testing;
      if (typeof options.cicd === "boolean") defaults.cicd = options.cicd;
      if (options.pm) defaults.packageManager = options.pm as PackageManager;

      // Prompt for any missing values
      const config = await promptForConfig(defaults);

      const targetDir = resolve(process.cwd(), config.projectName);

      // Check if directory already exists and has files
      if (existsSync(targetDir)) {
        console.log(
          chalk.yellow(`\n  Warning: Directory "${config.projectName}" already exists.`),
        );
        console.log(chalk.yellow("  Files may be overwritten.\n"));
      }

      // Scaffold the project
      const spinner = ora("Scaffolding project...").start();

      try {
        await scaffoldProject(config, targetDir);
        spinner.succeed("Project scaffolded!");
      } catch (err) {
        spinner.fail("Failed to scaffold project");
        console.error(chalk.red(err instanceof Error ? err.message : String(err)));
        process.exit(1);
      }

      // Initialize git
      if (options.git !== false) {
        const gitSpinner = ora("Initializing git repository...").start();
        try {
          runGitCommand(["init"], targetDir);
          runGitCommand(["add", "-A"], targetDir);
          runGitCommand(["commit", "-m", "Initial commit from quickstack-cli"], targetDir);
          gitSpinner.succeed("Git repository initialized");
        } catch {
          gitSpinner.warn("Git initialization skipped (git not available)");
        }
      }

      // Install dependencies
      if (options.install !== false) {
        const installSpinner = ora(`Installing dependencies with ${config.packageManager}...`).start();
        try {
          runInstallCommand(config.packageManager, targetDir);
          installSpinner.succeed("Dependencies installed");
        } catch {
          installSpinner.warn(
            `Could not install dependencies. Run "${getInstallCommand(config.packageManager)}" manually.`,
          );
        }
      }

      // Print success message
      const runCmd = getRunCommand(config.packageManager, "dev");
      console.log("");
      console.log(chalk.green.bold("  Done! Your project is ready."));
      console.log("");
      console.log(chalk.white("  Next steps:"));
      console.log("");
      console.log(chalk.cyan(`    cd ${config.projectName}`));
      if (options.install === false) {
        console.log(chalk.cyan(`    ${getInstallCommand(config.packageManager)}`));
      }
      console.log(chalk.cyan(`    ${runCmd}`));
      console.log("");
      console.log(
        chalk.gray(`  Created with ${chalk.white("quickstack-cli")} v${VERSION}`),
      );
      console.log("");
    });

  await program.parseAsync(process.argv);
}

main().catch((err) => {
  if (err instanceof Error && err.message.includes("User force closed")) {
    console.log(chalk.yellow("\n  Cancelled."));
    process.exit(0);
  }
  console.error(chalk.red("Error:"), err);
  process.exit(1);
});
