import type { GeneratedFile, ProjectConfig } from "../types.js";

export function getExpressApiFiles(config: ProjectConfig): {
  files: GeneratedFile[];
  dependencies: Record<string, string>;
  devDependencies: Record<string, string>;
  scripts: Record<string, string>;
} {
  const ext = config.typescript ? "ts" : "js";
  const files: GeneratedFile[] = [];

  // Main app
  files.push({
    path: `src/app.${ext}`,
    content: `import express${config.typescript ? ', { type Request, type Response }' : ""} from "express";
import cors from "cors";
import { healthRouter } from "./routes/health.${config.typescript ? "js" : ext}";
import { apiRouter } from "./routes/api.${config.typescript ? "js" : ext}";

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/health", healthRouter);
app.use("/api", apiRouter);

// 404 handler
app.use((_req${config.typescript ? ": Request" : ""}, res${config.typescript ? ": Response" : ""}) => {
  res.status(404).json({ error: "Not Found" });
});

export { app };
`,
  });

  // Server entry
  files.push({
    path: `src/server.${ext}`,
    content: `import { app } from "./app.${config.typescript ? "js" : ext}";

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(\`Server running on http://localhost:\${PORT}\`);
  console.log(\`Health check: http://localhost:\${PORT}/health\`);
});
`,
  });

  // Health route
  files.push({
    path: `src/routes/health.${ext}`,
    content: `import { Router${config.typescript ? ", type Request, type Response" : ""} } from "express";

const healthRouter = Router();

healthRouter.get("/", (_req${config.typescript ? ": Request" : ""}, res${config.typescript ? ": Response" : ""}) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

export { healthRouter };
`,
  });

  // API route
  files.push({
    path: `src/routes/api.${ext}`,
    content: `import { Router${config.typescript ? ", type Request, type Response" : ""} } from "express";

const apiRouter = Router();
${config.typescript ? "\ninterface Item {\n  id: number;\n  name: string;\n  createdAt: string;\n}\n" : ""}
const items${config.typescript ? ": Item[]" : ""} = [
  { id: 1, name: "Item 1", createdAt: new Date().toISOString() },
  { id: 2, name: "Item 2", createdAt: new Date().toISOString() },
];

apiRouter.get("/items", (_req${config.typescript ? ": Request" : ""}, res${config.typescript ? ": Response" : ""}) => {
  res.json({ data: items, count: items.length });
});

apiRouter.get("/items/:id", (req${config.typescript ? ": Request" : ""}, res${config.typescript ? ": Response" : ""}) => {
  const item = items.find((i) => i.id === Number(req.params.id));
  if (!item) {
    res.status(404).json({ error: "Item not found" });
    return;
  }
  res.json({ data: item });
});

apiRouter.post("/items", (req${config.typescript ? ": Request" : ""}, res${config.typescript ? ": Response" : ""}) => {
  const { name } = req.body;
  if (!name) {
    res.status(400).json({ error: "Name is required" });
    return;
  }
  const newItem${config.typescript ? ": Item" : ""} = {
    id: items.length + 1,
    name,
    createdAt: new Date().toISOString(),
  };
  items.push(newItem);
  res.status(201).json({ data: newItem });
});

export { apiRouter };
`,
  });

  // Tsup config for build
  if (config.typescript) {
    files.push({
      path: "tsup.config.ts",
      content: `import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/server.ts"],
  format: ["esm"],
  dts: true,
  clean: true,
  sourcemap: true,
  target: "node18",
});
`,
    });
  }

  // Sample test
  if (config.testing) {
    files.push({
      path: `tests/health.test.${ext}`,
      content: `import { describe, it, expect } from "vitest";
import { app } from "../src/app.${config.typescript ? "js" : ext}";

describe("Health endpoint", () => {
  it("should return status ok", async () => {
    // Simple unit test - for integration tests, use supertest
    expect(app).toBeDefined();
  });
});
`,
    });
  }

  const dependencies: Record<string, string> = {
    express: "^5.0.1",
    cors: "^2.8.5",
  };

  const devDependencies: Record<string, string> = {};

  if (config.typescript) {
    devDependencies["typescript"] = "^5.8.2";
    devDependencies["@types/express"] = "^5.0.0";
    devDependencies["@types/cors"] = "^2.8.17";
    devDependencies["tsup"] = "^8.4.0";
    devDependencies["tsx"] = "^4.19.3";
  }

  if (config.linting) {
    devDependencies["@eslint/js"] = "^9.22.0";
    devDependencies["eslint"] = "^9.22.0";
    devDependencies["prettier"] = "^3.5.3";
  }

  if (config.testing) {
    devDependencies["vitest"] = "^3.0.9";
  }

  const scripts: Record<string, string> = {};

  if (config.typescript) {
    scripts.dev = "tsx watch src/server.ts";
    scripts.build = "tsup";
    scripts.start = "node dist/server.js";
  } else {
    scripts.dev = "node --watch src/server.js";
    scripts.build = "echo 'No build step for JS'";
    scripts.start = "node src/server.js";
  }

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
