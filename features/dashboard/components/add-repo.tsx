"use client";

import { Button } from "@/components/ui/button"
import { ArrowDown } from "lucide-react"
import Image from "next/image"
import { useState } from "react"
import { GithubImportDialog } from "@/features/github/components/github-import-dialog"

const AddRepo = () => {
  const [isDialogOpen, setIsDialogOpen] = useState(false)
  return (
    <>
      <div 
        className="group px-6 py-6 flex flex-row justify-between items-center rounded-2xl glass-panel cursor-pointer 
          transition-all duration-500 ease-out
          hover:bg-card/80 hover:border-primary/50 hover:-translate-y-1
          hover:shadow-2xl hover:shadow-primary/20"
        onClick={() => setIsDialogOpen(true)}
      >
      <div className="flex flex-row justify-center items-start gap-4">
        <Button
          variant={"outline"}
          className="flex justify-center items-center bg-background/50 backdrop-blur-sm group-hover:bg-primary/10 group-hover:border-primary/50 group-hover:text-primary transition-colors duration-500"
          size={"icon"}
        >
          <ArrowDown size={30} className="transition-transform duration-500 group-hover:translate-y-1" />
        </Button>
        <div className="flex flex-col">
          <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Open Github Repository</h1>
          <p className="text-sm text-muted-foreground max-w-[220px]">Work with your repositories in our editor</p>
        </div>
      </div>

      <div className="relative overflow-hidden">
        <Image
          src={"/github.svg"}
          alt="Open GitHub repository"
          width={150}
          height={150}
          className="transition-transform duration-300 group-hover:scale-110"
        />
      </div>
      </div>
      
      <GithubImportDialog 
        isOpen={isDialogOpen} 
        onClose={() => setIsDialogOpen(false)} 
      />
    </>
  )
}

export default AddRepo