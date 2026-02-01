"use client";

import { OnboardingGuard } from "@/components/OnboardingGuard";
import { SearchBar } from "./components/SearchBar";

export default function SolutionsHub() {
  return (
    <OnboardingGuard>
      <div className="min-h-screen bg-white flex flex-col items-center justify-center p-4">
        <div className="w-full max-w-3xl flex flex-col items-center gap-8 -mt-20">
          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-semibold text-gray-900 tracking-tight">
            Solution Hub
          </h1>

          {/* Search Bar Container */}
          <SearchBar />
        </div>
      </div>
    </OnboardingGuard>
  );
}
