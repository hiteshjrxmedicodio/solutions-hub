"use client";

import { OnboardingGuard } from "@/components/OnboardingGuard";
import { useUser } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useUserData } from "@/contexts/UserContext";
import { Button } from "@/components/ui/button";
import Link from "next/link";

function HomeContent() {
  const { user, isLoaded } = useUser();
  const { userData, isLoading: isLoadingUserData, actingAs } = useUserData();
  const router = useRouter();

  useEffect(() => {
    if (isLoaded && user && !isLoadingUserData && userData) {
      const userEmail = user.emailAddresses[0]?.emailAddress || "";
      const isSuperAdmin = userEmail === process.env.SUPER_ADMIN_MAIL_ID || userData.role === "superadmin";
      // Use actingAs role if set, otherwise use actual role
      const effectiveRole = actingAs || userData.role;
      
      // Special case: Link hitesh.ms24@gmail.com to seed-medicodio vendor page (unless acting as customer)
      if (userEmail === process.env.SUPER_ADMIN_MAIL_ID && !actingAs) {
        router.push("/vendor/seed-medicodio");
      } else if (effectiveRole === "vendor" && user.id) {
        router.push(`/vendor/${user.id}`);
      } else if (effectiveRole === "customer" && user.id) {
        router.push(`/customer/${user.id}`);
      } else if (effectiveRole === "customer") {
        router.push("/solutions-hub");
      } else if (isSuperAdmin && !actingAs) {
        // Superadmin without actingAs goes to dashboard
        router.push("/dashboard");
      }
    }
  }, [isLoaded, user, userData, isLoadingUserData, actingAs, router]);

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

  if (user) {
    return null; // Will redirect to profile
  }

  // Show landing page for non-authenticated users
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 via-teal-50 to-emerald-50">
      <main className="flex min-h-screen w-full max-w-4xl flex-col items-center justify-center px-8 py-16 text-center">
        <h1 className="text-5xl font-bold text-zinc-900 mb-6">
          Astro Vault
        </h1>
        <p className="text-xl text-zinc-600 mb-8 max-w-2xl">
          Connect healthcare institutions with cutting-edge AI solutions
        </p>
        <div className="flex gap-4">
          <Button asChild size="lg" className="bg-gradient-to-r from-blue-600 to-teal-600 hover:from-blue-700 hover:to-teal-700 text-white shadow-lg hover:shadow-xl">
            <Link href="/sign-in">Sign In</Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="border-2 border-blue-600 text-blue-600 hover:bg-blue-50">
            <Link href="/sign-up">Sign Up</Link>
          </Button>
        </div>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <OnboardingGuard>
      <HomeContent />
    </OnboardingGuard>
  );
}
