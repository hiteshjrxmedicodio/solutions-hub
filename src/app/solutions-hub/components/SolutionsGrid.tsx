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

  // Helper to generate unique widths for a 6-column grid (total 6 per row)
  const getUniqueWidths = (count: number, rowIdx: number): number[] => {
    if (count === 3) {
      if (rowIdx % 3 === 0) return [3, 1, 2];
      if (rowIdx % 3 === 1) return [2, 2, 2];
      return [2, 1, 3];
    }
    if (count === 2) return [3, 3];
    if (count === 1) return [6];
    return Array(count).fill(Math.floor(6 / count));
  };

  // Helper to generate unique heights (rows span in grid)
  const getUniqueHeights = (count: number, rowIdx: number): number[] => {
    const heights: number[] = [];
    const baseHeight = 13;
    for (let i = 0; i < count; i++) {
      let h = baseHeight + (rowIdx % 2); // Simpler variance
      heights.push(Math.round(h));
    }
    return heights;
  };

  // Group cards into rows
  const filteredRows: Array<{ cards: CardData[]; widths: number[]; heights: number[] }> = [];
  let currentCardIdx = 0;
  let rowIdx = 0;

  while (currentCardIdx < filteredCards.length) {
    const count = 3;
    const rowCards = filteredCards.slice(currentCardIdx, currentCardIdx + count);
    if (rowCards.length === 0) break;

    filteredRows.push({
      cards: rowCards,
      widths: getUniqueWidths(rowCards.length, rowIdx),
      heights: getUniqueHeights(rowCards.length, rowIdx),
    });

    currentCardIdx += count;
    rowIdx++;
  }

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
          <div className="flex flex-col w-full min-h-full bg-white px-12 pt-12 pb-20">
            {/* Header Title */}
            <div className="flex flex-col items-center mb-10">
              <h1 className="text-5xl font-bold text-zinc-900 tracking-tight">Solution Hub</h1>
            </div>

            {/* Natural Language Filter Header */}
            <div className="flex items-center justify-center gap-4 mb-14 text-xl font-bold text-zinc-900">
              <span className="whitespace-nowrap">Show me</span>
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="!bg-white border-2 border-blue-400 rounded-lg px-4 py-3 text-zinc-900 hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer w-auto min-w-[180px] text-left font-normal h-auto text-base data-[placeholder]:text-zinc-400">
                  <SelectValue placeholder="all" />
                </SelectTrigger>
                <SelectContent className="!bg-white border border-zinc-200 rounded-lg shadow-xl overflow-hidden">
                  {categories.map((cat, index) => (
                    <div key={cat}>
                      <SelectItem
                        value={cat}
                        className="text-zinc-900 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 cursor-pointer transition-colors text-base py-3 px-4 border-none"
                      >
                        {cat}
                      </SelectItem>
                      {index < categories.length - 1 && (
                        <div className="border-b border-zinc-100" />
                      )}
                    </div>
                  ))}
                </SelectContent>
              </Select>
              <span className="whitespace-nowrap">solutions, in</span>
              <Select value={selectedLocation} onValueChange={setSelectedLocation}>
                <SelectTrigger className="!bg-white border-2 border-blue-400 rounded-lg px-4 py-3 text-zinc-900 hover:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all cursor-pointer w-auto min-w-[180px] text-left font-normal h-auto text-base data-[placeholder]:text-zinc-400">
                  <SelectValue placeholder="any city" />
                </SelectTrigger>
                <SelectContent className="!bg-white border border-zinc-200 rounded-lg shadow-xl overflow-hidden">
                  {locations.map((loc, index) => (
                    <div key={loc}>
                      <SelectItem
                        value={loc}
                        className="text-zinc-900 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 cursor-pointer transition-colors text-base py-3 px-4 border-none"
                      >
                        {loc}
                      </SelectItem>
                      {index < locations.length - 1 && (
                        <div className="border-b border-zinc-100" />
                      )}
                    </div>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Robust 6-column Grid */}
            <div
              className="grid transition-all duration-300 max-w-7xl mx-auto w-full"
              style={{
                gridTemplateColumns: "repeat(6, 1fr)",
                gridAutoRows: "12px",
                gridAutoFlow: "row dense",
                gap: "32px",
                boxSizing: "border-box",
                padding: "4px",
              }}
            >
              {filteredRows.map((row) => {
                const elements: React.ReactNode[] = [];

                row.cards.forEach((card, cIdx) => {
                  elements.push(
                    <SolutionCard
                      key={`card-${card.id}`}
                      id={card.id}
                      title={card.title}
                      description={card.description}
                      category={card.category}
                      cols={row.widths[cIdx]}
                      rows={row.heights[cIdx]}
                      isBlank={false}
                      userId={card.userId}
                    />
                  );
                });

                return elements;
              })}
            </div>
          </div>
        </ScrollableGrid>
      </div>
    </main>
  );
}
