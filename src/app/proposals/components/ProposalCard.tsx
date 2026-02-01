import Link from "next/link";
import { Proposal } from "./types";
import { formatDate } from "./utils";

interface ProposalCardProps {
    selectedProposal: Proposal;
    effectiveRole: string | undefined | null;
}

export function ProposalCard({ selectedProposal, effectiveRole }: ProposalCardProps) {
    return (
        <div className="flex justify-center mb-8">
            <div className="w-full bg-white rounded-[2rem] border border-zinc-200/50 shadow-[0_20px_50px_rgba(0,0,0,0.04)] overflow-hidden relative">
                {/* Decorative background element */}
                <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-bl from-blue-50/50 to-transparent -mr-32 -mt-32 rounded-full blur-3xl opacity-60" />

                <div className="relative p-8 md:p-12">
                    <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-8 mb-10">
                        <div>
                            <div className="flex items-center gap-3 mb-4">
                                <span className="px-3 py-1 rounded-full bg-zinc-900 text-white text-[10px] font-black uppercase tracking-[0.2em]">
                                    Official Proposal
                                </span>
                                <span className="text-zinc-400 text-xs font-medium">
                                    Submitted {formatDate(selectedProposal.submittedAt)}
                                </span>
                            </div>
                            <h2 className="text-4xl font-black text-zinc-900 tracking-tightest mb-2 leading-tight">
                                {effectiveRole === "vendor" ? "Your Project Proposal" : selectedProposal.listingTitle}
                            </h2>
                            <div className="flex items-center gap-2 text-sm">
                                <span className="text-zinc-500">Prepared for</span>
                                <Link href={`/listings/${selectedProposal.listingId}`} className="font-bold text-blue-600 hover:text-blue-700 transition-colors flex items-center gap-1 group">
                                    {selectedProposal.listingTitle}
                                    <svg className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" />
                                    </svg>
                                </Link>
                            </div>
                        </div>
                    </div>

                    <div className="bg-zinc-50/50 rounded-3xl p-8 border border-zinc-100 mb-10">
                        <div className="text-xs font-black text-zinc-400 uppercase tracking-widest mb-4">Executive Summary</div>
                        <div className="prose prose-zinc max-w-none text-zinc-700">
                            <p className="whitespace-pre-wrap leading-relaxed text-lg font-medium italic text-zinc-600/90 border-l-4 border-blue-500/20 pl-6">
                                {selectedProposal.proposalText}
                            </p>
                        </div>
                    </div>

                    {selectedProposal.proposedTimeline && (
                        <div className="flex flex-wrap items-center gap-6 pt-10 border-t border-zinc-100">
                            <div className="flex items-center gap-3 px-5 py-3 bg-zinc-50 rounded-2xl border border-zinc-100 shadow-sm">
                                <div className="p-2 bg-white rounded-lg shadow-sm">
                                    <svg className="w-4 h-4 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                    </svg>
                                </div>
                                <div>
                                    <p className="text-[10px] font-black text-zinc-400 uppercase tracking-widest mb-0.5">Timeline</p>
                                    <p className="text-xl font-black text-zinc-900 leading-none">{selectedProposal.proposedTimeline}</p>
                                </div>
                            </div>

                            {effectiveRole !== "vendor" && (
                                <div className="flex-1 flex justify-end">
                                    <Link
                                        href={`/vendor/${selectedProposal.vendorUserId}`}
                                        className="px-4 py-2 bg-gradient-to-r from-blue-600 to-teal-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:shadow-md transition-all active:scale-95 shadow-sm"
                                    >
                                        Vendor Profile
                                    </Link>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
