"use client";

import { useRouter } from "next/navigation";

interface SolutionCardProps {
  id: number;
  title: string;
  description: string;
  category?: string;
  cols: number;
  rows: number;
  userId?: string; // Vendor userId for navigation
  isBlank?: boolean;
}

export function SolutionCard({ id, title, description, category, cols, rows, userId, isBlank = false }: SolutionCardProps) {
  const router = useRouter();

  const handleClick = () => {
    if (!isBlank) {
      // If userId exists, navigate to vendor detail page, otherwise use solutions-hub detail
      if (userId) {
        router.push(`/vendor/${userId}`);
      } else {
        router.push(`/solutions-hub/${id}`);
      }
    }
  };
  // Ensure cols and rows are defined
  const maxCols = cols;
  const maxRows = rows;
  const isLarge = maxCols >= 30 || maxRows >= 30; // Adjusted for the 100-col grid scale

  if (isBlank) return null;

  const initial = title.charAt(0).toUpperCase();

  // Random color set for subtle colored banners (inspired by reference image)
  const bannerColors = [
    { bg: "bg-slate-100", border: "border-slate-200" },
    { bg: "bg-amber-50", border: "border-amber-100" },
    { bg: "bg-blue-50", border: "border-blue-100" },
    { bg: "bg-zinc-100", border: "border-zinc-200" },
  ];
  const bannerTheme = bannerColors[Math.abs(id % bannerColors.length)];

  return (
    <article
      onClick={handleClick}
      className="group relative flex flex-col rounded-xl border border-zinc-200 bg-white transition-all duration-300 hover:border-zinc-300 hover:shadow-sm cursor-pointer overflow-hidden box-border"
      style={{
        gridColumn: `span ${maxCols}`,
        gridRow: `span ${maxRows}`,
        width: "100%",
        height: "100%",
      }}
    >
      <div className="flex flex-col h-full p-5 lg:p-6">
        {/* Header: Logo and Follow Button */}
        <div className="flex items-start justify-between mb-4">
          <div className="w-12 h-12 rounded-lg border border-zinc-100 bg-zinc-50 flex items-center justify-center overflow-hidden shrink-0">
            <div className="text-xl font-bold text-zinc-400">
              {initial}
            </div>
          </div>

          <button className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-200 text-xs font-semibold text-zinc-600 hover:bg-zinc-50">
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4v16m8-8H4" />
            </svg>
            Follow
          </button>
        </div>

        {/* Content */}
        <div className="flex-1">
          <h3 className="text-lg font-bold text-zinc-900 group-hover:text-blue-600 transition-colors mb-2">
            {title}
          </h3>
          <p className="text-sm leading-snug text-zinc-500 line-clamp-3 mb-4">
            {description}
          </p>
        </div>

        {/* Footer: Metadata and Action */}
        <div className="flex items-center justify-between mt-4">
          <div className="flex items-center gap-2 text-[12px] text-zinc-400">
            {category && (
              <>
                <span className="font-medium text-zinc-500">{category}</span>
                <span>•</span>
              </>
            )}
            <span>San Francisco, CA</span>
          </div>

          <svg
            className="w-4 h-4 text-zinc-300 group-hover:text-zinc-600 group-hover:translate-x-0.5 transition-all"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 5l7 7-7 7" />
          </svg>
        </div>
      </div>
    </article>
  );
}

