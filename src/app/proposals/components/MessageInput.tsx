import React from "react";
import { ArrowUp } from "lucide-react";

interface MessageInputProps {
    messageText: string;
    setMessageText: (text: string) => void;
    handleSendMessage: (e: React.FormEvent) => void;
    sendingMessage: boolean;
}

export function MessageInput({
    messageText,
    setMessageText,
    handleSendMessage,
    sendingMessage,
}: MessageInputProps) {
    return (
        <div className="p-4 md:p-6 bg-transparent">
            <form onSubmit={handleSendMessage} className="max-w-4xl mx-auto">
                <div className="relative flex items-end gap-2 bg-white rounded-3xl border border-zinc-200 shadow-lg shadow-zinc-200/50 p-2 pl-4 focus-within:border-zinc-300 focus-within:ring-4 focus-within:ring-zinc-100 transition-all">
                    <textarea
                        value={messageText}
                        onChange={(e) => setMessageText(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                e.preventDefault();
                                handleSendMessage(e);
                            }
                        }}
                        placeholder="Type a message..."
                        rows={1}
                        maxLength={5000}
                        className="flex-1 py-3 bg-transparent border-0 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none resize-none max-h-32"
                        disabled={sendingMessage}
                        style={{ minHeight: '44px' }}
                        onInput={(e) => {
                            const target = e.target as HTMLTextAreaElement;
                            target.style.height = 'auto';
                            target.style.height = `${Math.min(target.scrollHeight, 128)}px`;
                        }}
                    />
                    <button
                        type="submit"
                        disabled={!messageText.trim() || sendingMessage}
                        className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-full hover:opacity-90 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed mb-1 shadow-sm"
                    >
                        {sendingMessage ? (
                            <svg className="animate-spin h-4 w-4" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (
                            <ArrowUp className="w-5 h-5" strokeWidth={2.5} />
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
}
