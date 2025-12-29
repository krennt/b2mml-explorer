import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
function NodeTable({ label, nodes, onSelect }) {
    const attributeKeys = Array.from(nodes.reduce((set, node) => {
        Object.keys(node.attributes ?? {}).forEach((key) => set.add(key));
        return set;
    }, new Set()));
    return (_jsxs("div", { className: "details-section", children: [_jsx("h3", { children: label }), _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Path" }), _jsx("th", { children: "Value" }), attributeKeys.map((key) => (_jsx("th", { children: key }, key)))] }) }), _jsx("tbody", { children: nodes.map((node) => (_jsxs("tr", { style: { cursor: onSelect ? "pointer" : "default" }, onClick: () => onSelect?.(node.id), children: [_jsx("td", { children: node.path }), _jsx("td", { children: node.value ?? "" }), attributeKeys.map((key) => (_jsx("td", { children: String(node.attributes?.[key] ?? "") }, key)))] }, node.id))) })] })] }));
}
export default NodeTable;
