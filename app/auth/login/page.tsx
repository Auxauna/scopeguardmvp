"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { autoConfirmUser } from "@/app/actions/auth";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      // For testing: Simple email/password login
      // Uses a fixed test password - auto-creates user if needed
      const testPassword = "test123456";

      // Try to sign in first
      let { data, error } = await supabase.auth.signInWithPassword({
        email,
        password: testPassword,
      });

      // If user doesn't exist, create them
      if (error && (error.message.includes("Invalid login") || error.message.includes("User not found"))) {
        const { error: signUpError } = await supabase.auth.signUp({
          email,
          password: testPassword,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback`,
          },
        });

        if (signUpError) {
          // If signup fails, try OTP as fallback
          const { error: otpError } = await supabase.auth.signInWithOtp({
            email,
            options: {
              shouldCreateUser: true,
            },
          });
          if (otpError) throw otpError;
          setMessage("User created! Please check your email for confirmation, or disable email confirmation in Supabase settings.");
          return;
        }

        const confirmResult = await autoConfirmUser(email);
        
        if (confirmResult.error) {
          // Continue anyway - might work if email confirmation is disabled
        }

        // After signup and auto-confirm, try to sign in
        ({ data, error } = await supabase.auth.signInWithPassword({
          email,
          password: testPassword,
        }));

        if (error) {
          // If still can't sign in, show helpful message
          setMessage("User created! If email confirmation is enabled, we tried to auto-confirm. If this persists, go to Supabase Dashboard > Authentication > Settings and disable 'Enable email confirmations'.");
          return;
        }
      } else if (error) {
        throw error;
      }

      // Success - redirect to dashboard
      if (data?.session) {
        router.push("/dashboard");
        router.refresh();
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "An error occurred");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 bg-white rounded-lg shadow-md">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            ScopeGuard
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Sign in to your account
          </p>
          <p className="mt-1 text-center text-xs text-gray-500">
            (Testing mode: Uses test password - no email verification needed)
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleLogin}>
          <div>
            <label htmlFor="email" className="sr-only">
              Email address
            </label>
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="appearance-none rounded-md relative block w-full px-3 py-2 border border-gray-300 placeholder-gray-500 text-gray-900 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 focus:z-10 sm:text-sm"
              placeholder="Email address"
            />
          </div>

          {message && (
            <div
              className={`text-sm text-center ${
                message.includes("Check your email")
                  ? "text-green-600"
                  : "text-red-600"
              }`}
            >
              {message}
            </div>
          )}

          <div>
            <button
              type="submit"
              disabled={loading}
              className="group relative w-full flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? "Logging in..." : "Sign In"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

