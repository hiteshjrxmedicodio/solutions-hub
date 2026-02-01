"use client";

import { ArrowUp } from "lucide-react";

export function SearchBar() {
    return (
        <div className="w-full relative group">
            <div className="relative flex items-center w-full bg-[#f4f4f4] rounded-[32px] p-2 shadow-sm border border-transparent hover:border-gray-200 hover:shadow-md transition-all duration-200">
                <input
                    type="text"
                    placeholder="Ask anything"
                    className="flex-1 bg-transparent border-none outline-none text-gray-900 text-lg placeholder:text-gray-500 px-4 py-2 ml-2"
                />

                {/* Gradient Arrow Button */}
                <button
                    className="p-2.5 rounded-full bg-gradient-to-r from-blue-600 to-teal-600 text-white hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center shadow-sm cursor-pointer"
                    aria-label="Send"
                >
                    <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
                </button>
            </div>
        </div>
    );
}
