import { jsx as _jsx, jsxs as _jsxs, Fragment as _Fragment } from "react/jsx-runtime";
import { useMemo, useState } from "react";
import FileUpload from "./components/FileUpload";
import TreeView from "./components/TreeView";
import NodeDetails from "./components/NodeDetails";
import DownloadJsonButton from "./components/DownloadJsonButton";
const emptyInferred = {
    productionOrders: [],
    equipment: [],
    materials: []
};
function findNode(root, id) {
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
    const [tree, setTree] = useState(null);
    const [selectedId, setSelectedId] = useState(null);
    const [inferred, setInferred] = useState(emptyInferred);
    const [error, setError] = useState(null);
    const [isUploading, setIsUploading] = useState(false);
    const selectedNode = useMemo(() => findNode(tree, selectedId) ?? tree, [tree, selectedId]);
    const handleUpload = async (file) => {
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
                const payload = (await response.json());
                throw new Error(payload.error ?? "Upload failed.");
            }
            const data = (await response.json());
            setTree(data.tree);
            setSelectedId(data.tree.id);
            setInferred(data.inferred);
        }
        catch (uploadError) {
            setError(uploadError.message);
        }
        finally {
            setIsUploading(false);
        }
    };
    const handleLoadExample = async (filename) => {
        setError(null);
        setIsUploading(true);
        try {
            const response = await fetch(`/api/examples/${filename}`);
            if (!response.ok) {
                const payload = (await response.json());
                throw new Error(payload.error ?? "Failed to load example");
            }
            const data = (await response.json());
            setTree(data.tree);
            setSelectedId(data.tree.id);
            setInferred(data.inferred);
        }
        catch (loadError) {
            setError(loadError.message);
        }
        finally {
            setIsUploading(false);
        }
    };
    return (_jsxs("div", { className: "app", children: [_jsxs("header", { className: "header", children: [_jsx("h1", { children: "B2MML Explorer" }), _jsx("p", { children: "Upload a B2MML / BatchML XML file and explore its normalized tree." })] }), _jsxs("div", { className: "content", children: [_jsxs("section", { className: "panel", children: [_jsx("h2", { children: "XML Tree" }), _jsx(FileUpload, { onUpload: handleUpload, onLoadExample: handleLoadExample, isUploading: isUploading }), error && _jsx("p", { className: "node-meta", children: error }), tree ? (_jsx(TreeView, { tree: tree, selectedId: selectedId, onSelect: setSelectedId })) : (_jsx("p", { className: "node-meta", children: "Upload a file to begin." })), tree && (_jsxs("div", { className: "details-section", children: [_jsx("h2", { children: "Inferred Entities" }), _jsxs("div", { className: "badge-grid", children: [_jsxs("div", { className: "badge", children: ["ProductionOrders: ", inferred.productionOrders.length] }), _jsxs("div", { className: "badge", children: ["Equipment: ", inferred.equipment.length] }), _jsxs("div", { className: "badge", children: ["Materials: ", inferred.materials.length] })] })] }))] }), _jsxs("section", { className: "panel", children: [_jsx("h2", { children: "Node Details" }), selectedNode ? (_jsxs(_Fragment, { children: [_jsx(DownloadJsonButton, { node: selectedNode }), _jsx(NodeDetails, { node: selectedNode, onSelect: setSelectedId })] })) : (_jsx("p", { className: "node-meta", children: "Select a node to inspect its details." }))] })] })] }));
}
export default App;
