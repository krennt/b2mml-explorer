import { jsx as _jsx } from "react/jsx-runtime";
import TreeNodeItem from "./TreeNodeItem";
function TreeView({ tree, selectedId, onSelect }) {
    return (_jsx("div", { children: _jsx(TreeNodeItem, { node: tree, selectedId: selectedId, onSelect: onSelect, depth: 0 }) }));
}
export default TreeView;
