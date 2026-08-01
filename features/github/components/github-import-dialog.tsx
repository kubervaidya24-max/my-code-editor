"use client";

import React, { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGithubStore } from "../hooks/useGithubStore";
import { fetchTree } from "../lib/github-api";
import { buildTemplateDataFromGithubTree } from "../lib/github-mapper";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { createPlayground } from "@/features/dashboard/actions";
import { SaveUpdatedCode } from "@/features/playground/actions";
import { Templates } from "@prisma/client";

interface GithubImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  // If provided, we'll overwrite the current playground. If not, we'll create a new one.
  currentPlaygroundId?: string;
  onImportSuccess?: (templateData: any) => void;
}

export function GithubImportDialog({ isOpen, onClose, currentPlaygroundId, onImportSuccess }: GithubImportDialogProps) {
  const router = useRouter();
  const { token, setToken, setRepoContext } = useGithubStore();
  const [url, setUrl] = useState("");
  const [pat, setPat] = useState(token || "");
  const [isLoading, setIsLoading] = useState(false);

  const handleImport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    let owner = "";
    let repo = "";
    try {
      const urlObj = new URL(url);
      const parts = urlObj.pathname.split("/").filter(Boolean);
      if (parts.length < 2) throw new Error();
      owner = parts[0];
      repo = parts[1];
    } catch {
      toast.error("Invalid GitHub URL. Please use format https://github.com/owner/repo");
      return;
    }

    setIsLoading(true);
    try {
      if (pat) setToken(pat);

      let treeData;
      let branch = "main";
      try {
        treeData = await fetchTree(owner, repo, "main", pat || null);
      } catch (err) {
        branch = "master";
        treeData = await fetchTree(owner, repo, "master", pat || null);
      }

      const templateData = buildTemplateDataFromGithubTree(treeData.tree, repo);
      setRepoContext(owner, repo, branch);

      if (currentPlaygroundId) {
        // Overwrite existing playground
        await SaveUpdatedCode(currentPlaygroundId, templateData);
        toast.success("Repository imported into current workspace!");
        if (onImportSuccess) onImportSuccess(templateData);
      } else {
        // Create new playground
        const newPlayground = await createPlayground({
          title: repo,
          template: Templates.EXPRESS, // Fallback template
          description: `Imported from ${owner}/${repo}`,
        });

        if (!newPlayground) throw new Error("Failed to create playground in DB");

        await SaveUpdatedCode(newPlayground.id, templateData);
        toast.success("Repository imported successfully!");
        router.push(`/playground/${newPlayground.id}`);
      }
      
      onClose();
    } catch (error: any) {
      console.error(error);
      toast.error(error.message || "Failed to import repository");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Import GitHub Repository</DialogTitle>
          <DialogDescription>
            Enter a public or private GitHub repository URL to load it into the workspace.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleImport}>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="url">Repository URL</Label>
              <Input
                id="url"
                placeholder="https://github.com/owner/repo"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                autoFocus
              />
            </div>
            <div className="grid gap-2">
              <Label htmlFor="pat">Personal Access Token (PAT) {token ? "(Saved)" : ""}</Label>
              <Input
                id="pat"
                type="password"
                placeholder="ghp_xxxxxxxxxxxx"
                value={pat}
                onChange={(e) => setPat(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Required for private repos or to push commits.</p>
            </div>
          </div>
          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading || !url}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Import
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
