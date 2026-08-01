import React from "react";

const AuthLayout = ({ children }: { children: React.ReactNode })=>{
  return (
    <main className="flex min-h-screen flex-col items-center justify-center relative overflow-hidden">
      {/* Subtle background glow effect */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[600px] bg-primary/20 rounded-full blur-[120px] pointer-events-none -z-10" />
      
      <div className="z-10 w-full flex justify-center items-center p-4 sm:p-8">
        {children}
      </div>
    </main>
  );
}

export default AuthLayout;