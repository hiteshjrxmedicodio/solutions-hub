"use client";

import { useUser } from "@clerk/nextjs";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";
import { Sidebar } from "@/components/Sidebar";

// Removed developerSections array

export default function DeveloperPage() {
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const userEmail = user?.emailAddresses[0]?.emailAddress || "";
  const userRole = user?.publicMetadata?.role as string | undefined;
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  // Check if user is super admin
  const isSuperAdmin = userEmail === "hitesh.ms24@gmail.com" || userRole === "superadmin";

  useEffect(() => {
    if (isLoaded && !user) {
      router.push("/sign-in");
    } else if (isLoaded && user && !isSuperAdmin) {
      // Redirect non-admin users to solutions hub
      router.push("/solutions-hub");
    }
  }, [isLoaded, user, isSuperAdmin, router]);

  if (!isLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-zinc-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user || !isSuperAdmin) {
    return null; // Will redirect
  }

  return (
    <div className="min-h-screen bg-white overflow-y-auto" style={{ height: "100vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className="flex pt-24 justify-center">
        {/* Main Content */}
        <main className={`flex-1 max-w-5xl p-8 transition-all duration-300 ${isSidebarCollapsed ? "ml-16" : "ml-64"}`}>
          <div className="mb-8">
            <h1 className="text-4xl font-bold text-zinc-900 mb-2">
              Developer Mode
            </h1>
            <p className="text-zinc-600">
              Advanced tools and utilities for system administration
            </p>
          </div>

          {/* Admin Info */}
          <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6 mb-8">
            <div className="flex items-start gap-3">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="h-5 w-5 text-blue-600 mt-0.5"
              >
                <circle cx="12" cy="12" r="10" />
                <path d="M12 16v-4M12 8h.01" />
              </svg>
              <div>
                <h3 className="font-semibold text-blue-900 mb-1">
                  Super Admin Access
                </h3>
                <p className="text-blue-800 text-sm">
                  You are logged in as a super administrator. This page provides
                  access to advanced system management tools. Use these features
                  with caution.
                </p>
              </div>
            </div>
          </div>

          {/* Onboarding Phase Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link
              href="/developer/onboarding"
              className="group relative flex flex-col gap-4 p-8 rounded-2xl bg-white border border-zinc-200 shadow-sm hover:shadow-md hover:border-teal-200 transition-all duration-200"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-teal-50 to-transparent rounded-bl-full -z-10 opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="p-3 bg-teal-50 text-teal-600 rounded-xl w-fit group-hover:scale-110 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="h-8 w-8"
                >
                  <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                  <circle cx="9" cy="7" r="4" />
                  <path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                </svg>
              </div>

              <div>
                <h3 className="text-2xl font-semibold text-zinc-900 mb-2 group-hover:text-teal-700 transition-colors">
                  Onboarding Phase
                </h3>
                <p className="text-zinc-500 leading-relaxed">
                  Manage user onboarding process, review applications, and handle vendor approvals efficiently.
                </p>
              </div>

              <div className="mt-4 flex items-center text-teal-600 font-medium text-sm group-hover:translate-x-1 transition-transform">
                Access Dashboard
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 ml-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}

