'use client';

import { KeyRound, Lock } from 'lucide-react';
import { signIn } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

import { signInErrorMessage } from '@/lib/auth-errors';

export default function SignInPage() {
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const result = await signIn('credentials', {
        password,
        redirect: false,
      });

      const message = signInErrorMessage(result?.error);
      if (message) {
        setError(message);
      } else if (result?.ok) {
        router.push('/');
        router.refresh();
      }
    } catch {
      setError('An error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-b from-[#F5EFE3] to-[#EADFC9] p-4">
      <div className="bg-white rounded-3xl shadow-lg shadow-[#3A4420]/10 border border-[#DDD0B6] p-8 w-full max-w-md message-in">
        <div className="flex justify-center mb-6">
          <div className="w-16 h-16 bg-[#EBE1CD] ring-8 ring-[#F5EFE3] rounded-full flex items-center justify-center">
            <Lock className="w-8 h-8 text-[#556B2F]" />
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-center text-[#3A4420] mb-2">
          Welcome to MBA Copilot
        </h1>
        <p className="text-[#6B6B4A] text-center mb-6">
          Sign in to continue
        </p>

        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#556B2F] mb-1">
                Password
              </label>
              <div className="relative">
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full px-4 py-3 border border-[#D9CCB0] bg-[#FAF6EC] rounded-lg text-[#3A4420] placeholder:text-[#A39C86] focus:outline-none focus:bg-white focus:ring-2 focus:ring-[#8E9A5B] focus:border-transparent pl-11"
                  placeholder="Enter your password"
                  required
                  autoFocus
                  disabled={isLoading}
                />
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#8E9A5B]" />
              </div>
            </div>

            {error && (
              <p className="text-red-500 text-sm">{error}</p>
            )}

            <button
              type="submit"
              disabled={isLoading}
              className="w-full py-3 bg-[#556B2F] text-white rounded-lg shadow-sm hover:bg-[#3A4420] hover:shadow-md transition-all font-medium disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Signing in...' : 'Sign In'}
            </button>
          </div>
        </form>

        <p className="text-xs text-[#8A8468] text-center mt-6">
          Sessions last 30 days - you&apos;ll stay logged in
        </p>
      </div>
    </div>
  );
}