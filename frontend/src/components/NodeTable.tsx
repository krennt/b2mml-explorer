import { TreeNode } from "../types";

type NodeTableProps = {
  label: string;
  nodes: TreeNode[];
  onSelect?: (id: string) => void;
};

function NodeTable({ label, nodes, onSelect }: NodeTableProps) {
  const attributeKeys = Array.from(
    nodes.reduce((set, node) => {
      Object.keys(node.attributes ?? {}).forEach((key) => set.add(key));
      return set;
    }, new Set<string>())
  );

  return (
    <div className="details-section">
      <h3>{label}</h3>
      <table className="table">
        <thead>
          <tr>
            <th>Path</th>
            <th>Value</th>
            {attributeKeys.map((key) => (
              <th key={key}>{key}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {nodes.map((node) => (
            <tr
              key={node.id}
              style={{ cursor: onSelect ? "pointer" : "default" }}
              onClick={() => onSelect?.(node.id)}
            >
              <td>{node.path}</td>
              <td>{node.value ?? ""}</td>
              {attributeKeys.map((key) => (
                <td key={key}>{String(node.attributes?.[key] ?? "")}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default NodeTable;
