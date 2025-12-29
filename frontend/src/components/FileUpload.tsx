import { useState, useEffect } from "react";
import type React from "react";
import type { ExampleFile } from "../types";

type FileUploadProps = {
  onUpload: (file: File) => void;
  onLoadExample: (filename: string) => void;
  isUploading: boolean;
};

function FileUpload({ onUpload, onLoadExample, isUploading }: FileUploadProps): React.ReactNode {
  const [examples, setExamples] = useState<ExampleFile[]>([]);
  const [selectedExample, setSelectedExample] = useState<string>("");
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/examples")
      .then((res: Response) => res.json())
      .then((data: ExampleFile[]) => {
        setExamples(data);
        if (data.length > 0) {
          setSelectedExample(data[0].filename);
        }
      })
      .catch((err: Error) => setLoadError(err.message));
  }, []);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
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

  return (
    <div className="file-upload">
      <label>
        <input
          type="file"
          accept=".xml,.b2mml"
          onChange={handleChange}
          disabled={isUploading}
        />
      </label>
      {isUploading && <span className="node-meta">Parsing XML...</span>}

      <div className="example-loader">
        <div className="example-loader-label">OR load an example:</div>
        <select
          value={selectedExample}
          onChange={(e: React.ChangeEvent<HTMLSelectElement>) => setSelectedExample(e.target.value)}
          disabled={isUploading || examples.length === 0}
        >
          {examples.map((ex: ExampleFile) => (
            <option key={ex.filename} value={ex.filename}>
              {ex.displayName}
            </option>
          ))}
        </select>
        <button
          onClick={handleLoadExample}
          disabled={isUploading || !selectedExample}
        >
          Load Example
        </button>
        {loadError && <span className="node-meta">{loadError}</span>}
      </div>
    </div>
  );
}

export default FileUpload;
