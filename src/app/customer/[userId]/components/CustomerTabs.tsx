"use client";

interface CustomerTabsProps {
    activeTab: string;
    onTabChange: (tab: string) => void;
}

export function CustomerTabs({
    activeTab,
    onTabChange,
}: CustomerTabsProps) {
    return (
        <div className="flex justify-center border-b border-zinc-200 mb-8 overflow-x-auto">
            <div className="flex items-center gap-12 px-6">
                <button
                    onClick={() => onTabChange("overview")}
                    className={`py-4 px-2 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${activeTab === "overview"
                            ? "text-blue-600 border-blue-600"
                            : "text-zinc-500 border-transparent hover:text-zinc-800"
                        }`}
                >
                    Profile
                </button>
                <button
                    onClick={() => onTabChange("requirements")}
                    className={`py-4 px-2 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${activeTab === "requirements"
                            ? "text-blue-600 border-blue-600"
                            : "text-zinc-500 border-transparent hover:text-zinc-800"
                        }`}
                >
                    Requirements
                </button>
                <button
                    onClick={() => onTabChange("contact")}
                    className={`py-4 px-2 text-sm font-semibold border-b-2 transition-all whitespace-nowrap ${activeTab === "contact"
                            ? "text-blue-600 border-blue-600"
                            : "text-zinc-500 border-transparent hover:text-zinc-800"
                        }`}
                >
                    Contact
                </button>
            </div>
        </div>
    );
}
