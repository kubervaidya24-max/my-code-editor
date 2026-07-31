import React, { useState } from "react";
import { SidebarGroup, SidebarGroupLabel, SidebarGroupContent, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { useGithubStore } from "../hooks/useGithubStore";
import { useFileExplorer } from "@/features/playground/hooks/useFileExplorer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { GitCommit, Github, LogOut, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { createBlob, createTree, createCommit, updateReference, getRef } from "../lib/github-api";
import { findFilePath } from "@/features/playground/lib";
import { TemplateFile, TemplateFolder } from "@/features/playground/types";

export function SourceControlPanel() {
  const { token, owner, repo, branch, clear } = useGithubStore();
  const { templateData, openFiles } = useFileExplorer();
  const [commitMessage, setCommitMessage] = useState("");
  const [isCommitting, setIsCommitting] = useState(false);

  if (!token || !owner || !repo) {
    return null; // Not in a github context
  }

  const handleDisconnect = () => {
    clear();
    toast.success("Disconnected from GitHub");
  };

  const getFlatFiles = (folder: TemplateFolder, currentPath: string = ""): { path: string; file: TemplateFile }[] => {
    let files: { path: string; file: TemplateFile }[] = [];
    for (const item of folder.items) {
      if ("folderName" in item) {
        files = files.concat(getFlatFiles(item as TemplateFolder, `${currentPath}${item.folderName}/`));
      } else {
        const file = item as TemplateFile;
        files.push({
          path: `${currentPath}${file.filename}${file.fileExtension ? "." + file.fileExtension : ""}`,
          file,
        });
      }
    }
    return files;
  };

  const handleCommitAndPush = async () => {
    if (!commitMessage) {
      toast.error("Please enter a commit message");
      return;
    }
    if (!templateData) return;

    setIsCommitting(true);
    try {
      const allFiles = getFlatFiles(templateData as TemplateFolder);
      
      // For simplicity in this MVP, we will only upload blobs for files that are actively open and have content
      // A more robust solution would track `originalContent` for all files.
      const filesToCommit = allFiles.filter(f => f.file.isLoaded !== false && f.file.content !== undefined);

      if (filesToCommit.length === 0) {
        toast.info("No files to commit");
        setIsCommitting(false);
        return;
      }

      toast.info("Preparing commit...");
      
      // 1. Get current branch ref
      const refData = await getRef(owner, repo, branch || "main", token);
      const currentCommitSha = refData.object.sha;

      // 2. Create blobs and build tree array
      const tree = [];
      for (const { path, file } of filesToCommit) {
        // Skip files that were not fully loaded from github to avoid overwriting with empty
        if (!file.isLoaded && file.content === "") continue;
        
        const blob = await createBlob(owner, repo, file.content, token);
        tree.push({
          path,
          mode: "100644",
          type: "blob",
          sha: blob.sha,
        });
      }

      // 3. Create tree
      const newTree = await createTree(owner, repo, currentCommitSha, tree, token);

      // 4. Create commit
      const newCommit = await createCommit(owner, repo, commitMessage, newTree.sha, currentCommitSha, token);

      // 5. Update ref
      await updateReference(owner, repo, branch || "main", newCommit.sha, token);

      toast.success("Successfully pushed to GitHub!");
      setCommitMessage("");
    } catch (error: any) {
      console.error(error);
      toast.error(`Push failed: ${error.message}`);
    } finally {
      setIsCommitting(true);
      setIsCommitting(false);
    }
  };

  return (
    <SidebarGroup>
      <SidebarGroupLabel className="flex justify-between items-center">
        <span>Source Control</span>
        <Github className="h-4 w-4" />
      </SidebarGroupLabel>
      <SidebarGroupContent>
        <div className="p-2 space-y-4">
          <div className="text-xs text-muted-foreground break-all">
            Connected to <strong>{owner}/{repo}</strong> ({branch})
          </div>

          <div className="space-y-2">
            <Input 
              placeholder="Commit message" 
              value={commitMessage}
              onChange={(e) => setCommitMessage(e.target.value)}
              className="text-xs h-8"
            />
            <Button 
              size="sm" 
              className="w-full text-xs" 
              onClick={handleCommitAndPush}
              disabled={isCommitting || !commitMessage}
            >
              {isCommitting ? <Loader2 className="h-3 w-3 mr-2 animate-spin" /> : <GitCommit className="h-3 w-3 mr-2" />}
              Commit & Push
            </Button>
          </div>

          <Button 
            size="sm" 
            variant="ghost" 
            className="w-full text-xs text-destructive hover:text-destructive"
            onClick={handleDisconnect}
          >
            <LogOut className="h-3 w-3 mr-2" />
            Disconnect
          </Button>
        </div>
      </SidebarGroupContent>
    </SidebarGroup>
  );
}
