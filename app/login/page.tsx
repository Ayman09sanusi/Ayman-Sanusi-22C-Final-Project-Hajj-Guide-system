'use client';

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Label } from "@/components/ui/label";
import { ArrowLeft, Loader2, Eye, EyeOff } from "lucide-react";
import { useDispatch } from "react-redux";
import { setAuth } from "@/state/authSlice";

export default function LoginPage() {
  const navigate = useRouter(); // Next.js router for page navigation
  const dispatch = useDispatch(); // Redux dispatcher to update auth state

  // ---------------- State Variables ----------------
  const [email, setEmail] = useState(''); // User email input
  const [password, setPassword] = useState(''); // User password input
  const [showPassword, setShowPassword] = useState(false); // Toggle password visibility
  const [error, setError] = useState<string | null>(null); // Error message
  const [loading, setLoading] = useState(false); // Loading state during login

  // ---------------- Submit Handler ----------------
  async function submit(e: React.FormEvent) {
    e.preventDefault(); // Prevent default form submission
    setLoading(true); // Start loading
    setError(null); // Clear previous errors

    try {
      // Call login API
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({ email, password })
      });

      const data = await res.json(); // Parse response
      setLoading(false); // Stop loading

      // If login failed, show error
      if (!res.ok) { 
        setError(data.error || 'Login failed'); 
        return; 
      }

      // Save user data in Redux store
      dispatch(setAuth({ user: data.user, loading: false, isAuthenticated: true }));

      // Navigate to dashboard after successful login
      navigate.replace('/dashboard');
    } catch {
      setLoading(false);
      setError('An unexpected error occurred'); // Catch network or other errors
    }
  }

  // ---------------- Component JSX ----------------
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
      <div className="w-full max-w-md space-y-6">

        {/* Back to Home Link */}
        <div className="text-center space-y-2">
          <Link 
            href="/" 
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft size={16} />
            Back to Home
          </Link>
        </div>

        {/* Login Card */}
        <Card className="shadow-lg">
          <CardHeader className="space-y-1">
            {/* Card Title */}
            <CardTitle className="text-2xl font-bold text-center">Welcome Back</CardTitle>
            {/* Card Description */}
            <CardDescription className="text-center">
              Sign in to your account to continue
            </CardDescription>
          </CardHeader>

          <CardContent>
            {/* Form */}
            <form onSubmit={submit} className="space-y-4">

              {/* Email Input */}
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              {/* Password Input with Toggle */}
              <div className="space-y-2 relative">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"} // Toggle visibility
                    placeholder="Enter your password"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    className="h-11 pr-10"
                    required
                  />
                  {/* Eye toggle button */}
                  <button
                    type="button"
                    onClick={() => setShowPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              {/* Display Error */}
              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {/* Submit Button */}
              <Button type="submit" className="w-full" disabled={loading}>
                {loading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing in...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>

              {/* Sign Up Link */}
              <div className="text-center space-y-2">
                <p className="text-sm text-muted-foreground">
                  Don't have an account?{" "}
                  <Link href="/register" className="text-primary hover:underline font-medium">
                    Sign up
                  </Link>
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
