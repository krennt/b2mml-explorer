import { useState } from "react";
import { TreeNode } from "../types";

type TreeNodeItemProps = {
  node: TreeNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
  depth: number;
};

function TreeNodeItem({ node, selectedId, onSelect, depth }: TreeNodeItemProps) {
  const [expanded, setExpanded] = useState(depth < 1);
  const hasChildren = (node.children?.length ?? 0) > 0;
  const isSelected = node.id === selectedId;

  // Check for ID in attributes first, then check for ID child element
  const displayId = (node.attributes?.ID ?? node.attributes?.id) as string | undefined ||
    node.children?.find((child) => child.name === "ID" || child.name === "id")?.value as string | undefined;

  return (
    <div>
      <div
        className={`tree-node ${isSelected ? "selected" : ""}`}
        onClick={() => onSelect(node.id)}
        role="button"
        tabIndex={0}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            onSelect(node.id);
          }
        }}
      >
        {hasChildren && (
          <button
            type="button"
            className="button secondary"
            style={{ padding: "2px 6px", fontSize: "12px" }}
            onClick={(event) => {
              event.stopPropagation();
              setExpanded((prev) => !prev);
            }}
          >
            {expanded ? "-" : "+"}
          </button>
        )}
        <strong>{node.name}</strong>
        {displayId && <span className="node-meta">{displayId}</span>}
      </div>
      {hasChildren && expanded && (
        <div className="tree-children">
          {node.children!.map((child) => (
            <TreeNodeItem
              key={child.id}
              node={child}
              selectedId={selectedId}
              onSelect={onSelect}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default TreeNodeItem;
