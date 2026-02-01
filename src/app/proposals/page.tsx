"use client";

import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useUserData } from "@/contexts/UserContext";
import { OnboardingGuard } from "@/components/OnboardingGuard";
import { Sidebar } from "@/components/Sidebar";
import { Proposal, Message } from "./components/types";
import { ProposalList } from "./components/ProposalList";
import { ProposalHeader } from "./components/ProposalHeader";
import { ProposalCard } from "./components/ProposalCard";
import { MessageList } from "./components/MessageList";
import { MessageInput } from "./components/MessageInput";
import { EmptySelectedState } from "./components/EmptySelectedState";
import { formatDate } from "./components/utils";

function ProposalsContent() {
  const { user, isLoaded } = useUser();
  const { userData, isLoading: isLoadingUserData, actingAs } = useUserData();
  const router = useRouter();
  const [proposals, setProposals] = useState<Proposal[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [selectedProposal, setSelectedProposal] = useState<Proposal | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [messageText, setMessageText] = useState("");
  const [sendingMessage, setSendingMessage] = useState(false);
  const messagesContainerRef = useRef<HTMLDivElement>(null);

  const userRole = userData?.role;
  const userEmail = user?.emailAddresses[0]?.emailAddress || "";
  const isSuperAdmin = userEmail === "hitesh.ms24@gmail.com" || userRole === "superadmin";
  // Use actingAs role if set, otherwise use actual role
  const effectiveRole = actingAs || userRole;

  // No redirect - vendors can now see their proposals

  useEffect(() => {
    async function fetchProposals() {
      if (!user?.id) return;

      try {
        setLoading(true);

        // Determine vendor userId (for superadmin acting as vendor, use seed-medicodio)
        const vendorUserId = (isSuperAdmin && effectiveRole === "vendor")
          ? "seed-medicodio"
          : (effectiveRole === "vendor" ? user.id : null);

        let endpoint: string;
        if (effectiveRole === "vendor") {
          // For vendors: fetch all listings to find their proposals
          endpoint = isSuperAdmin ? '/api/listings?status=all' : '/api/listings?status=all';
        } else {
          // For customers: fetch only their listings
          endpoint = isSuperAdmin
            ? '/api/listings?status=all'
            : `/api/listings?userId=${user.id}`;
        }

        const response = await fetch(endpoint);
        if (!response.ok) {
          throw new Error("Failed to fetch listings");
        }
        const data = await response.json();

        if (data.success && data.data) {
          // Extract proposals from listings
          const allProposals: Proposal[] = [];
          data.data.forEach((listing: any) => {
            if (listing.proposals && listing.proposals.length > 0) {
              listing.proposals.forEach((proposal: any) => {
                // For vendors: only show their own proposals
                // For customers: show all proposals for their listings
                if (effectiveRole === "vendor") {
                  if (proposal.vendorUserId === vendorUserId) {
                    allProposals.push({
                      _id: `${listing._id}-${proposal.vendorUserId}`,
                      listingId: listing._id,
                      listingTitle: listing.title,
                      listingUserId: listing.userId,
                      vendorUserId: proposal.vendorUserId,
                      vendorName: proposal.vendorName,
                      proposalText: proposal.proposalText,
                      proposedPrice: proposal.proposedPrice,
                      proposedTimeline: proposal.proposedTimeline,
                      status: proposal.status || "pending",
                      submittedAt: proposal.submittedAt,
                      listingStatus: listing.status,
                    });
                  }
                } else {
                  // Customer perspective: show all proposals for their listings
                  if (listing.userId === user.id || (isSuperAdmin && effectiveRole === "customer")) {
                    allProposals.push({
                      _id: `${listing._id}-${proposal.vendorUserId}`,
                      listingId: listing._id,
                      listingTitle: listing.title,
                      listingUserId: listing.userId,
                      vendorUserId: proposal.vendorUserId,
                      vendorName: proposal.vendorName,
                      proposalText: proposal.proposalText,
                      proposedPrice: proposal.proposedPrice,
                      proposedTimeline: proposal.proposedTimeline,
                      status: proposal.status || "pending",
                      submittedAt: proposal.submittedAt,
                      listingStatus: listing.status,
                    });
                  }
                }
              });
            }
          });

          // Sort by most recent first
          allProposals.sort((a, b) => {
            const dateA = new Date(a.submittedAt).getTime();
            const dateB = new Date(b.submittedAt).getTime();
            return dateB - dateA;
          });

          setProposals(allProposals);

          // Auto-select first proposal if available and none is selected
          if (allProposals.length > 0) {
            setSelectedProposal((prev) => prev || allProposals[0]);
          }
        } else {
          setProposals([]);
        }
      } catch (err) {
        console.error("Error fetching proposals:", err);
        setError(err instanceof Error ? err.message : "Failed to load proposals");
      } finally {
        setLoading(false);
      }
    }

    if (isLoaded && !isLoadingUserData && user?.id) {
      fetchProposals();
    }
  }, [isLoaded, isLoadingUserData, user?.id, isSuperAdmin, effectiveRole]);

  // No filtering - show all proposals
  const filteredProposals = proposals;

  // Fetch messages when proposal is selected
  useEffect(() => {
    async function fetchMessages() {
      if (!selectedProposal || !user?.id) return;

      try {
        const proposalId = encodeURIComponent(selectedProposal._id);
        const response = await fetch(`/api/proposals/${proposalId}/messages`);
        if (!response.ok) throw new Error("Failed to fetch messages");
        const data = await response.json();
        if (data.success) {
          setMessages(data.messages || []);
        }
      } catch (err) {
        console.error("Error fetching messages:", err);
      }
    }

    fetchMessages();
  }, [selectedProposal?._id, user?.id]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim() || !selectedProposal || sendingMessage) return;
    if (messageText.length > 5000) {
      alert("Message is too long. Please keep it under 5000 characters.");
      return;
    }

    setSendingMessage(true);
    try {
      const proposalId = encodeURIComponent(selectedProposal._id);
      const response = await fetch(`/api/proposals/${proposalId}/messages`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: messageText.trim(),
          listingId: selectedProposal.listingId,
          vendorUserId: selectedProposal.vendorUserId,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setMessages((prev) => [...prev, data.message]);
        setMessageText("");
      } else {
        alert("Failed to send message: " + (data.error || "Unknown error"));
      }
    } catch (err) {
      console.error("Error sending message:", err);
      alert("Failed to send message. Please try again.");
    } finally {
      setSendingMessage(false);
    }
  };

  if (!isLoaded || isLoadingUserData) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-zinc-600">Loading...</p>
        </div>
      </div>
    );
  }

  // If vendor, don't render (will redirect)
  if (effectiveRole === "vendor" && !isSuperAdmin) {
    return null;
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-white flex overflow-hidden">
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <div className={`flex-1 transition-all duration-300 overflow-y-auto h-screen ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"} flex items-center justify-center`}>
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-2 border-zinc-300 border-t-zinc-900 mx-auto mb-4"></div>
            <p className="text-zinc-600">Loading proposals...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white flex overflow-hidden">
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <div className={`flex-1 transition-all duration-300 overflow-y-auto h-screen ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"} flex items-center justify-center`}>
          <div className="text-red-600">Error: {error}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex overflow-hidden">
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className={`flex-1 transition-all duration-300 overflow-hidden h-screen ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"} flex flex-col bg-zinc-50`}>
        {/* Two Column Layout */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Sidebar - Proposals List */}
          <div className="w-[400px] flex flex-col border-r border-zinc-200 bg-white shadow-[1px_0_10px_rgba(0,0,0,0.02)] z-10">
            {/* Header - Width of Sidebar */}
            <div className="bg-white/80 backdrop-blur-md px-6 py-8 flex-shrink-0 border-b border-zinc-100">
              <div className="flex items-center justify-between mb-6">
                <h1 className="text-2xl font-black text-zinc-900 tracking-tight">Proposals</h1>
                <div className="flex gap-2">
                  <button className="p-2 hover:bg-zinc-100 rounded-lg transition-colors text-zinc-500">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 5v.01M12 12v.01M12 19v.01M12 6a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2zm0 7a1 1 0 110-2 1 1 0 010 2z" />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Search Placeholder */}
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <svg className="w-4 h-4 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <input
                  type="text"
                  placeholder="Search proposals..."
                  className="w-full pl-10 pr-4 py-2 bg-zinc-100/50 border border-transparent focus:bg-white focus:border-blue-500/30 focus:ring-4 focus:ring-blue-500/5 transition-all rounded-xl text-sm outline-none placeholder:text-zinc-400"
                  disabled
                />
              </div>
            </div>

            {/* Proposals List */}
            <div className="flex-1 overflow-y-auto">
              <ProposalList
                proposals={filteredProposals}
                selectedProposal={selectedProposal}
                onSelectProposal={setSelectedProposal}
                effectiveRole={effectiveRole}
                formatDate={formatDate}
              />
            </div>
          </div>

          {/* Right Side - Conversational Interface */}
          <div className="flex-1 flex flex-col bg-zinc-50 overflow-hidden relative">
            {selectedProposal ? (
              <div className="flex flex-col h-full w-full">
                {/* Context Bar */}
                <ProposalHeader
                  selectedProposal={selectedProposal}
                  effectiveRole={effectiveRole}
                />

                {/* Conversation Area */}
                <div
                  ref={messagesContainerRef}
                  className="flex-1 overflow-y-auto"
                >
                  <div className="max-w-4xl mx-auto w-full p-4 md:p-6 space-y-8">
                    {/* Proposal Card */}
                    <ProposalCard
                      selectedProposal={selectedProposal}
                      effectiveRole={effectiveRole}
                    />

                    {/* Messages */}
                    <MessageList
                      messages={messages}
                      userId={user?.id}
                    />
                  </div>
                </div>

                {/* Floating Input Area */}
                <MessageInput
                  messageText={messageText}
                  setMessageText={setMessageText}
                  handleSendMessage={handleSendMessage}
                  sendingMessage={sendingMessage}
                />
              </div>
            ) : (
              <EmptySelectedState />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function ProposalsPage() {
  return (
    <OnboardingGuard>
      <ProposalsContent />
    </OnboardingGuard>
  );
}
