import React from 'react'
import Image from 'next/image'
import SignInFormClient from '@/features/auth/components/signin-form-client'

const SignInPage = () => {
  return (
    <div className='flex flex-col items-center justify-center w-full max-w-md gap-8 animate-slide-up-fade'>
      <div className="flex flex-col items-center gap-3">
        <div className="relative p-5 glass-panel rounded-3xl shadow-xl shadow-primary/10 mb-2">
          <Image src={"/logo.svg"} alt="logo" width={56} height={56} className="drop-shadow-md" />
        </div>
        <h1 className="text-3xl font-bold bg-gradient-to-br from-foreground to-foreground/60 bg-clip-text text-transparent tracking-tight">
          Welcome Back
        </h1>
        <p className="text-zinc-500 dark:text-zinc-400 text-center text-sm">
          Sign in to your account to continue
        </p>
      </div>
      
      <div className="w-full">
        <SignInFormClient />
      </div>
    </div>
  )
}

export default SignInPage