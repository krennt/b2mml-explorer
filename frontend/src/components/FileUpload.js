import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useState, useEffect } from "react";
function FileUpload({ onUpload, onLoadExample, isUploading }) {
    const [examples, setExamples] = useState([]);
    const [selectedExample, setSelectedExample] = useState("");
    const [loadError, setLoadError] = useState(null);
    useEffect(() => {
        fetch("/api/examples")
            .then((res) => res.json())
            .then((data) => {
            setExamples(data);
            if (data.length > 0) {
                setSelectedExample(data[0].filename);
            }
        })
            .catch((err) => setLoadError(err.message));
    }, []);
    const handleChange = (event) => {
        const file = event.target.files?.[0];
        if (file) {
            onUpload(file);
        }
    };
    const handleLoadExample = () => {
        if (selectedExample) {
            onLoadExample(selectedExample);
        }
    };
    return (_jsxs("div", { className: "file-upload", children: [_jsx("label", { children: _jsx("input", { type: "file", accept: ".xml,.b2mml", onChange: handleChange, disabled: isUploading }) }), isUploading && _jsx("span", { className: "node-meta", children: "Parsing XML..." }), _jsxs("div", { className: "example-loader", children: [_jsx("div", { className: "example-loader-label", children: "OR load an example:" }), _jsx("select", { value: selectedExample, onChange: (e) => setSelectedExample(e.target.value), disabled: isUploading || examples.length === 0, children: examples.map((ex) => (_jsx("option", { value: ex.filename, children: ex.displayName }, ex.filename))) }), _jsx("button", { onClick: handleLoadExample, disabled: isUploading || !selectedExample, children: "Load Example" }), loadError && _jsx("span", { className: "node-meta", children: loadError })] })] }));
}
export default FileUpload;
