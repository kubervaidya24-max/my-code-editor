import { Button } from "@/components/ui/button";

import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
export default function Home() {
   
  return (
    <div className=" z-20 flex flex-col items-center justify-start min-h-screen py-2 mt-10">
      
      <div className="flex flex-col justify-center items-center my-5 animate-slide-up-fade">
        <Image src={"/hero.svg"} alt="Hero-Section" height={500} width={500} className="drop-shadow-2xl animate-float" />
        
        <h1 className="z-20 text-6xl mt-8 font-extrabold text-center bg-clip-text text-transparent bg-gradient-to-r from-primary via-accent to-primary/80 tracking-tight leading-[1.3] drop-shadow-sm">
          Code With Intelligence
        </h1>
      </div>
     

      <p className="mt-4 text-lg text-center text-muted-foreground px-5 py-8 max-w-2xl animate-slide-up-fade" style={{ animationDelay: "0.1s" }}>
        Code Editor is a powerful and intelligent code editor that enhances
        your coding experience with advanced features and seamless integration.
        It is designed to help you write, debug, and optimize your code
        efficiently.
      </p>
      
      <Link href={"/dashboard"} className="animate-slide-up-fade" style={{ animationDelay: "0.2s" }}>
        <Button className="mb-4 shadow-lg shadow-primary/25 hover:shadow-primary/40 hover:-translate-y-0.5 transition-all duration-300" size={"lg"}>
          Get Started
          <ArrowUpRight className="w-4 h-4 ml-2" />
        </Button>
      </Link>
    </div>
  );
}