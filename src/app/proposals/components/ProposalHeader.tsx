import Link from "next/link";
import { Proposal } from "./types";
import { getStatusBadgeClass } from "./utils";

interface ProposalHeaderProps {
    selectedProposal: Proposal;
    effectiveRole: string | undefined | null;
}

export function ProposalHeader({ selectedProposal, effectiveRole }: ProposalHeaderProps) {
    return (
        <div className="bg-white/80 backdrop-blur-md border-b border-zinc-200/60 px-8 py-5 flex items-center justify-between shrink-0 z-10 w-full shadow-[0_1px_3px_rgba(0,0,0,0.02)]">
            <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-zinc-50 to-zinc-100 flex items-center justify-center border border-zinc-200 text-zinc-800 font-black text-xl shadow-inner uppercase tracking-tighter">
                    {effectiveRole === "vendor"
                        ? (selectedProposal.listingTitle.charAt(0) || "C")
                        : (selectedProposal.vendorName.charAt(0) || "V")}
                </div>
                <div>
                    <h2 className="text-lg font-black text-zinc-900 leading-none mb-1">
                        {effectiveRole === "vendor" ? selectedProposal.listingTitle : selectedProposal.vendorName}
                    </h2>
                    <div className="flex items-center gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                        <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-widest">
                            {effectiveRole === "vendor" ? "Client Inquiry" : "Vendor Proposal"}
                        </p>
                    </div>
                </div>
            </div>

            <div className="flex items-center gap-4">
                {effectiveRole !== "vendor" && (
                    <Link
                        href={`/vendor/${selectedProposal.vendorUserId}`}
                        className="px-4 py-1.5 bg-gradient-to-r from-blue-600 to-teal-500 text-white rounded-lg text-[10px] font-black uppercase tracking-widest hover:shadow-md transition-all active:scale-95 shadow-sm"
                    >
                        View Profile
                    </Link>
                )}
                <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-2 flex items-center gap-2 ${getStatusBadgeClass(selectedProposal.status)}`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${selectedProposal.status === 'accepted' ? 'bg-emerald-500' :
                        selectedProposal.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                        }`} />
                    {selectedProposal.status}
                </span>
            </div>
        </div>
    );
}
