"use client";

import { useState, useRef, useEffect } from "react";
import { SearchBar } from "./SearchBar";

interface Message {
    role: "user" | "assistant";
    content: string;
}

export function ConversationView() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [input, setInput] = useState("");
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSubmit = async () => {
        if (!input.trim() || isLoading) return;

        const userMessage: Message = { role: "user", content: input };
        setMessages((prev) => [...prev, userMessage]);
        setInput("");
        setIsLoading(true);

        try {
            const response = await fetch("/api/chat", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ messages: [...messages, userMessage] }),
            });

            const data = await response.json();
            if (data.success) {
                setMessages((prev) => [...prev, { role: "assistant", content: data.message }]);
            } else {
                setMessages((prev) => [...prev, { role: "assistant", content: "Sorry, I encountered an error. Please try again." }]);
            }
        } catch (error) {
            console.error("Chat error:", error);
            setMessages((prev) => [...prev, { role: "assistant", content: "Connection error. Please check your network." }]);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex flex-col h-full bg-white relative">
            {/* Hanging Tag */}
            {messages.length > 0 && (
                <div className="absolute top-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
                    <div className="px-5 py-2 bg-white/80 backdrop-blur-md border border-zinc-200/50 rounded-full shadow-[0_2px_15px_-3px_rgba(0,0,0,0.07),0_10px_20px_-2px_rgba(0,0,0,0.04)] flex items-center gap-2.5 animate-in fade-in slide-in-from-top-4 duration-700 ease-out">
                        <div className="relative flex">
                            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            <div className="absolute inset-0 w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping opacity-75" />
                        </div>
                        <span className="text-[10px] font-semibold text-zinc-500 uppercase tracking-[0.15em]">Talking to Hayley</span>
                    </div>
                </div>
            )}

            {/* Messages Container */}
            <div className="flex-1 overflow-y-auto px-4 md:px-8 relative z-10 scrollbar-hide">
                <div className="max-w-4xl mx-auto space-y-8 py-12 pb-32">
                    {messages.length === 0 ? (
                        <div className="flex flex-col items-center justify-center min-h-[70vh] space-y-12 animate-in fade-in zoom-in duration-700">
                            {/* Animated AI Agent Logo */}
                            <div className="relative w-48 h-48 flex items-center justify-center">
                                <svg viewBox="0 0 200 200" className="w-full h-full animate-spin-slow">
                                    <defs>
                                        <radialGradient id="haley-glow" cx="50%" cy="50%" r="50%">
                                            <stop offset="0%" stopColor="#FF4D21" stopOpacity="0.1" />
                                            <stop offset="100%" stopColor="#FF4D21" stopOpacity="0" />
                                        </radialGradient>
                                    </defs>
                                    {/* Central Glow */}
                                    <circle cx="100" cy="100" r="80" fill="url(#haley-glow)" />

                                    {/* Procedural Dot Pattern */}
                                    {[...Array(6)].map((_, ringIndex) => {
                                        const radius = 30 + (ringIndex * 15);
                                        const dotCount = 12 + (ringIndex * 8);
                                        return [...Array(dotCount)].map((_, dotIndex) => {
                                            const angle = (dotIndex / dotCount) * Math.PI * 2;
                                            // Round to 2 decimal places to prevent hydration mismatch
                                            const x = parseFloat((100 + Math.cos(angle) * radius).toFixed(2));
                                            const y = parseFloat((100 + Math.sin(angle) * radius).toFixed(2));
                                            const size = 1.5 + (ringIndex * 0.5);
                                            const rotation = parseFloat(((angle * 180) / Math.PI + 45).toFixed(2));
                                            return (
                                                <rect
                                                    key={`ring-${ringIndex}-dot-${dotIndex}`}
                                                    x={x - size / 2}
                                                    y={y - size / 2}
                                                    width={size}
                                                    height={size}
                                                    fill="#FF4D21"
                                                    transform={`rotate(${rotation}, ${x}, ${y})`}
                                                    className="animate-pulse"
                                                    style={{
                                                        animationDelay: `${(ringIndex * 0.2) + (dotIndex * 0.05)}s`,
                                                        animationDuration: '3s'
                                                    }}
                                                />
                                            );
                                        });
                                    })}

                                    {/* Center Dot */}
                                    <rect
                                        x="98"
                                        y="98"
                                        width="4"
                                        height="4"
                                        fill="#FF4D21"
                                        transform="rotate(45, 100, 100)"
                                        className="animate-pulse"
                                    />
                                </svg>
                            </div>

                            {/* Greeting Text */}
                            <div className="flex flex-col items-center space-y-2 mt-8">
                                <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-teal-600 to-emerald-600 bg-clip-text text-transparent tracking-tight">
                                    Hi, I am Hayley
                                </h2>
                                <p className="text-lg text-zinc-600">Your personal healthcare assistant</p>
                            </div>

                            {/* 4 Suggestion Cards */}
                            <div className="grid grid-cols-2 gap-4 w-full max-w-3xl px-4">
                                <button
                                    onClick={() => {
                                        setInput("Help me find medical coding solutions");
                                        handleSubmit();
                                    }}
                                    className="group p-6 bg-gradient-to-br from-blue-50 to-blue-100 hover:from-blue-100 hover:to-blue-200 rounded-2xl border border-blue-200 transition-all duration-300 hover:shadow-lg hover:scale-105"
                                >
                                    <div className="flex flex-col items-start space-y-2">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-teal-500 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-sm font-semibold text-zinc-900">Medical Coding</h3>
                                        <p className="text-xs text-zinc-600 text-left">Find AI solutions for coding automation</p>
                                    </div>
                                </button>

                                <button
                                    onClick={() => {
                                        setInput("Show me clinical documentation tools");
                                        handleSubmit();
                                    }}
                                    className="group p-6 bg-gradient-to-br from-teal-50 to-teal-100 hover:from-teal-100 hover:to-teal-200 rounded-2xl border border-teal-200 transition-all duration-300 hover:shadow-lg hover:scale-105"
                                >
                                    <div className="flex flex-col items-start space-y-2">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-sm font-semibold text-zinc-900">Clinical Documentation</h3>
                                        <p className="text-xs text-zinc-600 text-left">Streamline your documentation process</p>
                                    </div>
                                </button>

                                <button
                                    onClick={() => {
                                        setInput("Help with revenue cycle management");
                                        handleSubmit();
                                    }}
                                    className="group p-6 bg-gradient-to-br from-emerald-50 to-emerald-100 hover:from-emerald-100 hover:to-emerald-200 rounded-2xl border border-emerald-200 transition-all duration-300 hover:shadow-lg hover:scale-105"
                                >
                                    <div className="flex flex-col items-start space-y-2">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-sm font-semibold text-zinc-900">Revenue Cycle</h3>
                                        <p className="text-xs text-zinc-600 text-left">Optimize your revenue management</p>
                                    </div>
                                </button>

                                <button
                                    onClick={() => {
                                        setInput("Find compliance and auditing solutions");
                                        handleSubmit();
                                    }}
                                    className="group p-6 bg-gradient-to-br from-purple-50 to-purple-100 hover:from-purple-100 hover:to-purple-200 rounded-2xl border border-purple-200 transition-all duration-300 hover:shadow-lg hover:scale-105"
                                >
                                    <div className="flex flex-col items-start space-y-2">
                                        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
                                            <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                                            </svg>
                                        </div>
                                        <h3 className="text-sm font-semibold text-zinc-900">Compliance & Auditing</h3>
                                        <p className="text-xs text-zinc-600 text-left">Ensure regulatory compliance</p>
                                    </div>
                                </button>
                            </div>
                        </div>
                    ) : (
                        <>
                            {messages.map((m, i) => (
                                <div
                                    key={i}
                                    className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                                >
                                    <div
                                        className={`max-w-[85%] px-5 py-3.5 rounded-2xl ${m.role === "user"
                                            ? "bg-zinc-100 text-zinc-900"
                                            : "bg-white border border-zinc-100 text-zinc-800 shadow-sm"
                                            }`}
                                    >
                                        <div className="text-[15px] leading-relaxed whitespace-pre-wrap">{m.content}</div>
                                    </div>
                                </div>
                            ))}
                            {isLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white border border-zinc-100 p-4 rounded-2xl shadow-sm">
                                        <div className="flex gap-1.5">
                                            <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce" />
                                            <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.2s]" />
                                            <div className="w-1.5 h-1.5 bg-zinc-300 rounded-full animate-bounce [animation-delay:0.4s]" />
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                    <div ref={messagesEndRef} />
                </div>
            </div>

            {/* Persistent Input Area */}
            <div className="absolute bottom-8 left-0 right-0 px-4 md:px-8 z-20">
                <div className="max-w-4xl mx-auto">
                    <SearchBar
                        value={input}
                        onChange={setInput}
                        onSubmit={handleSubmit}
                    />
                </div>
            </div>
        </div>
    );
}
