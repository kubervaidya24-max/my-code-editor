import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

interface GithubState {
  token: string | null;
  owner: string | null;
  repo: string | null;
  branch: string | null;
  setToken: (token: string) => void;
  setRepoContext: (owner: string, repo: string, branch: string) => void;
  clear: () => void;
}

// Simple obfuscation wrapper to prevent plain-text casual inspection
const storageWrapper = {
  getItem: (name: string) => {
    const str = localStorage.getItem(name);
    if (!str) return null;
    try {
      return atob(str);
    } catch {
      return str;
    }
  },
  setItem: (name: string, value: string) => {
    localStorage.setItem(name, btoa(value));
  },
  removeItem: (name: string) => {
    localStorage.removeItem(name);
  },
};

export const useGithubStore = create<GithubState>()(
  persist(
    (set) => ({
      token: null,
      owner: null,
      repo: null,
      branch: null,
      setToken: (token) => set({ token }),
      setRepoContext: (owner, repo, branch) => set({ owner, repo, branch }),
      clear: () => set({ token: null, owner: null, repo: null, branch: null }),
    }),
    {
      name: "github-storage",
      storage: createJSONStorage(() => storageWrapper),
    }
  )
);
