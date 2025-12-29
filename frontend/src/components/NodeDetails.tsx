import { TreeNode } from "../types";
import NodeTable from "./NodeTable";

type NodeDetailsProps = {
  node: TreeNode;
  onSelect: (id: string) => void;
};

function NodeDetails({ node, onSelect }: NodeDetailsProps) {
  const attributes = node.attributes ?? {};
  const children = node.children ?? [];

  const childGroups = children.reduce<Record<string, TreeNode[]>>((acc, child) => {
    acc[child.name] = acc[child.name] ? [...acc[child.name], child] : [child];
    return acc;
  }, {});

  const repeatedGroups = Object.entries(childGroups).filter(([, group]) => group.length > 1);
  const singleChildren = Object.entries(childGroups)
    .filter(([, group]) => group.length === 1)
    .map(([, group]) => group[0]);

  return (
    <div>
      <div className="details-section">
        <h3>Path</h3>
        <div className="node-meta">{node.path}</div>
      </div>

      <div className="details-section">
        <h3>Attributes</h3>
        {Object.keys(attributes).length > 0 ? (
          <table className="table">
            <tbody>
              {Object.entries(attributes).map(([key, value]) => (
                <tr key={key}>
                  <th>{key}</th>
                  <td>{String(value)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="node-meta">No attributes</div>
        )}
      </div>

      <div className="details-section">
        <h3>Value</h3>
        <div className="node-meta">{node.value ?? "No text value"}</div>
      </div>

      {repeatedGroups.length > 0 && (
        <div className="details-section">
          <h3>Repeated Children</h3>
          {repeatedGroups.map(([name, group]) => (
            <NodeTable key={name} label={name} nodes={group} onSelect={onSelect} />
          ))}
        </div>
      )}

      {singleChildren.length > 0 && (
        <div className="details-section">
          <h3>Single Children</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Path</th>
              </tr>
            </thead>
            <tbody>
              {singleChildren.map((child) => (
                <tr key={child.id} onClick={() => onSelect(child.id)} style={{ cursor: "pointer" }}>
                  <td>{child.name}</td>
                  <td>{child.path}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default NodeDetails;
