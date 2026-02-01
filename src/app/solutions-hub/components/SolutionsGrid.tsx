"use client";

import { useEffect, useState } from "react";
import { SolutionCard } from "./SolutionCard";
import { ScrollableGrid } from "./ScrollableGrid";
import { Sidebar } from "@/components/Sidebar";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface CardData {
  id: number;
  title: string;
  description: string;
  category?: string;
  cols: number;
  rows: number;
  userId?: string; // Vendor userId for navigation
}

export function SolutionsGrid() {
  const [cards, setCards] = useState<CardData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedLocation, setSelectedLocation] = useState("any city");

  useEffect(() => {
    async function fetchCards() {
      try {
        const response = await fetch("/api/solutions");
        if (!response.ok) {
          throw new Error("Failed to fetch cards");
        }
        const data = await response.json();
        if (data.success && data.data) {
          setCards(data.data);
        } else {
          throw new Error("Invalid response format");
        }
      } catch (err) {
        console.error("Error fetching cards:", err);
        setError(err instanceof Error ? err.message : "Failed to load cards");
      } finally {
        setLoading(false);
      }
    }

    fetchCards();
  }, []);

  if (loading) {
    return (
      <main className="fixed inset-0 bg-white overflow-hidden flex items-center justify-center" style={{ width: "100vw", height: "100vh" }}>
        <div className="text-zinc-600">Loading solutions...</div>
      </main>
    );
  }

  if (error) {
    return (
      <main className="fixed inset-0 bg-white overflow-hidden flex items-center justify-center" style={{ width: "100vw", height: "100vh" }}>
        <div className="text-red-600">Error: {error}</div>
      </main>
    );
  }

  // Get unique categories for dropdown
  const categories = ["all", ...new Set(cards.map(c => c.category).filter(Boolean) as string[])];
  const locations = ["any city", "San Francisco", "New York", "Remote", "London", "Berlin"];

  // Filter cards based on selection
  const filteredCards = cards.filter(card => {
    const matchesCategory = selectedCategory === "all" || card.category === selectedCategory;
    return matchesCategory;
  });

  // Helper to generate unique sizes for a masonry-like grid
  const getCardSize = (id: number, index: number) => {
    // Width: 10-15% of screen width. 
    // In an 8-column grid, 1 col = 12.5% of the container width.
    // Height: 10-15% of screen height.
    
    // Most cards are 1 column (12.5%), some are 2 columns (25%) for chaos
    const widthOptions = [1, 1, 1, 1, 1, 2]; 
    // Heights are 12-16 spans of 1vh (12% to 16% of screen height)
    const heightOptions = [12, 13, 14, 15, 16]; 
    
    // Use id and index for deterministic randomness
    const wIdx = Math.abs((id * 13 + index) % widthOptions.length);
    const hIdx = Math.abs((id * 7 + index * 3) % heightOptions.length);
    
    return {
      cols: widthOptions[wIdx],
      rows: heightOptions[hIdx]
    };
  };

  return (
    <main className="fixed inset-0 bg-white flex" style={{ width: "100vw", height: "100vh", margin: 0, padding: 0, maxWidth: "100vw", overflow: "hidden", position: "relative" }}>
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div
        className="transition-all duration-300 overflow-hidden relative flex flex-col"
        style={{
          marginLeft: isSidebarCollapsed ? '4rem' : '16rem',
          width: isSidebarCollapsed ? 'calc(100vw - 4rem)' : 'calc(100vw - 16rem)',
          minWidth: 0,
          height: '100vh',
          pointerEvents: !isSidebarCollapsed ? 'none' : 'auto',
          position: 'relative',
        }}
      >
        <ScrollableGrid>
          <div className="flex flex-col w-full min-h-full bg-white px-6 md:px-8 pt-10 pb-20">
            {/* Header Title */}
            <div className="flex flex-col items-center mb-8">
              <h1 className="text-3xl md:text-4xl font-bold text-zinc-900 tracking-tight">Solutions Hub</h1>
            </div>

            {/* Natural Language Filter Header */}
            <div className="flex flex-wrap items-center justify-center gap-3 mb-10 text-base md:text-xl font-bold text-zinc-900 px-4">
              <span className="whitespace-nowrap">Show me</span>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="!bg-white border border-zinc-200 rounded-full px-4 py-2 text-zinc-900 hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-100 transition-all cursor-pointer w-auto min-w-[120px] text-left font-semibold h-auto text-sm md:text-base shadow-sm">
                  <SelectValue placeholder="all" />
                </SelectTrigger>
                <SelectContent className="!bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden min-w-[200px]">
                  {categories.map((cat, index) => (
                    <div key={cat}>
                      <SelectItem
                        value={cat}
                        className="text-zinc-900 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 cursor-pointer transition-colors text-sm py-2.5 px-4 border-none"
                      >
                        {cat}
                      </SelectItem>
                      {index < categories.length - 1 && (
                        <div className="border-b border-zinc-50" />
                      )}
                    </div>
                  ))}
                </SelectContent>
              </Select>
              <span className="whitespace-nowrap">startups, hiring in</span>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="!bg-white border border-zinc-200 rounded-full px-4 py-2 text-zinc-900 hover:border-zinc-300 focus:outline-none focus:ring-2 focus:ring-zinc-100 transition-all cursor-pointer w-auto min-w-[140px] text-left font-semibold h-auto text-sm md:text-base shadow-sm">
                  <SelectValue placeholder="any city" />
                </SelectTrigger>
                <SelectContent className="!bg-white border border-zinc-200 rounded-xl shadow-xl overflow-hidden min-w-[200px]">
                  {locations.map((loc, index) => (
                    <div key={loc}>
                      <SelectItem
                        value={loc}
                        className="text-zinc-900 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 cursor-pointer transition-colors text-sm py-2.5 px-4 border-none"
                      >
                        {loc}
                      </SelectItem>
                      {index < locations.length - 1 && (
                        <div className="border-b border-zinc-50" />
                      )}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Masonry-style 3-column Grid */}
            <div
              className="grid w-full max-w-[1400px] mx-auto"
              style={{
                gridTemplateColumns: "repeat(3, 1fr)",
                gridAutoRows: "auto",
                gap: "24px",
                alignItems: "start" 
              }}
            >
              {/* Column 1 */}
              <div className="flex flex-col gap-6">
                {filteredCards.filter((_, i) => i % 3 === 0).map((card, idx) => (
                  <SolutionCard
                    key={`col1-${card.id}`}
                    {...card}
                    cols={1}
                    rows={1} // Height is handled by content + padding in CSS columns approach usually, but here we just stack flex items
                  />
                ))}
              </div>
              
              {/* Column 2 */}
              <div className="flex flex-col gap-6">
                {filteredCards.filter((_, i) => i % 3 === 1).map((card, idx) => (
                  <SolutionCard
                    key={`col2-${card.id}`}
                    {...card}
                    cols={1}
                    rows={1}
                  />
                ))}
              </div>

              {/* Column 3 */}
              <div className="flex flex-col gap-6">
                {filteredCards.filter((_, i) => i % 3 === 2).map((card, idx) => (
                  <SolutionCard
                    key={`col3-${card.id}`}
                    {...card}
                    cols={1}
                    rows={1}
                  />
                ))}
              </div>
            </div>
          </div>
        </ScrollableGrid>
      </div>
    </main>
  );
}
