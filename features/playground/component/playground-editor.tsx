"use client"

import { useRef, useEffect } from "react"
import Editor, { type Monaco } from "@monaco-editor/react"
import { TemplateFile } from "../types"
import { configureMonaco, defaultEditorOptions, getEditorLanguage } from "../lib/editor-config"
import { registerCompletion, type CompletionRegistration } from "monacopilot"
import { useTheme } from "next-themes"

interface PlaygroundEditorProps {
  activeFile: TemplateFile | undefined
  content: string
  onContentChange: (value: string) => void
}

export const PlaygroundEditor = ({
  activeFile,
  content,
  onContentChange,
}: PlaygroundEditorProps) => {
  const editorRef = useRef<any>(null)
  const monacoRef = useRef<Monaco | null>(null)
  const completionRegistrationRef = useRef<CompletionRegistration | null>(null)
  const { resolvedTheme } = useTheme()

  const handleEditorDidMount = (editor: any, monaco: Monaco) => {
    editorRef.current = editor
    monacoRef.current = monaco

    configureMonaco(monaco)

    editor.updateOptions({
      ...defaultEditorOptions,
      inlineSuggest: { enabled: true },
      suggest: { preview: false },
      quickSuggestions: { other: true, comments: false, strings: false },
      cursorSmoothCaretAnimation: "on",
    })

    // Set initial theme based on next-themes
    if (resolvedTheme === "dark") {
      monaco.editor.setTheme("modern-dark")
    } else if (resolvedTheme === "hc-black") {
      monaco.editor.setTheme("hc-black")
    } else {
      monaco.editor.setTheme("vs")
    }

    setupMonacopilot()
  }

  const setupMonacopilot = () => {
    if (!editorRef.current || !monacoRef.current) return

    const language = activeFile ? getEditorLanguage(activeFile.fileExtension || "") : "plaintext"
    
    try {
      monacoRef.current.editor.setModelLanguage(editorRef.current.getModel(), language)
    } catch (e) {
      console.warn("Failed to switch language", e)
    }

    if (completionRegistrationRef.current) {
      completionRegistrationRef.current.deregister()
    }

    completionRegistrationRef.current = registerCompletion(monacoRef.current, editorRef.current, {
      language,
      endpoint: "/api/code-suggestion",
      trigger: "onTyping",
      onCompletionRequested: (params) => {
        console.log(`[Monacopilot][${language}] onCompletionRequested`, params);
      },
      triggerIf: (params) => {
        console.log(`[Monacopilot][${language}] triggerIf evaluated`, params);
        return true;
      },
      requestHandler: async (params) => {
        try {
          const abortController = new AbortController()
          if ((params as any).cancellation) {
            (params as any).cancellation.onCancellationRequested(() => abortController.abort())
          }

          console.log(`[Monacopilot][${language}] Request handler triggered`, params)
          const position = editorRef.current.getPosition()
          const model = editorRef.current.getModel()
          if (!position || !model) {
            console.log("[Monacopilot] No position or model")
            return { completion: null }
          }

          const payload = {
            fileContent: model.getValue(),
            cursorLine: position.lineNumber - 1,
            cursorColumn: position.column - 1,
            suggestionType: "completion",
          }

          console.log("[Monacopilot] Fetching with payload:", payload)
          const response = await fetch("/api/code-suggestion", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload),
            signal: abortController.signal
          })

          if (!response.ok) {
            throw new Error(`API responded with status ${response.status}`)
          }

          const data = await response.json()
          if (data.suggestion) {
            const sanitizedSuggestion = data.suggestion.trim().replace(/^\d+:\s*/gm, "")
            return { completion: sanitizedSuggestion }
          }
          return { completion: null }
        } catch (error: any) {
          if (error.name === "AbortError") {
            console.log(`[Monacopilot][${language}] Request aborted`)
            return { completion: null }
          }
          console.error("[Monacopilot] Error fetching code suggestion:", error)
          return { completion: null }
        }
      },
    })
  }

  useEffect(() => {
    setupMonacopilot()
  }, [activeFile])

  useEffect(() => {
    return () => {
      if (completionRegistrationRef.current) {
        completionRegistrationRef.current.deregister()
      }
    }
  }, [])

  // Sync theme changes dynamically
  useEffect(() => {
    if (!monacoRef.current) return
    
    if (resolvedTheme === "dark") {
      monacoRef.current.editor.setTheme("modern-dark")
    } else if (resolvedTheme === "hc-black") {
      monacoRef.current.editor.setTheme("hc-black")
    } else {
      monacoRef.current.editor.setTheme("vs")
    }
  }, [resolvedTheme])

  return (
    <div className="h-full relative">
      <Editor
        height="100%"
        value={content}
        onChange={(value) => onContentChange(value || "")}
        onMount={handleEditorDidMount}
        language={activeFile ? getEditorLanguage(activeFile.fileExtension || "") : "plaintext"}
        options={defaultEditorOptions}
      />
    </div>
  )
}