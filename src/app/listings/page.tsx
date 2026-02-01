"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { useUserData } from "@/contexts/UserContext";
import { OnboardingGuard } from "@/components/OnboardingGuard";
import { Sidebar } from "@/components/Sidebar";
import { ListingCard } from "./components/ListingCard";
import { CreateListingModal } from "./components/CreateListingModal";
import { ListingDetailModal } from "./components/ListingDetailModal";
import { DeleteListingModal } from "./components/DeleteListingModal";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface Listing {
  _id: string;
  title: string;
  description: string;
  category: string[];
  priority: 'low' | 'medium' | 'high' | 'urgent';
  budgetRange?: string;
  timeline?: string;
  userId?: string;
  proposalsCount: number;
  viewsCount: number;
  status: string;
  createdAt: string;
}


function ListingsContent() {
  const { user, isLoaded } = useUser();
  const { userData, isLoading: isLoadingUserData, actingAs } = useUserData();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [cardsLoading, setCardsLoading] = useState(false); // Separate loading state for cards only
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [filter, setFilter] = useState<'all' | 'my' | 'active' | 'draft'>('all');
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [priorityFilter, setPriorityFilter] = useState<string>("");
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);
  const [editListingId, setEditListingId] = useState<string | null>(null);
  const [editListingData, setEditListingData] = useState<any>(null);
  const [deleteListingId, setDeleteListingId] = useState<string | null>(null);
  const [deleteListingTitle, setDeleteListingTitle] = useState<string>("");
  const [isDeleting, setIsDeleting] = useState(false);
  const isManuallyAddingListing = useRef(false);

  const userRole = userData?.role;
  const userEmail = user?.emailAddresses[0]?.emailAddress || "";
  const isSuperAdmin = userEmail === "hitesh.ms24@gmail.com" || userRole === "superadmin";
  // Use actingAs role if set, otherwise use actual role
  const effectiveRole = actingAs || userRole;

  // Get unique categories from listings
  const allCategories = Array.from(
    new Set(listings.flatMap(listing => listing.category))
  ).sort();

  useEffect(() => {
    // Redirect vendors away from listings page (but not superadmin)
    if (isLoaded && !isLoadingUserData && user && effectiveRole === "vendor" && !isSuperAdmin && user.id) {
      router.push(`/vendor/${user.id}`);
    }
  }, [isLoaded, isLoadingUserData, user, effectiveRole, isSuperAdmin, router]);

  // Check for edit query parameter and fetch listing data
  useEffect(() => {
    const editId = searchParams.get('edit');
    if (editId && isLoaded && !isLoadingUserData) {
      setEditListingId(editId);
      // Fetch listing data for editing
      fetch(`/api/listings/${editId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success && data.data) {
            const listing = data.data;
            setEditListingData({
              title: listing.title,
              description: listing.description,
              category: listing.category,
              priority: listing.priority,
              requiredFeatures: listing.requiredFeatures || [],
              preferredFeatures: listing.preferredFeatures || [],
              technicalRequirements: listing.technicalRequirements || [],
              integrationRequirements: listing.integrationRequirements || [],
              complianceRequirements: listing.complianceRequirements || [],
              institutionName: listing.institutionName || "",
              institutionType: listing.institutionType || "",
              medicalSpecialties: listing.medicalSpecialties || [],
              currentSystems: listing.currentSystems || [],
              budgetRange: listing.budgetRange || "Not specified",
              timeline: listing.timeline || "Exploring options",
              contractType: listing.contractType || [],
              deploymentPreference: listing.deploymentPreference || [],
              contactName: listing.contactName || "",
              contactEmail: listing.contactEmail || "",
              contactPhone: listing.contactPhone || "",
              contactTitle: listing.contactTitle || "",
              additionalNotes: listing.additionalNotes || "",
              status: listing.status || "draft",
            });
            setIsCreateModalOpen(true);
          }
        })
        .catch((err) => {
          console.error("Error fetching listing for edit:", err);
        });
    }
  }, [searchParams, isLoaded, isLoadingUserData]);

  const fetchListings = useCallback(async (showCardsLoading = false) => {
    try {
      if (showCardsLoading) {
        setCardsLoading(true);
      } else {
        setLoading(true);
      }
      let endpoint = '/api/listings';

      // Different filter logic for vendors vs customers
      if (effectiveRole === 'vendor' || (isSuperAdmin && actingAs === 'vendor')) {
        // Vendor filters
        if (filter === 'active') {
          endpoint = '/api/listings?status=active';
        } else if (filter === 'my' && user?.id) {
          // Listings where vendor has submitted proposals
          endpoint = `/api/listings?vendorUserId=${user.id}`;
        } else {
          endpoint = '/api/listings';
        }
      } else {
        // Customer filters
        if (filter === 'my' && user?.id) {
          endpoint = `/api/listings?userId=${user.id}`;
        } else if (filter === 'active') {
          endpoint = '/api/listings?status=active';
        } else if (filter === 'draft') {
          endpoint = '/api/listings?status=draft';
        } else if (filter === 'all') {
          endpoint = '/api/listings';
        }
      }

      const response = await fetch(endpoint);
      if (!response.ok) {
        throw new Error("Failed to fetch listings");
      }
      const data = await response.json();
      if (data.success && data.data) {
        // Sort listings by createdAt (newest first) to ensure proper ordering
        const sortedListings = [...data.data].sort((a, b) => {
          const dateA = new Date(a.createdAt).getTime();
          const dateB = new Date(b.createdAt).getTime();
          return dateB - dateA; // Descending order (newest first)
        });
        setListings(sortedListings);
      } else {
        throw new Error("Invalid response format");
      }
    } catch (err) {
      console.error("Error fetching listings:", err);
      setError(err instanceof Error ? err.message : "Failed to load listings");
    } finally {
      if (showCardsLoading) {
        setCardsLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, [filter, user?.id, effectiveRole, isSuperAdmin, actingAs]);

  // Track if initial load is done
  const initialLoadDone = useRef(false);

  // Initial load - full page loading
  useEffect(() => {
    if (isLoaded && !isLoadingUserData && !initialLoadDone.current) {
      // Skip automatic refetch if we're manually adding a listing
      if (isManuallyAddingListing.current) {
        isManuallyAddingListing.current = false;
        return;
      }
      initialLoadDone.current = true;
      fetchListings(false); // Full page load
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isLoadingUserData, user?.id]);

  // Filter change - only refresh cards section
  useEffect(() => {
    if (isLoaded && !isLoadingUserData && initialLoadDone.current) {
      // Only show cards loading if initial load is done
      fetchListings(true); // Cards only loading
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filter]);

  // Refetch listings when page becomes visible (user navigates back)
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === 'visible' && isLoaded && !isLoadingUserData) {
        fetchListings(true); // Cards only loading
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isLoaded, isLoadingUserData, filter, user?.id]);

  // Filter and sort listings by search query and filters
  const filteredListings = listings
    .filter((listing) => {
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const matchesSearch =
          listing.title.toLowerCase().includes(query) ||
          listing.description.toLowerCase().includes(query) ||
          listing.category.some(cat => cat.toLowerCase().includes(query));
        if (!matchesSearch) return false;
      }

      // Category filter
      if (categoryFilter && !listing.category.includes(categoryFilter)) {
        return false;
      }

      // Priority filter
      if (priorityFilter && listing.priority !== priorityFilter) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      // Sort by createdAt (newest first)
      const dateA = new Date(a.createdAt).getTime();
      const dateB = new Date(b.createdAt).getTime();
      return dateB - dateA; // Descending order (newest first)
    });

  // Show loading while checking user role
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

  // If vendor (and not superadmin), don't render (will redirect)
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
            <p className="text-zinc-600">Loading listings...</p>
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

      <div className={`flex-1 transition-all duration-300 overflow-y-auto h-screen bg-white ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"}`}>
        <div className="max-w-[1600px] mx-auto pt-10 pb-20 px-10">
          {/* Clean White Header Section */}
          <div className="relative mb-16 rounded-[2.5rem] bg-white border border-zinc-200 shadow-sm px-12 py-10">
            <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="max-w-2xl">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-[10px] font-black uppercase tracking-[0.2em] mb-4">
                  Marketplace Overview
                </div>
                <h1 className="text-5xl font-black tracking-tightest leading-none mb-6 text-zinc-900">
                  Project Requests
                </h1>
                <p className="text-zinc-500 text-lg font-medium leading-relaxed">
                  The central hub for healthcare innovation. Connect with the industry&apos;s leading vendors and streamline your procurement process through data-driven requests.
                </p>
              </div>

              {user && effectiveRole !== "vendor" && (
                <button
                  onClick={() => setIsCreateModalOpen(true)}
                  className="group relative flex-shrink-0 px-8 py-5 bg-gradient-to-r from-blue-600 to-teal-500 text-white rounded-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 shadow-[0_20px_40px_rgba(37,99,235,0.3)] hover:shadow-blue-500/40"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-black uppercase tracking-widest">Post New Request</span>
                    <div className="p-1.5 bg-white/20 rounded-lg group-hover:bg-white/30 transition-colors">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M12 4v16m8-8H4" />
                      </svg>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-12">
            {/* Main Content Space - Full Width */}
            <div className="w-full">
              {/* Search and Filters Strip */}
              <div className="flex flex-col xl:flex-row items-stretch gap-4 mb-10">
                {/* Search Bar */}
                <div className="relative flex-1 group">
                  <div className="absolute inset-y-0 left-5 flex items-center pointer-events-none">
                    <svg className="w-5 h-5 text-zinc-400 group-focus-within:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    placeholder="Search innovation keywords..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-14 pr-6 py-4 bg-white border border-zinc-200 rounded-2xl focus:border-blue-500/30 focus:ring-[6px] focus:ring-blue-500/5 transition-all outline-none text-zinc-900 font-bold placeholder:text-zinc-400 text-sm shadow-sm"
                  />
                </div>

                {/* Filter Dropdowns */}
                <div className="flex flex-wrap items-center gap-3">
                  {/* Status Filter */}
                  <Select
                    value={filter}
                    onValueChange={(value) => setFilter(value as any)}
                  >
                    <SelectTrigger className="h-[52px] px-5 !bg-white border-2 border-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-blue-500 transition-all shadow-sm w-[160px]">
                      <SelectValue placeholder="Status" className="text-zinc-900" />
                    </SelectTrigger>
                    <SelectContent className="!bg-white rounded-lg border border-zinc-200 shadow-xl z-[110] overflow-hidden">
                      <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Every Status</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="active" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Live Only</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="draft" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Drafts / Archived</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="my" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">My Requests</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Category Filter */}
                  <Select
                    value={categoryFilter || "all"}
                    onValueChange={(value) => setCategoryFilter(value === "all" ? "" : value)}
                  >
                    <SelectTrigger className="h-[52px] px-5 !bg-white border-2 border-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-blue-500 transition-all shadow-sm w-[180px]">
                      <SelectValue placeholder="Categories" className="text-zinc-900" />
                    </SelectTrigger>
                    <SelectContent className="!bg-white rounded-lg border border-zinc-200 shadow-xl z-[110] overflow-hidden">
                      <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">All Categories</SelectItem>
                      {allCategories.map((cat, index) => (
                        <div key={cat}>
                          <div className="border-b border-zinc-100" />
                          <SelectItem value={cat} className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">{cat}</SelectItem>
                        </div>
                      ))}
                    </SelectContent>
                  </Select>

                  {/* Priority Filter */}
                  <Select
                    value={priorityFilter || "all"}
                    onValueChange={(value) => setPriorityFilter(value === "all" ? "" : value)}
                  >
                    <SelectTrigger className="h-[52px] px-5 !bg-white border-2 border-blue-400 rounded-lg text-[10px] font-black uppercase tracking-widest text-zinc-900 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 hover:border-blue-500 transition-all shadow-sm w-[150px]">
                      <SelectValue placeholder="Priority" className="text-zinc-900" />
                    </SelectTrigger>
                    <SelectContent className="!bg-white rounded-lg border border-zinc-200 shadow-xl z-[110] overflow-hidden">
                      <SelectItem value="all" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Any Priority</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="low" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Low Impact</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="medium" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Medium</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="high" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">High Strategic</SelectItem>
                      <div className="border-b border-zinc-100" />
                      <SelectItem value="urgent" className="text-[10px] font-black uppercase tracking-widest text-zinc-600 !bg-white hover:!bg-zinc-50 focus:!bg-zinc-50 data-[state=checked]:!bg-zinc-50 data-[state=checked]:text-zinc-900 cursor-pointer py-3 px-4 border-none">Urgent</SelectItem>
                    </SelectContent>
                  </Select>

                  {/* Clear Button (Optional visual cue) */}
                  {(searchQuery || categoryFilter || priorityFilter || filter !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchQuery("");
                        setCategoryFilter("");
                        setPriorityFilter("");
                        setFilter("all");
                      }}
                      className="p-4 bg-zinc-100 hover:bg-zinc-200 text-zinc-500 rounded-2xl transition-all active:scale-95"
                      title="Reset Filters"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  )}
                </div>
              </div>

              {cardsLoading && (
                <div className="fixed inset-0 bg-white/60 backdrop-blur-md flex items-center justify-center z-[100]">
                  <div className="relative p-12 bg-white rounded-[3rem] shadow-2xl border border-zinc-100 flex flex-col items-center">
                    <div className="w-16 h-16 border-4 border-zinc-100 border-t-blue-600 rounded-full animate-spin mb-6" />
                    <p className="text-zinc-900 font-black uppercase tracking-widest text-xs">Syncing Registry...</p>
                  </div>
                </div>
              )}

              {filteredListings.length === 0 && !cardsLoading ? (
                <div className="py-32 flex flex-col items-center text-center px-6 bg-white rounded-[3rem] border-2 border-dashed border-zinc-200">
                  <div className="w-24 h-24 bg-white rounded-[2rem] shadow-sm flex items-center justify-center mb-8">
                    <svg
                      className="w-12 h-12 text-zinc-300"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                  </div>
                  <h3 className="text-3xl font-black text-zinc-900 mb-4 tracking-tightest">No Matching Requests</h3>
                  <p className="text-zinc-500 font-medium text-lg max-w-sm mb-10 leading-relaxed">
                    Adjust your search parameters or explore all active innovation categories.
                  </p>
                  <button
                    onClick={() => {
                      setSearchQuery("");
                      setCategoryFilter("");
                      setPriorityFilter("");
                      setFilter("all");
                    }}
                    className="px-8 py-3 bg-white text-zinc-900 border border-zinc-200 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-zinc-50 transition-all active:scale-95 shadow-sm"
                  >
                    Reset All Filters
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
                  {filteredListings.map((listing) => (
                    <ListingCard
                      key={listing._id}
                      id={listing._id}
                      title={listing.title}
                      description={listing.description}
                      category={listing.category}
                      priority={listing.priority}
                      budgetRange={listing.budgetRange}
                      timeline={listing.timeline}
                      proposalsCount={listing.proposalsCount}
                      viewsCount={listing.viewsCount}
                      status={listing.status}
                      createdAt={listing.createdAt}
                      userId={listing.userId}
                      currentUserId={user?.id}
                      userEmail={user?.emailAddresses[0]?.emailAddress}
                      userRole={effectiveRole as string}
                      onClick={(id) => setSelectedListingId(id)}
                      onEdit={(id) => {
                        router.push(`/listings?edit=${id}`);
                      }}
                      onDelete={(id) => {
                        const listingToDelete = listings.find(l => l._id === id);
                        setDeleteListingTitle(listingToDelete?.title || "");
                        setDeleteListingId(id);
                      }}
                      onToggleStatus={async (id, newStatus) => {
                        try {
                          const response = await fetch(`/api/listings/${id}`, {
                            method: 'PUT',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ status: newStatus }),
                          });

                          const data = await response.json();
                          if (data.success) {
                            setListings((prevListings) =>
                              prevListings.map((listing) =>
                                listing._id === id
                                  ? { ...listing, status: newStatus }
                                  : listing
                              )
                            );
                          } else {
                            throw new Error(data.error || 'Failed to update status');
                          }
                        } catch (error) {
                          console.error('Error toggling listing status:', error);
                          alert(error instanceof Error ? error.message : 'Failed to update listing status.');
                          throw error;
                        }
                      }}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      <CreateListingModal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          setEditListingId(null);
          setEditListingData(null);
          // Remove edit query param from URL
          router.push('/listings');
        }}
        listingId={editListingId}
        initialData={editListingData}
        onEditSuccess={(listingId) => {
          // Close edit modal and open listing detail modal
          setIsCreateModalOpen(false);
          setEditListingId(null);
          setEditListingData(null);
          setSelectedListingId(listingId);
          router.push('/listings');
        }}
        onListingCreated={(listingId) => {
          // Set flag to prevent automatic refetch when we change filter
          isManuallyAddingListing.current = true;

          // Fetch the newly created listing and add it to the top of the list
          fetch(`/api/listings/${listingId}`)
            .then((res) => res.json())
            .then((data) => {
              if (data.success && data.data) {
                const newListing = data.data;

                // Add the new listing to the top of the current list immediately
                setListings((prevListings) => {
                  // Remove the listing if it already exists (in case of duplicates)
                  const filtered = prevListings.filter(l => l._id !== listingId);
                  // Add new listing at the beginning (most recent first)
                  return [newListing, ...filtered].sort((a, b) => {
                    const dateA = new Date(a.createdAt).getTime();
                    const dateB = new Date(b.createdAt).getTime();
                    return dateB - dateA; // Descending order (newest first)
                  });
                });

                // If listing is draft and current filter is 'active', switch to 'all' so it's visible
                // If filter is already 'all' or 'my', no need to change
                if (newListing.status === 'draft' && filter === 'active') {
                  // Change to 'all' filter so the draft listing is visible
                  // The flag will prevent the useEffect from refetching
                  setFilter('all');
                }

                // Reset flag after a delay to allow state updates to complete
                setTimeout(() => {
                  isManuallyAddingListing.current = false;
                }, 500);

                // Open the newly created listing in the detail modal
                setTimeout(() => {
                  setSelectedListingId(listingId);
                }, 300);
              } else {
                // Fallback: refresh all listings
                isManuallyAddingListing.current = false;
                fetchListings();
                setTimeout(() => {
                  setSelectedListingId(listingId);
                }, 500);
              }
            })
            .catch((err) => {
              console.error("Error fetching new listing:", err);
              // Fallback: refresh all listings
              isManuallyAddingListing.current = false;
              fetchListings();
              setTimeout(() => {
                setSelectedListingId(listingId);
              }, 500);
            });
        }}
      />
      <ListingDetailModal
        isOpen={selectedListingId !== null}
        onClose={() => setSelectedListingId(null)}
        listingId={selectedListingId}
        onListingUpdate={(listingId, updatedListing) => {
          // Update the listing in the parent state when modal updates it
          setListings((prevListings) =>
            prevListings.map((listing) =>
              listing._id === listingId
                ? { ...listing, ...updatedListing }
                : listing
            )
          );
        }}
      />
      <DeleteListingModal
        isOpen={deleteListingId !== null}
        onClose={() => {
          setDeleteListingId(null);
          setDeleteListingTitle("");
        }}
        onConfirm={async () => {
          if (!deleteListingId) return;

          setIsDeleting(true);
          try {
            const response = await fetch(`/api/listings/${deleteListingId}`, {
              method: 'DELETE',
            });
            const data = await response.json();
            if (data.success) {
              // Refresh listings
              const endpoint = filter === 'my' && user?.id
                ? `/api/listings?userId=${user.id}`
                : filter === 'active'
                  ? '/api/listings?status=active'
                  : '/api/listings';
              const res = await fetch(endpoint);
              const listData = await res.json();
              if (listData.success && listData.data) {
                // Sort listings by createdAt (newest first)
                const sortedListings = [...listData.data].sort((a, b) => {
                  const dateA = new Date(a.createdAt).getTime();
                  const dateB = new Date(b.createdAt).getTime();
                  return dateB - dateA; // Descending order (newest first)
                });
                setListings(sortedListings);
              }
              // Close modal
              setDeleteListingId(null);
              setDeleteListingTitle("");
            } else {
              alert('Failed to delete listing: ' + (data.error || 'Unknown error'));
            }
          } catch (error) {
            console.error('Error deleting listing:', error);
            alert('Failed to delete listing. Please try again.');
          } finally {
            setIsDeleting(false);
          }
        }}
        listingTitle={deleteListingTitle}
        isDeleting={isDeleting}
      />
    </div>
  );
}

export default function ListingsPage() {
  return (
    <OnboardingGuard>
      <ListingsContent />
    </OnboardingGuard>
  );
}

