import { jsx as _jsx } from "react/jsx-runtime";
function DownloadJsonButton({ node }) {
    const handleDownload = () => {
        const blob = new Blob([JSON.stringify(node, null, 2)], {
            type: "application/json"
        });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = `${node.name || "node"}.json`;
        link.click();
        URL.revokeObjectURL(url);
    };
    return (_jsx("button", { type: "button", className: "button", onClick: handleDownload, children: "Download Selected Subtree (JSON)" }));
}
export default DownloadJsonButton;
