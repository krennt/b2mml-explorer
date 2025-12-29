# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

B2MML Explorer is a monorepo web application for uploading, parsing, and exploring B2MML/BatchML XML files (manufacturing standards). It normalizes XML into a deterministic JSON tree structure and provides entity inference for ProductionOrders, Equipment, and Materials.

**Tech Stack**:
- Frontend: React 18 + TypeScript + Vite
- Backend: Express + TypeScript (ES modules)
- XML Parsing: fast-xml-parser

## Project Structure

```
b2mml-explorer/
├── frontend/          # React + Vite SPA
│   ├── src/
│   │   ├── App.tsx           # Main app logic: upload, tree navigation, node selection
│   │   ├── types.ts          # Shared TypeScript types (TreeNode, InferredEntities)
│   │   └── components/
│   │       ├── FileUpload.tsx       # Upload UI + example file selection
│   │       ├── TreeView.tsx         # Renders tree structure
│   │       ├── TreeNodeItem.tsx     # Individual collapsible tree node
│   │       ├── NodeDetails.tsx      # Right panel: attributes, value, children table
│   │       ├── NodeTable.tsx        # Tabular view for repeated children
│   │       └── DownloadJsonButton.tsx
│   └── dist/          # Built static assets (served by backend in production)
│
├── backend/           # Express API server
│   ├── src/
│   │   ├── index.ts           # Express server, routes, static file serving
│   │   └── utils/
│   │       ├── xmlToTree.ts         # XML → TreeNode parser (strips @ prefixes)
│   │       ├── inferEntities.ts     # Regex-based entity extraction
│   │       └── treeTypes.ts         # Backend type definitions
│   └── dist/          # Compiled JavaScript (ES modules)
│
└── examples/          # Sample B2MML XML files (baby-formula.xml, etc.)
```

## Development Commands

### Local Testing (Docker - ALWAYS USE THIS)

**IMPORTANT**: Always use Docker for local testing to ensure consistent environment.

```bash
# Build and run with docker-compose (recommended)
docker compose up --build

# Or build and run with Docker directly
docker build -t b2mml-explorer .
docker run -p 8080:8080 b2mml-explorer
```

Access application at http://localhost:8080.

### Development Mode (separate frontend/backend servers)

Only use this for active frontend development with hot reload. For testing, always use Docker.

```bash
# Terminal 1: Start backend dev server (port 8080)
npm --prefix backend install
npm --prefix backend run dev

# Terminal 2: Start frontend dev server (port 5173, proxies API to backend)
npm --prefix frontend install
npm --prefix frontend run dev
```

Access frontend dev server at http://localhost:5173 (hot reload enabled).

## Architecture Notes

### Backend (backend/src/)

- **ES Modules**: Uses `"type": "module"` in package.json. All imports require `.js` extensions even for `.ts` files.
- **Static File Serving**: In production, serves frontend build from `backend/dist/public/` (copied during Docker build) or `frontend/dist/` (local development).
- **API Endpoints**:
  - `GET /api/health` - Health check
  - `GET /api/examples` - List example XML files
  - `GET /api/examples/:filename` - Load and parse a specific example file
  - `POST /api/upload` - Upload and parse XML file (multipart/form-data)

- **XML Parsing** (xmlToTree.ts):
  - Uses fast-xml-parser with `attributeNamePrefix: "@_"` and `textNodeName: "#text"`
  - Strips `@_` prefixes from attributes when building TreeNode
  - Generates unique paths like `ProductionSchedule[0].ProductionOrder[0].Equipment[1]`
  - Handles arrays, objects, attributes, and text nodes

- **Entity Inference** (inferEntities.ts):
  - Recursively walks TreeNode tree
  - Uses regex matchers (`/^ProductionOrder/i`, `/^Equipment/i`, `/^Material/i`) to extract entities
  - Returns InferredEntities with counts displayed in UI

### Frontend (frontend/src/)

- **Vite Configuration**: Development server runs on port 5173, proxies `/api/*` to backend (port 8080).
- **App.tsx**:
  - Manages global state: tree, selectedId, inferred entities, upload status
  - `findNode()` recursively searches tree by ID for node selection
  - Handles file upload and example file loading
- **Component Architecture**:
  - TreeView renders TreeNodeItem components recursively
  - TreeNodeItem supports collapse/expand state for navigation
  - NodeDetails shows attributes, value, and children as tabular data
  - NodeTable renders repeated child nodes in table format

### Shared Types

Frontend and backend maintain separate but identical type definitions for TreeNode and InferredEntities in:
- `frontend/src/types.ts`
- `backend/src/utils/treeTypes.ts`

## Key Data Model

**TreeNode**:
```typescript
{
  id: string;           // Unique path like "ProductionSchedule[0].Equipment[1]"
  name: string;         // Tag name
  path: string;         // Same as id
  attributes?: Record<string, unknown>;  // XML attributes (without @ prefix)
  value?: string | number | boolean | null;  // Text content
  children?: TreeNode[];  // Child elements
}
```

## TypeScript Configuration

Both frontend and backend use strict TypeScript with ES module output. Backend compiles to `backend/dist/`, frontend to `frontend/dist/`.

