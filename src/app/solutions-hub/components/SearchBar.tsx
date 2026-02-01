"use client";

import { ArrowUp, Filter, X } from "lucide-react";
import { useState, useRef, useEffect } from "react";

interface SearchBarProps {
    value?: string;
    onChange?: (value: string) => void;
    onSubmit?: () => void;
}

const AVAILABLE_TAGS = [
    "Medical Coding",
    "Clinical Documentation",
    "Revenue Cycle",
    "Compliance",
    "Auditing",
    "Workflow Automation"
];

export function SearchBar({ value, onChange, onSubmit }: SearchBarProps) {
    const [isFilterOpen, setIsFilterOpen] = useState(false);
    const [selectedTags, setSelectedTags] = useState<string[]>([]);
    const [filterSearch, setFilterSearch] = useState("");
    const containerRef = useRef<HTMLDivElement>(null);

    // Close filters when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
                setIsFilterOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    const toggleTag = (tag: string) => {
        if (selectedTags.includes(tag)) {
            setSelectedTags(selectedTags.filter(t => t !== tag));
        } else {
            setSelectedTags([...selectedTags, tag]);
        }
    };

    const removeTag = (tagToRemove: string) => {
        setSelectedTags(selectedTags.filter(tag => tag !== tagToRemove));
    };

    return (
        <div
            ref={containerRef}
            className="w-full relative group z-50"
        >
            <div className={`relative flex flex-col w-full bg-white transition-all duration-300 shadow-lg border border-gray-200 hover:shadow-xl ${isFilterOpen ? 'rounded-[24px]' : 'rounded-[32px]'}`}>

                {/* Main Input Area */}
                <div className="flex items-center w-full p-2">
                    {/* Filter Toggle */}
                    <button
                        onClick={() => setIsFilterOpen(!isFilterOpen)}
                        className={`p-2.5 rounded-full hover:bg-gray-100 transition-colors text-gray-600 mr-2 ${isFilterOpen ? 'bg-gray-100 text-blue-600' : ''}`}
                        aria-label="Filter"
                    >
                        <Filter className="w-5 h-5" strokeWidth={2} />
                    </button>

                    {/* Chips & Input Container */}
                    <div className="flex-1 flex items-center flex-wrap gap-2 min-w-0">
                        {selectedTags.map(tag => (
                            <span
                                key={tag}
                                className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 text-blue-700 rounded-full text-sm font-medium whitespace-nowrap"
                            >
                                {tag}
                                <button
                                    onClick={() => removeTag(tag)}
                                    className="hover:bg-blue-200 rounded-full p-0.5 transition-colors"
                                >
                                    <X className="w-3.5 h-3.5" />
                                </button>
                            </span>
                        ))}
                        <input
                            type="text"
                            placeholder={selectedTags.length > 0 ? "" : "What are you looking for?"}
                            className="flex-1 min-w-[120px] bg-transparent border-none outline-none text-gray-900 text-lg placeholder:text-gray-500 py-1"
                            value={value}
                            onChange={(e) => onChange?.(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && onSubmit?.()}
                        />
                    </div>

                    {/* Search Button */}
                    <button
                        className="p-2.5 ml-2 rounded-full bg-gradient-to-r from-blue-600 to-teal-600 text-white hover:opacity-90 transition-opacity disabled:opacity-50 flex-shrink-0 cursor-pointer shadow-sm"
                        aria-label="Search"
                        onClick={onSubmit}
                    >
                        <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
                    </button>
                </div>

                {/* Expanded Filter Options */}
                {isFilterOpen && (
                    <div className="px-4 pb-4 pt-2 border-t border-gray-100 animate-in fade-in slide-in-from-top-2 duration-200">
                        <div className="space-y-3">
                            <div>
                                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2.5">
                                    Filter
                                </h3>
                                {/* Filter Search Input */}
                                <div className="mb-3">
                                    <input
                                        type="text"
                                        placeholder="Type to find filters..."
                                        className="w-full bg-gray-50 border border-gray-200 rounded-lg px-3 py-2 text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all"
                                        value={filterSearch}
                                        onChange={(e) => setFilterSearch(e.target.value)}
                                        onClick={(e) => e.stopPropagation()}
                                    />
                                </div>
                                <div className="flex flex-wrap gap-2 max-h-[200px] overflow-y-auto">
                                    {AVAILABLE_TAGS
                                        .filter(tag => tag.toLowerCase().includes(filterSearch.toLowerCase()))
                                        .map(tag => {
                                            const isSelected = selectedTags.includes(tag);
                                            return (
                                                <button
                                                    key={tag}
                                                    onClick={() => toggleTag(tag)}
                                                    className={`px-3.5 py-1.5 rounded-full text-sm font-medium transition-all duration-200 border ${isSelected
                                                            ? 'bg-blue-600 border-blue-600 text-white shadow-sm'
                                                            : 'bg-white border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50'
                                                        }`}
                                                >
                                                    {tag}
                                                </button>
                                            );
                                        })}
                                    {AVAILABLE_TAGS.filter(tag => tag.toLowerCase().includes(filterSearch.toLowerCase())).length === 0 && (
                                        <p className="text-sm text-gray-500 italic w-full py-1">No matching filters</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {/* Visual backdrop when filters are open (optional, but nice) */}
            {isFilterOpen && (
                <div
                    className="fixed inset-0 z-[-1]"
                    onClick={() => setIsFilterOpen(false)}
                />
            )}
        </div>
    );
}
