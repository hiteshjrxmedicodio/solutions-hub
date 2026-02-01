"use client";

import { useState } from "react";
import { Sidebar } from "@/components/Sidebar";
import { ConversationView } from "../solutions-hub/components/ConversationView";

export default function SolutionAgentPage() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);
    const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);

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
                className="transition-all duration-300 overflow-hidden relative flex flex-col bg-white"
                style={{
                    marginLeft: isSidebarCollapsed ? '4rem' : '16rem',
                    width: isSidebarCollapsed ? 'calc(100vw - 4rem)' : 'calc(100vw - 16rem)',
                    minWidth: 0,
                    height: '100vh',
                    pointerEvents: !isSidebarCollapsed ? 'none' : 'auto',
                    position: 'relative',
                }}
            >
                <div className="flex-1 w-full h-full">
                    <ConversationView />
                </div>
            </div>
        </main>
    );
}
