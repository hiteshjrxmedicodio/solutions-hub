import { useRef, useEffect } from "react";
import { Message } from "./types";

interface MessageListProps {
    messages: Message[];
    userId: string | undefined | null;
}

export function MessageList({ messages, userId }: MessageListProps) {
    const messagesEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (messagesEndRef.current) {
            messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages]);

    return (
        <>
            <div className="relative flex items-center py-4">
                <div className="flex-grow border-t border-zinc-200"></div>
                <span className="flex-shrink-0 mx-4 text-zinc-400 text-xs font-medium uppercase tracking-widest">Messages</span>
                <div className="flex-grow border-t border-zinc-200"></div>
            </div>

            {messages.map((message) => {
                const isSent = message.senderId === userId;
                return (
                    <div
                        key={message.id}
                        className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className={`flex flex-col ${isSent ? 'items-end' : 'items-start'} max-w-[75%]`}>
                            <div
                                className={`rounded-2xl px-5 py-3.5 shadow-sm text-sm leading-relaxed whitespace-pre-wrap ${isSent
                                    ? 'bg-white text-zinc-900 border border-zinc-200 rounded-br-none'
                                    : 'bg-white text-zinc-800 border border-zinc-100 rounded-bl-none'
                                    }`}
                            >
                                {message.content}
                            </div>
                            <span className="text-[10px] text-zinc-400 mt-1.5 px-1">
                                {new Date(message.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </span>
                        </div>
                    </div>
                );
            })}
            <div ref={messagesEndRef} />
        </>
    );
}
