'use client'; 
// Marks this component as a Client Component in Next.js 13+ (needed because it uses hooks).

import { redirect } from "next/navigation"; // Next.js client-side redirect helper.
import AdminTable from "@/components/AdminTable"; // Custom component to display admin data.
import { useEffect, useState } from "react"; // React hooks for state and lifecycle.
import { toast } from "@/hooks/useToast"; // Custom toast notification hook.

/**
 * AdminPage
 * This component checks if the current user has the `admin` role.
 * If not, they get redirected to the dashboard with an error toast.
 * Otherwise, it shows an admin table UI.
 */
export default function AdminPage() {
  // State to hold user info (only role for now).
  const [user, setUser] = useState<{role: string;} | null>(null);

  // State to track loading status during async calls.
  const [loading, setLoading] = useState<Boolean>(false);

  /**
   * requireAdmin
   * Async function that verifies if the logged-in user is an admin.
   * - Fetches session data from `/api/session`
   * - If not admin → shows toast + redirects
   * - If admin → saves user state
   */
  async function requireAdmin() {
    try {
      setLoading(true); // Start loading

      const res = await fetch("/api/session"); // Call session API endpoint
      if(res?.ok) {
        const data = await res.json();

        // Security check: ensure only admins can proceed
        if(data.user.role !== "admin") {
          toast({ title: "unauthorized", variant: "destructive" }); // Show error toast
          redirect("/dashboard"); // Kick non-admin users out
        };

        // Merge session user data into local state
        setUser(s => ({ ...s, ...data.user }));

        setLoading(false); // Stop loading after success
      }

      setLoading(false); // In case res.ok === false

    } catch (error) {
      console.log(error); // Log error for debugging
      setLoading(false); // Stop loading on error
      return null; // Function exits gracefully
    }
  }

  /**
   * useEffect runs once on mount ([] dependency).
   * Calls `requireAdmin()` immediately when the page loads.
   */
  useEffect(() => {
    requireAdmin();
  }, [])
  
  // Render UI:
  // - If still loading → show placeholder
  // - If done loading → show AdminTable
  return loading ? (
    <div>Loading ..... </div>
  ) : (
    <div className="space-y-4">
      <AdminTable />
    </div>
  )
}
