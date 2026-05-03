'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/contexts/auth-context';
import { useToast } from '@/contexts/toast-context';
import { Eye, EyeOff, Zap, Loader2, Mail, Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@empirehr.com');
  const [password, setPassword] = useState('demo123');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const { error, success } = useToast();
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const ok = await login(email, password);
      if (ok) {
        success('Welcome back!', 'Redirecting to dashboard...');
        router.push('/dashboard');
      } else {
        error('Invalid credentials', 'Please check your email and password.');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen animated-gradient flex items-center justify-center p-4 relative overflow-hidden">
      {/* Floating orbs */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-indigo-600/20 blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-purple-600/20 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
      <div className="absolute top-1/2 left-1/2 w-64 h-64 rounded-full bg-violet-600/15 blur-3xl animate-pulse" style={{ animationDelay: '2s' }} />

      {/* Login card */}
      <div className={cn(
        'relative w-full max-w-md',
        'glass rounded-3xl p-8',
        'border border-white/10',
        'shadow-2xl shadow-black/40',
      )}>
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="h-14 w-14 rounded-2xl bg-indigo-600 flex items-center justify-center shadow-2xl shadow-indigo-500/40 mb-4">
            <Zap className="h-7 w-7 text-white" fill="white" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">EmpireHR</h1>
          <p className="text-slate-400 text-sm mt-1">Enterprise HR Management Platform</p>
        </div>

        {/* Demo badge */}
        <div className="mb-6 p-3 rounded-xl bg-indigo-500/10 border border-indigo-500/20">
          <p className="text-xs text-indigo-300 font-medium text-center">
            Demo credentials pre-filled ✦ Click sign in to continue
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="email" className="text-slate-300">Email address</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
              <Input
                id="email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="pl-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500"
                placeholder="admin@empirehr.com"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="password" className="text-slate-300">Password</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
              <Input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="pl-10 pr-10 h-12 bg-white/5 border-white/10 text-white placeholder:text-slate-500 focus:border-indigo-500"
                placeholder="••••••••"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <Button
            type="submit"
            size="lg"
            disabled={isLoading}
            className="w-full h-12 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold shadow-lg shadow-indigo-500/30 transition-all duration-200"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Signing in...
              </>
            ) : (
              'Sign in to EmpireHR'
            )}
          </Button>
        </form>

        <div className="mt-6 grid grid-cols-2 gap-3 text-center text-xs text-slate-500">
          <div className="p-2 rounded-lg bg-white/5 border border-white/10">
            <p className="text-slate-400 font-medium">Email</p>
            <p className="font-mono text-slate-300 mt-0.5 break-all">admin@empirehr.com</p>
          </div>
          <div className="p-2 rounded-lg bg-white/5 border border-white/10">
            <p className="text-slate-400 font-medium">Password</p>
            <p className="font-mono text-slate-300 mt-0.5">demo123</p>
          </div>
        </div>

        <p className="text-center text-xs text-slate-600 mt-6">
          © 2026 EmpireHR Inc. All rights reserved.
        </p>
      </div>
    </div>
  );
}
