# quickstack-cli

[![npm version](https://img.shields.io/npm/v/quickstack-cli.svg)](https://www.npmjs.com/package/quickstack-cli)
[![license](https://img.shields.io/npm/l/quickstack-cli.svg)](https://github.com/quickstack/quickstack-cli/blob/main/LICENSE)
[![downloads](https://img.shields.io/npm/dm/quickstack-cli.svg)](https://www.npmjs.com/package/quickstack-cli)

Scaffold new projects with best practices in seconds. TypeScript, ESLint, Prettier, Vitest, GitHub Actions CI/CD — all configured and ready to go.

## Quick Start

```bash
npx quickstack-cli
```

Or install globally:

```bash
npm install -g quickstack-cli
quickstack-cli
# or use the short alias
qs
```

## Templates

| Template | Description |
|----------|-------------|
| `next-app` | Next.js 15 App Router with TypeScript, Tailwind CSS |
| `express-api` | Express.js REST API with TypeScript, structured routing |
| `cli-tool` | Node.js CLI tool with Commander, TypeScript, tsup |
| `react-lib` | React component library with TypeScript, Vite, Storybook-ready |

## What You Get

Every generated project includes (based on your selections):

- **TypeScript** — Strict mode, modern config
- **ESLint** — Flat config (v9), sensible defaults
- **Prettier** — Consistent formatting
- **Vitest** — Fast unit testing
- **GitHub Actions** — CI workflow for lint, test, build
- **EditorConfig** — Consistent editor settings
- **Git** — Initialized repo with proper `.gitignore`

## Usage

### Interactive Mode

```bash
npx quickstack-cli
```

You'll be prompted for:

1. **Project name** — Directory name and package name
2. **Template** — next-app, express-api, cli-tool, or react-lib
3. **TypeScript** — Include TypeScript (default: yes)
4. **Linting** — Include ESLint + Prettier (default: yes)
5. **Testing** — Include Vitest (default: yes)
6. **CI/CD** — Include GitHub Actions (default: yes)
7. **Package manager** — npm, pnpm, or yarn

### Non-Interactive

```bash
npx quickstack-cli my-app --template next-app --typescript --pm pnpm
```

## Examples

```bash
# Next.js app with all defaults
npx quickstack-cli my-next-app --template next-app

# Express API with pnpm
npx quickstack-cli my-api --template express-api --pm pnpm

# CLI tool without testing
npx quickstack-cli my-cli --template cli-tool --no-testing

# React library with yarn
npx quickstack-cli my-lib --template react-lib --pm yarn
```

## Requirements

- Node.js >= 18.0.0
- npm, pnpm, or yarn

## License

MIT
