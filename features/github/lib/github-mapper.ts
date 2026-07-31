import { TemplateFile, TemplateFolder } from "@/features/playground/types";

export function buildTemplateDataFromGithubTree(tree: any[], rootName: string): any {
  const root: TemplateFolder = {
    folderName: rootName,
    items: [],
  };

  const folderMap = new Map<string, TemplateFolder>();
  folderMap.set("", root);

  // GitHub tree is flat but contains paths like "folder/subfolder/file.txt"
  // It's usually ordered so parent folders appear before children.
  // But to be safe, we'll ensure we create parent folders dynamically.

  for (const node of tree) {
    if (node.type !== "blob" && node.type !== "tree") continue;

    const parts = node.path.split("/");
    const name = parts.pop()!;
    const parentPath = parts.join("/");

    // Ensure parent folders exist
    let currentPath = "";
    let parentFolder = root;
    for (const part of parts) {
      currentPath = currentPath ? `${currentPath}/${part}` : part;
      if (!folderMap.has(currentPath)) {
        const newFolder: TemplateFolder = { folderName: part, items: [] };
        folderMap.set(currentPath, newFolder);
        parentFolder.items.push(newFolder);
      }
      parentFolder = folderMap.get(currentPath)!;
    }

    if (node.type === "tree") {
      const folderPath = node.path;
      if (!folderMap.has(folderPath)) {
        const newFolder: TemplateFolder = { folderName: name, items: [] };
        folderMap.set(folderPath, newFolder);
        parentFolder.items.push(newFolder);
      }
    } else if (node.type === "blob") {
      // Determine extension
      const extParts = name.split(".");
      const extension = extParts.length > 1 ? extParts.pop()! : "";
      const filename = extParts.join(".");

      const isLarge = node.size > 1000000; // > 1MB

      const file: TemplateFile = {
        filename: filename || name,
        fileExtension: extension,
        content: isLarge ? "// File is too large to load" : "",
        githubSha: node.sha,
        size: node.size,
        isLoaded: isLarge, // If it's too large, don't try to load it lazily
      };
      
      parentFolder.items.push(file);
    }
  }

  // To make it compatible with our existing Playground Data format which expects `{ items: ... }` at the root
  return {
    id: "github-import",
    name: rootName,
    items: root.items
  };
}
