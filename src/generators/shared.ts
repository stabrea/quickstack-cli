import type { GeneratedFile, ProjectConfig } from "../types.js";
import { getLockfileName } from "../utils.js";

export function generateGitignore(config: ProjectConfig): GeneratedFile {
  const lines = [
    "# Dependencies",
    "node_modules/",
    "",
    "# Build output",
    "dist/",
    ".next/",
    "out/",
    "build/",
    "",
    "# Environment",
    ".env",
    ".env.local",
    ".env.*.local",
    "",
    "# IDE",
    ".vscode/",
    ".idea/",
    "*.swp",
    "*.swo",
    "",
    "# OS",
    ".DS_Store",
    "Thumbs.db",
    "",
    "# Logs",
    "*.log",
    "npm-debug.log*",
    "pnpm-debug.log*",
    "yarn-debug.log*",
    "yarn-error.log*",
    "",
    "# Testing",
    "coverage/",
    "",
    "# TypeScript",
    "*.tsbuildinfo",
    "",
  ];

  return { path: ".gitignore", content: lines.join("\n") };
}

export function generateEditorconfig(): GeneratedFile {
  return {
    path: ".editorconfig",
    content: `root = true

[*]
indent_style = space
indent_size = 2
end_of_line = lf
charset = utf-8
trim_trailing_whitespace = true
insert_final_newline = true

[*.md]
trim_trailing_whitespace = false
`,
  };
}

export function generateTsconfig(config: ProjectConfig): GeneratedFile | null {
  if (!config.typescript) return null;

  const base: Record<string, unknown> = {
    compilerOptions: {
      target: "ES2022",
      module: "ESNext",
      moduleResolution: "bundler",
      lib: ["ES2022"],
      outDir: "./dist",
      rootDir: "./src",
      declaration: true,
      declarationMap: true,
      sourceMap: true,
      strict: true,
      esModuleInterop: true,
      skipLibCheck: true,
      forceConsistentCasingInFileNames: true,
      resolveJsonModule: true,
      isolatedModules: true,
      noUnusedLocals: true,
      noUnusedParameters: true,
      noFallthroughCasesInSwitch: true,
    },
    include: ["src/**/*"],
    exclude: ["node_modules", "dist"],
  };

  if (config.template === "next-app") {
    base.compilerOptions = {
      ...(base.compilerOptions as Record<string, unknown>),
      target: "ES2017",
      lib: ["dom", "dom.iterable", "esnext"],
      allowJs: true,
      noEmit: true,
      incremental: true,
      module: "esnext",
      jsx: "preserve",
      plugins: [{ name: "next" }],
      paths: { "@/*": ["./src/*"] },
    };
    base.include = ["next-env.d.ts", "**/*.ts", "**/*.tsx"];
    delete (base as Record<string, unknown>).exclude;
    (base as Record<string, unknown>).exclude = ["node_modules"];
  }

  if (config.template === "react-lib") {
    (base.compilerOptions as Record<string, unknown>).jsx = "react-jsx";
    (base.compilerOptions as Record<string, unknown>).lib = ["ES2022", "DOM", "DOM.Iterable"];
  }

  return {
    path: "tsconfig.json",
    content: JSON.stringify(base, null, 2) + "\n",
  };
}

export function generateEslintConfig(config: ProjectConfig): GeneratedFile | null {
  if (!config.linting) return null;

  let content: string;

  if (config.template === "next-app") {
    content = `import js from "@eslint/js";
import next from "@next/eslint-plugin-next";

export default [
  js.configs.recommended,
  {
    plugins: { "@next/next": next },
    rules: {
      ...next.configs.recommended.rules,
      ...next.configs["core-web-vitals"].rules,
    },
  },
  {
    ignores: [".next/", "node_modules/"],
  },
];
`;
  } else if (config.template === "react-lib") {
    content = `import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";

export default [
  js.configs.recommended,
  {
    plugins: { "react-hooks": reactHooks },
    rules: {
      ...reactHooks.configs.recommended.rules,
    },
  },
  {
    ignores: ["dist/", "node_modules/"],
  },
];
`;
  } else {
    content = `import js from "@eslint/js";

export default [
  js.configs.recommended,
  {
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: "module",
      globals: {
        console: "readonly",
        process: "readonly",
      },
    },
    rules: {
      "no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "no-console": "off",
    },
  },
  {
    ignores: ["dist/", "node_modules/"],
  },
];
`;
  }

  return { path: "eslint.config.js", content };
}

export function generatePrettierConfig(config: ProjectConfig): GeneratedFile[] {
  if (!config.linting) return [];

  return [
    {
      path: ".prettierrc",
      content: JSON.stringify(
        {
          semi: true,
          singleQuote: false,
          tabWidth: 2,
          trailingComma: "all",
          printWidth: 100,
          bracketSpacing: true,
          arrowParens: "always",
        },
        null,
        2,
      ) + "\n",
    },
    {
      path: ".prettierignore",
      content: "dist\nnode_modules\ncoverage\n.next\n",
    },
  ];
}

export function generateVitestConfig(config: ProjectConfig): GeneratedFile | null {
  if (!config.testing) return null;

  const ext = config.typescript ? "ts" : "js";

  return {
    path: `vitest.config.${ext}`,
    content: `import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globals: true,
    include: ["tests/**/*.test.${ext}"],
    coverage: {
      provider: "v8",
      reporter: ["text", "lcov"],
    },
  },
});
`,
  };
}

export function generateGithubActions(config: ProjectConfig): GeneratedFile | null {
  if (!config.cicd) return null;

  const pm = config.packageManager;
  const installCmd = pm === "pnpm" ? "pnpm install --frozen-lockfile" : pm === "yarn" ? "yarn --frozen-lockfile" : "npm ci";
  const runPrefix = pm === "pnpm" ? "pnpm" : pm === "yarn" ? "yarn" : "npm run";
  const lockfile = getLockfileName(pm);

  let setupSteps = "";
  if (pm === "pnpm") {
    setupSteps = `
      - name: Install pnpm
        uses: pnpm/action-setup@v4
        with:
          version: 9
`;
  }

  return {
    path: ".github/workflows/ci.yml",
    content: `name: CI

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  build:
    runs-on: ubuntu-latest

    strategy:
      matrix:
        node-version: [18, 20, 22]

    steps:
      - name: Checkout
        uses: actions/checkout@v4
${setupSteps}
      - name: Setup Node.js \${{ matrix.node-version }}
        uses: actions/setup-node@v4
        with:
          node-version: \${{ matrix.node-version }}
          cache: "${pm}"

      - name: Install dependencies
        run: ${installCmd}
${config.linting ? `\n      - name: Lint\n        run: ${runPrefix} lint\n` : ""}${config.testing ? `\n      - name: Test\n        run: ${runPrefix} test\n` : ""}
      - name: Build
        run: ${runPrefix} build
`,
  };
}

export function generateReadme(config: ProjectConfig): GeneratedFile {
  const pm = config.packageManager;
  const runCmd = pm === "pnpm" ? "pnpm" : pm === "yarn" ? "yarn" : "npm run";
  const installCmd = pm === "pnpm" ? "pnpm install" : pm === "yarn" ? "yarn" : "npm install";

  let startCmd: string;
  switch (config.template) {
    case "next-app":
      startCmd = `${runCmd} dev`;
      break;
    case "express-api":
      startCmd = `${runCmd} dev`;
      break;
    case "cli-tool":
      startCmd = `${runCmd} dev`;
      break;
    case "react-lib":
      startCmd = `${runCmd} dev`;
      break;
  }

  const badges: string[] = [];
  if (config.typescript) badges.push("![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?logo=typescript&logoColor=white)");
  if (config.testing) badges.push("![Vitest](https://img.shields.io/badge/Vitest-6E9F18?logo=vitest&logoColor=white)");
  if (config.linting) badges.push("![ESLint](https://img.shields.io/badge/ESLint-4B32C3?logo=eslint&logoColor=white)");
  if (config.cicd) badges.push("![CI](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=github-actions&logoColor=white)");

  const sections: string[] = [
    `# ${config.projectName}`,
    "",
    badges.join(" "),
    "",
    `> Generated with [quickstack-cli](https://www.npmjs.com/package/quickstack-cli)`,
    "",
    "## Getting Started",
    "",
    "```bash",
    installCmd,
    startCmd,
    "```",
    "",
    "## Scripts",
    "",
    `| Command | Description |`,
    `|---------|-------------|`,
    `| \`${installCmd}\` | Install dependencies |`,
    `| \`${runCmd} dev\` | Start development server |`,
    `| \`${runCmd} build\` | Build for production |`,
  ];

  if (config.linting) {
    sections.push(`| \`${runCmd} lint\` | Run ESLint |`);
    sections.push(`| \`${runCmd} format\` | Format with Prettier |`);
  }
  if (config.testing) {
    sections.push(`| \`${runCmd} test\` | Run tests |`);
  }

  sections.push("", "## License", "", "MIT", "");

  return { path: "README.md", content: sections.join("\n") };
}

export function generateEnvExample(config: ProjectConfig): GeneratedFile {
  let content: string;

  switch (config.template) {
    case "next-app":
      content = `# App
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Database (if needed)
# DATABASE_URL=postgresql://user:pass@localhost:5432/db
`;
      break;
    case "express-api":
      content = `# Server
PORT=3000
NODE_ENV=development

# Database
# DATABASE_URL=postgresql://user:pass@localhost:5432/db

# Auth
# JWT_SECRET=your-secret-here
`;
      break;
    default:
      content = `# Environment variables
NODE_ENV=development
`;
  }

  return { path: ".env.example", content };
}

export function getSharedFiles(config: ProjectConfig): GeneratedFile[] {
  const files: GeneratedFile[] = [];

  files.push(generateGitignore(config));
  files.push(generateEditorconfig());
  files.push(generateReadme(config));
  files.push(generateEnvExample(config));

  const tsconfig = generateTsconfig(config);
  if (tsconfig) files.push(tsconfig);

  const eslint = generateEslintConfig(config);
  if (eslint) files.push(eslint);

  files.push(...generatePrettierConfig(config));

  const vitest = generateVitestConfig(config);
  if (vitest) files.push(vitest);

  const ci = generateGithubActions(config);
  if (ci) files.push(ci);

  return files;
}
