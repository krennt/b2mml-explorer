export type TreeNode = {
  id: string;
  name: string;
  path: string;
  attributes?: Record<string, unknown>;
  value?: string | number | boolean | null;
  children?: TreeNode[];
};

export type InferredEntities = {
  productionOrders: TreeNode[];
  equipment: TreeNode[];
  materials: TreeNode[];
};

export type UploadResponse = {
  tree: TreeNode;
  inferred: InferredEntities;
};

export type ExampleFile = {
  filename: string;
  displayName: string;
  description: string;
};
