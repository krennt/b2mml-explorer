import { XMLParser } from "fast-xml-parser";
import { TreeNode } from "./treeTypes.js";

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  parseAttributeValue: true,
  parseTagValue: true,
  allowBooleanAttributes: true
});

const ATTRIBUTE_PREFIX = "@_";
const TEXT_NODE = "#text";

function buildNode(name: string, nodeValue: unknown, path: string): TreeNode {
  const treeNode: TreeNode = {
    id: path,
    name,
    path
  };

  if (nodeValue === null || typeof nodeValue !== "object") {
    treeNode.value = nodeValue as string | number | boolean | null;
    return treeNode;
  }

  if (Array.isArray(nodeValue)) {
    treeNode.children = nodeValue.map((child, index) =>
      buildNode(name, child, `${path}[${index}]`)
    );
    return treeNode;
  }

  const obj = nodeValue as Record<string, unknown>;
  const attributes: Record<string, unknown> = {};
  const children: TreeNode[] = [];

  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith(ATTRIBUTE_PREFIX)) {
      attributes[key.slice(ATTRIBUTE_PREFIX.length)] = value;
    }
  }

  const textValue = obj[TEXT_NODE];
  if (textValue !== undefined && textValue !== null && textValue !== "") {
    treeNode.value = textValue as string | number | boolean | null;
  }

  for (const [key, value] of Object.entries(obj)) {
    if (key.startsWith(ATTRIBUTE_PREFIX) || key === TEXT_NODE) {
      continue;
    }

    if (Array.isArray(value)) {
      value.forEach((child, index) => {
        children.push(buildNode(key, child, `${path}.${key}[${index}]`));
      });
    } else {
      children.push(buildNode(key, value, `${path}.${key}[0]`));
    }
  }

  if (Object.keys(attributes).length > 0) {
    treeNode.attributes = attributes;
  }

  if (children.length > 0) {
    treeNode.children = children;
  }

  return treeNode;
}

export function xmlToTree(xml: string): TreeNode {
  const parsed = parser.parse(xml) as Record<string, unknown>;
  const rootKey = Object.keys(parsed).find((key) => !key.startsWith("?"));

  if (!rootKey) {
    throw new Error("Unable to find root element in XML.");
  }

  return buildNode(rootKey, parsed[rootKey], `${rootKey}[0]`);
}
