"use client";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState } from "react";
import React from "react";
import TemplateSelectionModal from "./template-selection-modal";
import { createPlayground } from "../actions";
import { toast } from "sonner";

const AddNewButton = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<{
    title: string;
    template: "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR";
    description?: string;
  } | null>(null);
  const router = useRouter()

  const handleSubmit = async(data:{
       title: string;
    template: "REACT" | "NEXTJS" | "EXPRESS" | "VUE" | "HONO" | "ANGULAR";
    description?: string;
  })=>{
    setSelectedTemplate(data);
    const res = await createPlayground(data);
    toast.success("Playrground created successfully");

    setIsModalOpen(false);
    router.push(`/playground/${res?.id}`)
  }
  return (
    <>
      <div
        onClick={()=>setIsModalOpen(true)}
        className="group px-6 py-6 flex flex-row justify-between items-center rounded-2xl glass-panel cursor-pointer 
          transition-all duration-500 ease-out
          hover:bg-card/80 hover:border-primary/50 hover:-translate-y-1
          hover:shadow-2xl hover:shadow-primary/20"
      >
        <div className="flex flex-row justify-center items-start gap-4">
          <Button
            variant={"outline"}
            className="flex justify-center items-center bg-background/50 backdrop-blur-sm group-hover:bg-primary/10 group-hover:border-primary/50 group-hover:text-primary transition-colors duration-500"
            size={"icon"}
          >
            <Plus
              size={30}
              className="transition-transform duration-500 group-hover:rotate-90 group-hover:scale-110"
            />
          </Button>

          <div className="flex flex-col">
            <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary to-accent">Add New</h1>
            <p className="text-sm text-muted-foreground max-w-[220px]">
              Create a new Playground
            </p>
          </div>
      </div>

      <div className="realtive overflow-hidden">
        <Image
          src="/add-new.svg"
          alt="Create new Playground"
          width={150}
          height={150}
          className="transition-transform duration-300 group-hover:scale-110"
        />
      </div>
    </div>
    <TemplateSelectionModal
    isOpen={isModalOpen}
    onClose={()=>setIsModalOpen(false)}
    onSubmit={handleSubmit}
    
    />
    </>
  );
};

export default AddNewButton;