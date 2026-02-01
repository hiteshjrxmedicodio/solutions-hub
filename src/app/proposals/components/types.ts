export interface Proposal {
    _id: string;
    listingId: string;
    listingTitle: string;
    listingUserId?: string;
    vendorUserId: string;
    vendorName: string;
    proposalText: string;
    proposedPrice?: string;
    proposedTimeline?: string;
    status: "pending" | "accepted" | "rejected";
    submittedAt: string;
    listingStatus: string;
}

export interface Message {
    id: string;
    proposalId: string;
    listingId: string;
    senderId: string;
    receiverId: string;
    senderRole: 'customer' | 'vendor';
    content: string;
    createdAt: string;
}
