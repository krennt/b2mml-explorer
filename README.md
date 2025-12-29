# b2mml-explorer

B2MML Explorer is a small web app that lets you upload B2MML / BatchML XML files, normalize them into a deterministic JSON tree, and inspect the structure like a file explorer. It also infers a small set of ISA-ish entities (ProductionOrders, Equipment, Materials) and lets you download any selected subtree as JSON for analytics-friendly workflows.

## What the app does
- Upload a B2MML / BatchML XML file (ProductionSchedule, MasterRecipe, ProductionOrder, Equipment, Material definitions)
- Parse XML into a normalized TreeNode structure (attributes stripped of `@` prefixes)
- Explore the XML as a navigable tree (left pane)
- Inspect attributes, values, and repeated child tables (right pane)
- Download the selected subtree as JSON
- Heuristically infer ProductionOrders / Equipment / Materials

## Run locally (no Docker)

Prereqs: Node.js 20

```bash
cd b2mml-explorer
npm --prefix frontend install
npm --prefix backend install
npm --prefix frontend run build
npm --prefix backend run build
node backend/dist/index.js
```

Open http://localhost:8080

For frontend dev + backend API in parallel:

```bash
npm --prefix frontend install
npm --prefix backend install
npm --prefix backend run dev
# In another terminal
npm --prefix frontend run dev
```

## Run with Docker

```bash
docker build -t b2mml-explorer .
docker run -p 8080:8080 b2mml-explorer
```

Or with docker-compose:

```bash
docker compose up --build
```

## Deploy publicly (Render / Fly / Railway)

### Render
1. Create a new Web Service from this repo.
2. Set the build command to: `docker build -t b2mml-explorer .`
3. Set the start command to: `docker run -p 8080:8080 b2mml-explorer`
4. Expose port 8080.

### Fly.io
1. `fly launch` in the repo root.
2. Set internal port to 8080.
3. Deploy with `fly deploy`.

### Railway
1. Create a new project from this repo.
2. Use the Dockerfile build.
3. Set the service port to 8080.

## API
- `GET /api/health` → `{ "status": "ok" }`
- `POST /api/upload` (multipart/form-data, field name `file`) → `{ tree: TreeNode, inferred: {...} }`

## TreeNode shape
```json
{
  "id": "ProductionSchedule[0]",
  "name": "ProductionSchedule",
  "path": "ProductionSchedule[0]",
  "attributes": { "schemaVersion": "1.0" },
  "value": null,
  "children": []
}
```
