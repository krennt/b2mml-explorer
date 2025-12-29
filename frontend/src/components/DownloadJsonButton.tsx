import { TreeNode } from "../types";

type DownloadJsonButtonProps = {
  node: TreeNode;
};

function DownloadJsonButton({ node }: DownloadJsonButtonProps) {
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

  return (
    <button type="button" className="button" onClick={handleDownload}>
      Download Selected Subtree (JSON)
    </button>
  );
}

export default DownloadJsonButton;
