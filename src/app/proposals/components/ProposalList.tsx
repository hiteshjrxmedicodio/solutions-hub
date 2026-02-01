import Link from "next/link";
import { Proposal } from "./types";

interface ProposalListProps {
    proposals: Proposal[];
    selectedProposal: Proposal | null;
    onSelectProposal: (proposal: Proposal) => void;
    effectiveRole: string | undefined | null;
    formatDate: (date: string) => string;
}

export function ProposalList({
    proposals,
    selectedProposal,
    onSelectProposal,
    effectiveRole,
    formatDate,
}: ProposalListProps) {
    if (proposals.length === 0) {
        return (
            <div className="p-12 text-center">
                <div className="w-20 h-20 bg-gradient-to-br from-blue-50 to-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <svg
                        className="w-10 h-10 text-blue-500"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                    </svg>
                </div>
                <h3 className="text-lg font-semibold text-zinc-900 mb-2">No proposals yet</h3>
                <p className="text-sm text-zinc-500 mb-6 max-w-xs mx-auto">
                    Create a project request to start receiving proposals from vendors
                </p>
                <Link
                    href="/listings"
                    className="inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-lg text-sm font-medium hover:from-blue-700 hover:to-teal-700 transition-all shadow-sm hover:shadow-md"
                >
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                    </svg>
                    Create Request
                </Link>
            </div>
        );
    }

    return (
        <div className="space-y-1 px-3 py-4">
            {proposals.map((proposal) => {
                const isSelected = selectedProposal?._id === proposal._id;
                const status = proposal.status || "pending";

                return (
                    <button
                        key={proposal._id}
                        onClick={() => onSelectProposal(proposal)}
                        className={`w-full group text-left transition-all duration-300 rounded-xl mb-1 ${isSelected
                            ? "bg-white shadow-md border-zinc-200 ring-1 ring-black/5"
                            : "hover:bg-zinc-100/70 border-transparent"
                            } border p-4 relative overflow-hidden`}
                    >
                        {/* Status Indicator Bar */}
                        {isSelected && (
                            <div className="absolute left-0 top-0 bottom-0 w-1 bg-gradient-to-b from-blue-600 to-teal-500" />
                        )}

                        <div className="flex justify-between items-start mb-2">
                            <div className="flex-1 min-w-0">
                                <h3 className={`font-bold text-sm tracking-tight truncate ${isSelected ? "text-zinc-900" : "text-zinc-700 group-hover:text-zinc-900"
                                    }`}>
                                    {effectiveRole === "vendor" ? proposal.listingTitle : proposal.vendorName}
                                </h3>
                                <p className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider mt-0.5 truncate">
                                    {effectiveRole === "vendor" ? "Project Proposal" : proposal.listingTitle}
                                </p>
                            </div>

                            {/* Status Badge */}
                            <span className={`flex-shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-tight ${status === "accepted"
                                ? "bg-emerald-100 text-emerald-700"
                                : status === "pending"
                                    ? "bg-amber-100 text-amber-700"
                                    : "bg-zinc-100 text-zinc-600"
                                }`}>
                                {status}
                            </span>
                        </div>

                        <p className={`text-xs leading-relaxed line-clamp-2 mb-3 font-normal ${isSelected ? "text-zinc-600" : "text-zinc-500/90"
                            }`}>
                            {proposal.proposalText}
                        </p>

                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <div className="w-5 h-5 rounded-full bg-gradient-to-br from-blue-50 to-zinc-100 border border-zinc-200 flex items-center justify-center text-[10px] font-black tracking-tighter text-blue-600/80 uppercase">
                                    {(effectiveRole === "vendor" ? proposal.listingTitle : proposal.vendorName).charAt(0)}
                                </div>
                                <span className="text-[11px] font-medium text-zinc-400">
                                    {formatDate(proposal.submittedAt)}
                                </span>
                            </div>

                            {proposal.proposedPrice && (
                                <span className="text-xs font-bold text-zinc-900">
                                    {(() => {
                                        const price = proposal.proposedPrice;
                                        const num = Number(price.replace(/[^0-9.-]+/g, ""));
                                        return isNaN(num) || !price ? price : `$${num.toLocaleString()}`;
                                    })()}
                                </span>
                            )}
                        </div>
                    </button>
                );
            })}
        </div>
    );
}
