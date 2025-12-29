import { InferredEntities, TreeNode } from "./treeTypes.js";

const MATCHERS = {
  productionOrders: /^ProductionOrder/i,
  equipment: /^Equipment/i,
  materials: /^Material/i
};

function walk(node: TreeNode, inferred: InferredEntities): void {
  if (MATCHERS.productionOrders.test(node.name)) {
    inferred.productionOrders.push(node);
  }
  if (MATCHERS.equipment.test(node.name)) {
    inferred.equipment.push(node);
  }
  if (MATCHERS.materials.test(node.name)) {
    inferred.materials.push(node);
  }

  node.children?.forEach((child) => walk(child, inferred));
}

export function inferEntities(root: TreeNode): InferredEntities {
  const inferred: InferredEntities = {
    productionOrders: [],
    equipment: [],
    materials: []
  };

  walk(root, inferred);
  return inferred;
}
