import type { GeneratedFile, ProjectConfig } from "../types.js";

export function getReactLibFiles(config: ProjectConfig): {
  files: GeneratedFile[];
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
} {
  const ext = config.typescript ? "tsx" : "jsx";
  const extPlain = config.typescript ? "ts" : "js";
  const files: GeneratedFile[] = [];

  // Main component
  files.push({
    path: `src/components/Button.${ext}`,
    content: `${config.typescript ? 'import React from "react";\n\nexport interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {\n  variant?: "primary" | "secondary" | "outline";\n  size?: "sm" | "md" | "lg";\n  children: React.ReactNode;\n}\n' : ""}
export function Button(${config.typescript ? "{ variant = \"primary\", size = \"md\", children, className = \"\", ...props }: ButtonProps" : "{ variant = \"primary\", size = \"md\", children, className = \"\", ...props }"}) {
  const baseStyles = "inline-flex items-center justify-center rounded-md font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2";

  const variants${config.typescript ? ": Record<string, string>" : ""} = {
    primary: "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500",
    secondary: "bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500",
    outline: "border-2 border-blue-600 text-blue-600 hover:bg-blue-50 focus:ring-blue-500",
  };

  const sizes${config.typescript ? ": Record<string, string>" : ""} = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  const classes = \`\${baseStyles} \${variants[variant]} \${sizes[size]} \${className}\`.trim();

  return (
    <button className={classes} {...props}>
      {children}
    </button>
  );
}
`,
  });

  // Index export
  files.push({
    path: `src/index.${extPlain}`,
    content: `export { Button${config.typescript ? ", type ButtonProps" : ""} } from "./components/Button.${config.typescript ? "js" : ext}";
`,
  });

  // Vite config for library mode
  files.push({
    path: `vite.config.${extPlain}`,
    content: `import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

export default defineConfig({
  plugins: [react()],
  build: {
    lib: {
      entry: resolve(__dirname, "src/index.${extPlain}"),
      name: "${config.projectName.replace(/-/g, "")}",
      formats: ["es", "cjs"],
      fileName: (format) => \`index.\${format === "es" ? "mjs" : "cjs"}\`,
    },
    rollupOptions: {
      external: ["react", "react-dom", "react/jsx-runtime"],
      output: {
        globals: {
          react: "React",
          "react-dom": "ReactDOM",
        },
      },
    },
  },
});
`,
  });

  // Dev app for testing components
  files.push({
    path: `src/dev/App.${ext}`,
    content: `import { Button } from "../components/Button.${config.typescript ? "js" : ext}";

export function App() {
  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>${config.projectName} - Component Preview</h1>
      <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", flexWrap: "wrap" }}>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
      </div>
      <div style={{ display: "flex", gap: "1rem", marginTop: "1rem", flexWrap: "wrap" }}>
        <Button size="sm">Small</Button>
        <Button size="md">Medium</Button>
        <Button size="lg">Large</Button>
      </div>
    </div>
  );
}
`,
  });

  files.push({
    path: `src/dev/main.${ext}`,
    content: `import React from "react";
import ReactDOM from "react-dom/client";
import { App } from "./App.${config.typescript ? "js" : ext}";

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
`,
  });

  files.push({
    path: "index.html",
    content: `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${config.projectName} - Dev</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/dev/main.${ext}"></script>
  </body>
</html>
`,
  });

  // Sample test
  if (config.testing) {
    files.push({
      path: `tests/Button.test.${ext}`,
      content: `import { describe, it, expect } from "vitest";
import { Button } from "../src/components/Button.${config.typescript ? "js" : ext}";

describe("Button", () => {
  it("should be a function", () => {
    expect(typeof Button).toBe("function");
  });
});
`,
    });
  }

  const dependencies: Record<string, string> = {};

  const peerDependencies: Record<string, string> = {
    react: "^18.0.0 || ^19.0.0",
    "react-dom": "^18.0.0 || ^19.0.0",
  };

  const devDependencies: Record<string, string> = {
    react: "^19.0.0",
    "react-dom": "^19.0.0",
    vite: "^6.2.0",
    "@vitejs/plugin-react": "^4.3.4",
  };

  if (config.typescript) {
    devDependencies["typescript"] = "^5.8.2";
    devDependencies["@types/react"] = "^19.0.10";
    devDependencies["@types/react-dom"] = "^19.0.4";
  }

  if (config.linting) {
    devDependencies["@eslint/js"] = "^9.22.0";
    devDependencies["eslint"] = "^9.22.0";
    devDependencies["eslint-plugin-react-hooks"] = "^5.2.0";
    devDependencies["prettier"] = "^3.5.3";
  }

  if (config.testing) {
    devDependencies["vitest"] = "^3.0.9";
  }

  const scripts: Record<string, string> = {
    dev: "vite",
    build: "vite build",
    preview: "vite preview",
  };

  if (config.linting) {
    scripts.lint = "eslint src/";
    scripts.format = "prettier --write .";
  }

  if (config.testing) {
    scripts.test = "vitest run";
    scripts["test:watch"] = "vitest";
  }

  return { files, dependencies, devDependencies, scripts };
}
