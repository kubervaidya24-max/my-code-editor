import React from "react";
import { Button } from "@/components/ui/button";
import { Chrome, Github } from "lucide-react";
import { signIn } from "@/auth";

const SignInFormClient = () => {
  async function handleGoogleSignIn(){
      "use server";
      await signIn("google")
  }

  async function handleGithubSignIn(){
      "use server";
      await signIn("github")
  }

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="glass-panel p-6 rounded-2xl flex flex-col gap-4 shadow-2xl">
        <form action={handleGoogleSignIn}>
          <Button type="submit" variant="outline" className="w-full h-12 bg-zinc-900/40 hover:bg-zinc-800/80 border-zinc-700/50 hover:border-zinc-500 transition-all hover:-translate-y-0.5">
            <Chrome className="mr-3 h-5 w-5 text-zinc-300" />
            <span className="text-zinc-200 font-medium">Continue with Google</span>
          </Button>
        </form>
        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t border-zinc-800/60" />
          </div>
          <div className="relative flex justify-center text-xs uppercase font-medium">
            <span className="bg-[#09090b] px-3 text-zinc-500 rounded-full border border-zinc-800/60">or</span>
          </div>
        </div>
        <form action={handleGithubSignIn}>
          <Button type="submit" variant="outline" className="w-full h-12 bg-zinc-900/40 hover:bg-zinc-800/80 border-zinc-700/50 hover:border-zinc-500 transition-all hover:-translate-y-0.5">
            <Github className="mr-3 h-5 w-5 text-zinc-300" />
            <span className="text-zinc-200 font-medium">Continue with GitHub</span>
          </Button>
        </form>
      </div>

      <p className="text-xs text-center text-zinc-500">
        By continuing, you agree to our{" "}
        <a href="#" className="underline underline-offset-2 hover:text-zinc-300 transition-colors">
          Terms of Service
        </a>{" "}
        and{" "}
        <a href="#" className="underline underline-offset-2 hover:text-zinc-300 transition-colors">
          Privacy Policy
        </a>
      </p>
    </div>
  );
};

export default SignInFormClient;