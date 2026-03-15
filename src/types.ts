export type TemplateType = "next-app" | "express-api" | "cli-tool" | "react-lib";
export type PackageManager = "npm" | "pnpm" | "yarn";

export interface ProjectConfig {
  projectName: string;
  template: TemplateType;
  typescript: boolean;
  linting: boolean;
  testing: boolean;
  cicd: boolean;
  packageManager: PackageManager;
}

export interface GeneratedFile {
  path: string;
  content: string;
}

export interface TemplateDefinition {
  name: string;
  description: string;
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
  files: GeneratedFile[];
}
