import express from "express";
import multer from "multer";
import path from "path";
import { fileURLToPath } from "url";
import fs from "fs";
import { xmlToTree } from "./utils/xmlToTree.js";
import { inferEntities } from "./utils/inferEntities.js";

const app = express();
const upload = multer({ storage: multer.memoryStorage() });
const currentDir = path.dirname(fileURLToPath(import.meta.url));

const EXAMPLE_FILES = [
  {
    filename: "baby-formula.xml",
    displayName: "Baby Formula Production",
    description: "Infant formula mixing master recipe"
  },
  {
    filename: "example-master-recipe.xml",
    displayName: "mRNA Master Recipe",
    description: "mRNA drug substance production"
  },
  {
    filename: "test.xml",
    displayName: "Simple Test",
    description: "Basic production schedule example"
  }
];

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok" });
});

app.get("/api/examples", (_req, res) => {
  res.json(EXAMPLE_FILES);
});

app.get("/api/examples/:filename", (req, res) => {
  const { filename } = req.params;

  // Security: Only allow whitelisted files
  const example = EXAMPLE_FILES.find(ex => ex.filename === filename);
  if (!example) {
    res.status(404).json({ error: "Example not found" });
    return;
  }

  try {
    const examplesDir = path.resolve(currentDir, "..", "..", "examples");
    const filePath = path.join(examplesDir, filename);
    const xml = fs.readFileSync(filePath, "utf-8");
    const tree = xmlToTree(xml);
    const inferred = inferEntities(tree);
    res.json({ tree, inferred });
  } catch (error) {
    res.status(500).json({ error: (error as Error).message });
  }
});

app.post("/api/upload", upload.single("file"), (req, res) => {
  if (!req.file) {
    res.status(400).json({ error: "No file uploaded." });
    return;
  }

  try {
    const xml = req.file.buffer.toString("utf-8");
    const tree = xmlToTree(xml);
    const inferred = inferEntities(tree);

    res.json({ tree, inferred });
  } catch (error) {
    res.status(400).json({ error: (error as Error).message });
  }
});

function resolveStaticDir(): string | null {
  const bundled = path.resolve(currentDir, "public");
  if (fs.existsSync(bundled)) {
    return bundled;
  }

  const local = path.resolve(currentDir, "..", "..", "frontend", "dist");
  if (fs.existsSync(local)) {
    return local;
  }

  return null;
}

const staticDir = resolveStaticDir();
if (staticDir) {
  app.use(express.static(staticDir));
  app.get("*", (_req, res) => {
    res.sendFile(path.join(staticDir, "index.html"));
  });
}

const port = process.env.PORT ? Number(process.env.PORT) : 8080;
app.listen(port, () => {
  console.log(`b2mml-explorer server running on port ${port}`);
});
