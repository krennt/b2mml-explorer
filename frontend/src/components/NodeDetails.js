import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import NodeTable from "./NodeTable";
function NodeDetails({ node, onSelect }) {
    const attributes = node.attributes ?? {};
    const children = node.children ?? [];
    const childGroups = children.reduce((acc, child) => {
        acc[child.name] = acc[child.name] ? [...acc[child.name], child] : [child];
        return acc;
    }, {});
    const repeatedGroups = Object.entries(childGroups).filter(([, group]) => group.length > 1);
    const singleChildren = Object.entries(childGroups)
        .filter(([, group]) => group.length === 1)
        .map(([, group]) => group[0]);
    return (_jsxs("div", { children: [_jsxs("div", { className: "details-section", children: [_jsx("h3", { children: "Path" }), _jsx("div", { className: "node-meta", children: node.path })] }), _jsxs("div", { className: "details-section", children: [_jsx("h3", { children: "Attributes" }), Object.keys(attributes).length > 0 ? (_jsx("table", { className: "table", children: _jsx("tbody", { children: Object.entries(attributes).map(([key, value]) => (_jsxs("tr", { children: [_jsx("th", { children: key }), _jsx("td", { children: String(value) })] }, key))) }) })) : (_jsx("div", { className: "node-meta", children: "No attributes" }))] }), _jsxs("div", { className: "details-section", children: [_jsx("h3", { children: "Value" }), _jsx("div", { className: "node-meta", children: node.value ?? "No text value" })] }), repeatedGroups.length > 0 && (_jsxs("div", { className: "details-section", children: [_jsx("h3", { children: "Repeated Children" }), repeatedGroups.map(([name, group]) => (_jsx(NodeTable, { label: name, nodes: group, onSelect: onSelect }, name)))] })), singleChildren.length > 0 && (_jsxs("div", { className: "details-section", children: [_jsx("h3", { children: "Single Children" }), _jsxs("table", { className: "table", children: [_jsx("thead", { children: _jsxs("tr", { children: [_jsx("th", { children: "Name" }), _jsx("th", { children: "Path" })] }) }), _jsx("tbody", { children: singleChildren.map((child) => (_jsxs("tr", { onClick: () => onSelect(child.id), style: { cursor: "pointer" }, children: [_jsx("td", { children: child.name }), _jsx("td", { children: child.path })] }, child.id))) })] })] }))] }));
}
export default NodeDetails;
