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

  if (isBlank) return null;

  const initial = title.charAt(0).toUpperCase();

  // Diverse color themes (inspired by reference image)
  const themes = [
    { text: "text-blue-600", strip: "bg-blue-50", dark: false },
    { text: "text-emerald-600", strip: "bg-emerald-50", dark: false },
    { text: "text-amber-600", strip: "bg-amber-50", dark: false },
    { text: "text-indigo-600", strip: "bg-indigo-50", dark: false },
    { text: "text-rose-600", strip: "bg-rose-50", dark: false },
    { text: "text-white", strip: "bg-slate-900", dark: true },
    { text: "text-white", strip: "bg-indigo-900", dark: true },
    { text: "text-white", strip: "bg-emerald-900", dark: true },
  ];
  
  const theme = themes[Math.abs(id % themes.length)];
  const hasStrip = (id % 4) !== 0; // 75% of cards have a strip

  // Determine natural height variance based on ID
  // Increased variance for a more "uneven" masonry look (approx 5-10% more spread)
  const minHeightClass = id % 3 === 0 ? "min-h-[300px]" : id % 3 === 1 ? "min-h-[250px]" : "min-h-[190px]";

  return (
    <article
      onClick={handleClick}
      className={`group relative flex flex-col w-full bg-white rounded-2xl border border-zinc-200 transition-all duration-300 hover:shadow-[0_8px_30px_rgb(0,0,0,0.12)] hover:border-zinc-300 hover:-translate-y-1 cursor-pointer overflow-hidden ${minHeightClass}`}
    >
      {/* Top Strip - only for some cards to create visual interest */}
      {hasStrip && (
        <div className={`h-24 w-full ${theme.strip} transition-opacity duration-300`} />
      )}

      <div className={`flex flex-col flex-1 p-6 ${hasStrip ? "-mt-10" : ""}`}>
        {/* Header: Logo and Follow Button */}
        <div className="flex items-start justify-between mb-4">
          <div className="w-14 h-14 rounded-xl border border-zinc-100 bg-white shadow-sm flex items-center justify-center overflow-hidden shrink-0 z-10 relative">
            <div className={`text-2xl font-bold ${theme.dark ? "text-zinc-800" : theme.text}`}>
              {initial}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 flex flex-col gap-2 mb-4">
          <h3 className="text-lg font-bold text-zinc-900 leading-tight group-hover:text-blue-600 transition-colors">
            {title}
          </h3>
          <p className="text-sm text-zinc-500 leading-relaxed line-clamp-4">
            {description}
          </p>
        </div>

        {/* Footer: Metadata */}
        <div className="mt-auto pt-4 border-t border-zinc-50 flex items-center justify-between">
          <div className="flex flex-col gap-0.5">
            {category && (
              <span className="text-xs font-semibold text-zinc-700">{category}</span>
            )}
            <span className="text-[11px] text-zinc-400">San Francisco, CA</span>
          </div>
          
          <div className="text-zinc-300 group-hover:text-zinc-500 transition-colors">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </article>
  );
}

