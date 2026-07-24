import { TemplateFile, TemplateFolder } from "../types";

export function findFilePath(
    file: TemplateFile,
    folder: TemplateFolder,
    pathSoFar: string[] = []
  ): string | null {
    for (const item of folder.items) {
      if ("folderName" in item) {
        const res = findFilePath(file, item, [...pathSoFar, item.folderName]);
        if (res) return res;
      } else {
        if (
          item.filename === file.filename &&
          item.fileExtension === file.fileExtension
        ) {
          return [
            ...pathSoFar,
            item.filename + (item.fileExtension ? "." + item.fileExtension : ""),
          ].join("/");
        }
      }
    }
    return null;
  }
  

export const generateFileId = (file: TemplateFile, rootFolder: TemplateFolder): string => {
    // Find the file's path in the folder structure
    const path = findFilePath(file, rootFolder)?.replace(/^\/+/, '');
    
    if (path) return path;

    // Fallback if not found in rootFolder (shouldn't happen ideally)
    const extension = file.fileExtension?.trim();
    const extensionSuffix = extension ? `.${extension}` : '';
    return `${file.filename}${extensionSuffix}`;
  }