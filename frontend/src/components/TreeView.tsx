import { TreeNode } from "../types";
import TreeNodeItem from "./TreeNodeItem";

type TreeViewProps = {
  tree: TreeNode;
  selectedId: string | null;
  onSelect: (id: string) => void;
};

function TreeView({ tree, selectedId, onSelect }: TreeViewProps) {
  return (
    <div>
      <TreeNodeItem node={tree} selectedId={selectedId} onSelect={onSelect} depth={0} />
    </div>
  );
}

export default TreeView;
