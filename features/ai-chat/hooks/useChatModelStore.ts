import { create } from "zustand";
import { persist } from "zustand/middleware";

export type AIProvider = "local" | "openai" | "anthropic" | "google";

export interface AIModel {
  id: string;
  displayName: string;
  provider: AIProvider;
}

export const AVAILABLE_MODELS: AIModel[] = [
  { id: "gpt-4o", displayName: "GPT-4 Omni", provider: "openai" },
  { id: "gpt-4-turbo", displayName: "GPT-4 Turbo", provider: "openai" },
  { id: "claude-3-5-sonnet-20240620", displayName: "Claude 3.5 Sonnet", provider: "anthropic" },
  { id: "claude-3-opus-20240229", displayName: "Claude 3 Opus", provider: "anthropic" },
  { id: "gemini-3.5-flash", displayName: "Gemini 3.5 Flash", provider: "google" },
  { id: "gemini-2.0-flash", displayName: "Gemini 2.0 Flash", provider: "google" },
  { id: "codellama:latest", displayName: "Code Llama (Local)", provider: "local" },
  { id: "llama3:latest", displayName: "Llama 3 (Local)", provider: "local" },
];

interface ChatModelStore {
  activeModelId: string;
  setActiveModelId: (id: string) => void;
  getActiveModel: () => AIModel | undefined;
}

export const useChatModelStore = create<ChatModelStore>()(
  persist(
    (set, get) => ({
      activeModelId: "codellama:latest", // Safe default
      setActiveModelId: (id) => set({ activeModelId: id }),
      getActiveModel: () => {
        const { activeModelId } = get();
        return AVAILABLE_MODELS.find(m => m.id === activeModelId) || AVAILABLE_MODELS[0];
      }
    }),
    {
      name: "ai-chat-model-storage",
    }
  )
);
