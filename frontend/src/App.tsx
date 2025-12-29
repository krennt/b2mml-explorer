import { useMemo, useState } from "react";
import FileUpload from "./components/FileUpload";
import TreeView from "./components/TreeView";
import NodeDetails from "./components/NodeDetails";
import DownloadJsonButton from "./components/DownloadJsonButton";
import { InferredEntities, TreeNode, UploadResponse } from "./types";

const emptyInferred: InferredEntities = {
  productionOrders: [],
  equipment: [],
  materials: []
};

function findNode(root: TreeNode | null, id: string | null): TreeNode | null {
  if (!root || !id) {
    return null;
  }
  if (root.id === id) {
    return root;
  }
  for (const child of root.children ?? []) {
    const found = findNode(child, id);
    if (found) {
      return found;
    }
  }
  return null;
}

function App() {
  const [tree, setTree] = useState<TreeNode | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [inferred, setInferred] = useState<InferredEntities>(emptyInferred);
  const [error, setError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const selectedNode = useMemo(
    () => findNode(tree, selectedId) ?? tree,
    [tree, selectedId]
  );

  const handleUpload = async (file: File) => {
    setError(null);
    setIsUploading(true);

    try {
      const form = new FormData();
      form.append("file", file);
      const response = await fetch("/api/upload", {
        method: "POST",
        body: form
      });

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Upload failed.");
      }

      const data = (await response.json()) as UploadResponse;
      setTree(data.tree);
      setSelectedId(data.tree.id);
      setInferred(data.inferred);
    } catch (uploadError) {
      setError((uploadError as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadExample = async (filename: string) => {
    setError(null);
    setIsUploading(true);

    try {
      const response = await fetch(`/api/examples/${filename}`);

      if (!response.ok) {
        const payload = (await response.json()) as { error?: string };
        throw new Error(payload.error ?? "Failed to load example");
      }

      const data = (await response.json()) as UploadResponse;
      setTree(data.tree);
      setSelectedId(data.tree.id);
      setInferred(data.inferred);
    } catch (loadError) {
      setError((loadError as Error).message);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <h1>B2MML Explorer</h1>
        <p>Upload a B2MML / BatchML XML file and explore its normalized tree.</p>
      </header>

      <div className="content">
        <section className="panel">
          <h2>XML Tree</h2>
          <FileUpload onUpload={handleUpload} onLoadExample={handleLoadExample} isUploading={isUploading} />
          {error && <p className="node-meta">{error}</p>}
          {tree ? (
            <TreeView tree={tree} selectedId={selectedId} onSelect={setSelectedId} />
          ) : (
            <p className="node-meta">Upload a file to begin.</p>
          )}
          {tree && (
            <div className="details-section">
              <h2>Inferred Entities</h2>
              <div className="badge-grid">
                <div className="badge">ProductionOrders: {inferred.productionOrders.length}</div>
                <div className="badge">Equipment: {inferred.equipment.length}</div>
                <div className="badge">Materials: {inferred.materials.length}</div>
              </div>
            </div>
          )}
        </section>

        <section className="panel">
          <h2>Node Details</h2>
          {selectedNode ? (
            <>
              <DownloadJsonButton node={selectedNode} />
              <NodeDetails node={selectedNode} onSelect={setSelectedId} />
            </>
          ) : (
            <p className="node-meta">Select a node to inspect its details.</p>
          )}
        </section>
      </div>
    </div>
  );
}

export default App;
