"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Sidebar } from "@/components/Sidebar";
import { InstitutionInfo } from "./components/InstitutionInfo";
import { CustomerBanner } from "./components/CustomerBanner";
import { CustomerTabs } from "./components/CustomerTabs";
import { InstitutionOverviewSection } from "./components/InstitutionOverviewSection";
import { BuyerQuestionnaire } from "@/components/buyer-questionnaire/BuyerQuestionnaire";
import { BuyerQuestionnaireData } from "@/components/buyer-questionnaire/types";

interface CustomerData {
  userId: string;
  institutionName: string;
  institutionType?: string;
  location?: {
    state: string;
    country: string;
  };
  primaryContact: {
    name: string;
    title: string;
    email: string;
    phone: string;
  };
  selectedAISolutions?: string[];
  priority?: string;
}

const SUPER_ADMIN_EMAIL = "hitesh.ms24@gmail.com";

export default function CustomerDetailPage() {
  const params = useParams();
  const userId = params.userId as string;
  const { user, isLoaded: userLoaded } = useUser();
  const [customer, setCustomer] = useState<CustomerData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [profileNotFound, setProfileNotFound] = useState(false);
  const [activeTab, setActiveTab] = useState("overview");

  const userEmail = user?.emailAddresses[0]?.emailAddress || "";
  const isSuperAdmin = userEmail === SUPER_ADMIN_EMAIL || user?.publicMetadata?.role === "superadmin";
  const isCustomerOwner = user?.id === userId || isSuperAdmin;

  useEffect(() => {
    async function fetchCustomer() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(`/api/buyer/${userId}`);
        if (!response.ok) {
          throw new Error("Failed to fetch customer profile");
        }

        const data = await response.json();
        if (data.success && data.data) {
          // Extract priority from additionalNotes if it exists
          const institution = data.data;
          let priority = "";
          if (institution.additionalNotes && institution.additionalNotes.startsWith("Priority: ")) {
            priority = institution.additionalNotes.replace("Priority: ", "");
          }

          setCustomer({
            ...institution,
            priority,
          });
        } else {
          // Profile doesn't exist yet
          setProfileNotFound(true);
          // For super admin, automatically open edit mode
          if (isSuperAdmin && isCustomerOwner) {
            setIsEditMode(true);
          }
          setError(null); // Don't show error, just show empty state with questionnaire
        }
      } catch (err) {
        console.error("Error fetching customer:", err);
        // For super admin, if profile doesn't exist, show questionnaire instead of error
        if (isSuperAdmin && isCustomerOwner) {
          setError(null);
          setProfileNotFound(true);
          setIsEditMode(true);
        } else {
          setError(err instanceof Error ? err.message : "Failed to load customer profile");
        }
      } finally {
        setLoading(false);
      }
    }

    if (userLoaded && user) {
      fetchCustomer();
    }
  }, [userLoaded, user, isSuperAdmin, isCustomerOwner]);

  const handleSave = async (data: BuyerQuestionnaireData) => {
    try {
      const response = await fetch("/api/buyer/questionnaire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await response.json();
      if (result.success) {
        // Extract priority from additionalNotes
        const institution = result.data;
        let priority = "";
        if (institution.additionalNotes && institution.additionalNotes.startsWith("Priority: ")) {
          priority = institution.additionalNotes.replace("Priority: ", "");
        }

        setCustomer({
          ...institution,
          priority,
        });
        setIsEditMode(false);
        setError(null); // Clear any previous errors
        setProfileNotFound(false); // Clear profile not found flag
      } else {
        throw new Error(result.error || "Failed to save profile");
      }
    } catch (err) {
      console.error("Error saving customer profile:", err);
      alert(err instanceof Error ? err.message : "Failed to save profile");
    }
  };

  // Convert customer data to BuyerQuestionnaireData format
  const getInitialQuestionnaireData = (): Partial<BuyerQuestionnaireData> | undefined => {
    if (!customer) return undefined;
    return {
      institutionName: customer.institutionName,
      institutionType: customer.institutionType,
      location: customer.location,
      solutionCategories: customer.selectedAISolutions || [],
      priority: customer.priority || "",
      primaryContact: customer.primaryContact,
    };
  };

  if (!userLoaded) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-zinc-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <main className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"}`}>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
              <p className="text-zinc-600">Loading profile...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Handle cancel for questionnaire modal
  const handleQuestionnaireClose = () => {
    setIsEditMode(false);
    if (isSuperAdmin && profileNotFound) {
      // Redirect to vendor profile if super admin cancels creating profile
      window.location.href = "/vendor/seed-medicodio";
    }
  };

  // If profile doesn't exist and we're not in edit mode, show create button
  if ((error || !customer || profileNotFound) && !isEditMode) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <main className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"}`}>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <p className="text-zinc-600 mb-4">
                {error ? error : "Customer profile not found"}
              </p>
              {isCustomerOwner && (
                <button
                  onClick={() => setIsEditMode(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-lg hover:from-blue-700 hover:to-teal-700 transition-all font-medium shadow-lg"
                >
                  Create Customer Profile
                </button>
              )}
            </div>
          </div>

          {/* Customer Questionnaire Modal for creating new profile */}
          {isEditMode && isCustomerOwner && (
            <BuyerQuestionnaire
              isOpen={isEditMode}
              onClose={handleQuestionnaireClose}
              onSubmit={handleSave}
              initialData={undefined}
            />
          )}
        </main>
      </div>
    );
  }

  // Only render profile content if customer exists
  // If customer is null at this point, show fallback UI
  if (!customer) {
    return (
      <div className="flex min-h-screen bg-white">
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <main className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"}`}>
          <div className="flex items-center justify-center min-h-screen">
            <div className="text-center">
              <p className="text-zinc-600 mb-4">Customer profile not found</p>
              {isCustomerOwner && (
                <button
                  onClick={() => setIsEditMode(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-lg hover:from-blue-700 hover:to-teal-700 transition-all font-medium shadow-lg"
                >
                  Create Customer Profile
                </button>
              )}
            </div>
          </div>
          {isEditMode && isCustomerOwner && (
            <BuyerQuestionnaire
              isOpen={isEditMode}
              onClose={handleQuestionnaireClose}
              onSubmit={handleSave}
              initialData={undefined}
            />
          )}
        </main>
      </div>
    );
  }

  if (activeTab === "overview") {
    // Scroll to top when switching to overview
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <div className="min-h-screen bg-zinc-50 flex overflow-y-auto" style={{ height: "100vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        onClose={() => setIsSidebarOpen(false)}
        isCollapsed={isSidebarCollapsed}
        onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
      />

      <div className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"}`}>
        <div className="w-full px-[5%] py-10">
          <div className="w-full bg-white rounded-3xl shadow-xl border border-zinc-200 overflow-hidden relative">
            {/* Edit Profile Button Overlay */}
            {isCustomerOwner && (
              <div className="absolute top-6 right-8 z-30">
                <button
                  onClick={() => setIsEditMode(true)}
                  className="px-6 py-2.5 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-all font-bold shadow-lg flex items-center gap-2 text-sm"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  Edit Profile
                </button>
              </div>
            )}

            {/* Banner */}
            <CustomerBanner
              institutionName={customer.institutionName}
              institutionType={customer.institutionType}
              location={customer.location}
            />

            {/* Navigation Tabs */}
            <div className="w-full bg-white border-b border-zinc-100 px-10 mt-8">
              <CustomerTabs
                activeTab={activeTab}
                onTabChange={setActiveTab}
              />
            </div>

            {/* Main Content - Two Column Layout */}
            <div className="px-10 py-12">
              <div className="flex flex-col lg:flex-row gap-12">
                {/* Left Column - Stats & Details (approx 32%) */}
                <div className="w-full lg:w-[32%] space-y-10">
                  <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
                    <InstitutionOverviewSection
                      institutionName={customer.institutionName}
                      institutionType={customer.institutionType}
                      location={customer.location}
                    />
                  </div>

                </div>

                {/* Right Column - Main Feed & Content (approx 68%) */}
                <div className="w-full lg:w-[68%]">
                  <InstitutionInfo
                    customer={customer}
                    activeTab={activeTab}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Customer Questionnaire Modal */}
      {isEditMode && isCustomerOwner && (
        <BuyerQuestionnaire
          isOpen={isEditMode}
          onClose={handleQuestionnaireClose}
          onSubmit={handleSave}
          initialData={getInitialQuestionnaireData()}
        />
      )}
    </div>
  );
}

