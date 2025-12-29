import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState } from "react";
function TreeNodeItem({ node, selectedId, onSelect, depth }) {
    const [expanded, setExpanded] = useState(depth < 1);
    const hasChildren = (node.children?.length ?? 0) > 0;
    const isSelected = node.id === selectedId;
    return (_jsxs("div", { children: [_jsxs("div", { className: `tree-node ${isSelected ? "selected" : ""}`, onClick: () => onSelect(node.id), role: "button", tabIndex: 0, onKeyDown: (event) => {
                    if (event.key === "Enter") {
                        onSelect(node.id);
                    }
                }, children: [hasChildren && (_jsx("button", { type: "button", className: "button secondary", style: { padding: "2px 6px", fontSize: "12px" }, onClick: (event) => {
                            event.stopPropagation();
                            setExpanded((prev) => !prev);
                        }, children: expanded ? "-" : "+" })), _jsx("strong", { children: node.name }), _jsx("span", { className: "node-meta", children: node.id })] }), hasChildren && expanded && (_jsx("div", { className: "tree-children", children: node.children.map((child) => (_jsx(TreeNodeItem, { node: child, selectedId: selectedId, onSelect: onSelect, depth: depth + 1 }, child.id))) }))] }));
}
export default TreeNodeItem;
