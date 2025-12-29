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
