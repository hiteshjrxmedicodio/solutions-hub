"use client";

import { useParams } from "next/navigation";
import { OnboardingGuard } from "@/components/OnboardingGuard";

export default function SolutionDetailPage() {
  const params = useParams();

  return (
    <OnboardingGuard>
      <div className="min-h-screen" style={{
        background: 'linear-gradient(to bottom, #e0f2fe 0%, #f0fdfa 100%)',
        overflowY: 'auto',
        height: '100vh',
      }}>
        <div className="mx-auto max-w-4xl px-6 py-12">
          <h1 className="text-4xl font-bold text-zinc-900">Solution Details</h1>
          <p className="text-zinc-600 mt-4">Solution ID: {params.id}</p>
        </div>
      </div>
    </OnboardingGuard>
  );
}
