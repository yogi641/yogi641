export interface TreeNode {
  title: string;
  options?: TreeNode[];
  outcome?: string;
}

export interface PathNode {
  id: string;
  title: string;
  outcome?: string;
  pathHistory: string[];
}

// Get all leaf nodes (end nodes with no options) from a tree
export function getAllLeafNodes(node: TreeNode, parentPath: string[] = []): PathNode[] {
  const currentPath = [...parentPath, node.title];
  
  // If no options, this is a leaf node
  if (!node.options || node.options.length === 0) {
    return [{
      id: currentPath.join(' > '),
      title: node.title,
      outcome: node.outcome,
      pathHistory: currentPath
    }];
  }
  
  // Otherwise, recursively get leaf nodes from all children
  const leafNodes: PathNode[] = [];
  for (const option of node.options) {
    leafNodes.push(...getAllLeafNodes(option, currentPath));
  }
  
  return leafNodes;
}

// Load tree data based on education level
export async function loadTreeData(level: string) {
  switch (level) {
    case "afterTenth":
      return (await import("../json-data/afterTenth.json")).default;

    case "afterIntermediate":
      return (await import("../json-data/afterIntermediate.json")).default;

    case "afterDiploma":
      return (await import("../json-data/afterDiploma.json")).default;

    case "afterDegree":
      return (await import("../json-data/afterDegree.json")).default;

    case "afterBtech":
      return (await import("../json-data/afterBtech.json")).default;

    case "afterMBA":
      return (await import("../json-data/afterMBA.json")).default;

    default:
      return null;
  }
}


// Get category/domain from path history
export function getCategoryFromPath(pathHistory: string[]): string {
  // The second item in path is usually the main category
  return pathHistory.length > 1 ? pathHistory[1] : pathHistory[0];
}

// Create a description from path history
export function createDescriptionFromPath(pathHistory: string[], outcome?: string): string {
  if (outcome) {
    return outcome;
  }
  
  if (pathHistory.length > 1) {
    return `Path: ${pathHistory.slice(1, -1).join(' → ')}`;
  }
  
  return 'Specialized career path based on your interests';
}
