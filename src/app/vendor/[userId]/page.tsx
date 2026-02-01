"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { Sidebar } from "@/components/Sidebar";
import { VendorBanner } from "./components/VendorBanner";
import { VendorTabs } from "./components/VendorTabs";
import { ProductListSection } from "./components/ProductListSection";
import { ComplianceSection } from "./components/ComplianceSection";
import { OverviewTabContent } from "./components/OverviewTabContent";
import { ContactTabContent } from "./components/ContactTabContent";
import { UpdatesTabContent } from "./components/UpdatesTabContent";
import { TestimonialsTabContent } from "./components/TestimonialsTabContent";
import { SolvedProjectsTabContent } from "./components/SolvedProjectsTabContent";


interface VendorData {
  userId: string;
  companyName: string;
  companyType?: string;
  website?: string;
  foundedYear?: number;
  location?: {
    state: string;
    country: string;
  };
  companySize?: string;
  missionStatement?: string;
  headquarters?: string;
  solutionName?: string;
  solutionDescription?: string;
  productDescription?: string;
  solutionCategory?: string[];
  targetSpecialties?: string[];
  specialtiesPerformance?: Array<{
    specialty: string;
    performanceData: string;
  }>;
  targetInstitutionTypes?: string[];
  deploymentOptions?: string[];
  integrationCapabilities?: string[];
  technologyStack?: string[];
  integrations?: Array<{
    name: string;
    logoUrl?: string;
    apiCompatible?: boolean;
    workflowTools?: string[];
  }>;
  complianceCertifications?: string[];
  certificationDocuments?: Array<{
    certification: string;
    documentUrl?: string;
    logoUrl?: string;
    issuedDate?: Date;
    expiryDate?: Date;
  }>;
  pricingModel?: string;
  pricingRange?: string;
  pricingPlans?: Array<{
    tierName: string;
    price: string;
    features: string[];
    contractTerms?: string[];
  }>;
  freemiumOptions?: string;
  roiCalculator?: string;
  customerTestimonials?: Array<{
    customerName: string;
    customerTitle?: string;
    customerLogo?: string;
    testimonial: string;
    metrics?: string;
    verified?: boolean;
  }>;
  demoLink?: string;
  trialLink?: string;
  onboardingProcess?: string;
  supportSLAs?: string;
  teamMembers?: Array<{
    name: string;
    title: string;
    bio?: string;
    photoUrl?: string;
    expertise?: string[];
    linkedinUrl?: string;
  }>;
  keyMetrics?: {
    codingAccuracy?: string;
    firstPassRate?: string;
    throughputGains?: string;
    costSavings?: string;
    [key: string]: string | undefined;
  };
  verified?: boolean;
  verificationHistory?: Array<{
    customerUserId: string;
    customerName: string;
    verifiedAt: Date;
    testimonialId?: string;
  }>;
  updates?: Array<{
    title: string;
    content: string;
    date: Date;
    type: 'release' | 'feature' | 'announcement' | 'roadmap';
    linkedinPosted?: boolean;
  }>;
  futureRoadmap?: string;
  primaryContact?: {
    name: string;
    title: string;
    email: string;
    phone: string;
  };
  secondaryContact?: {
    name: string;
    title: string;
    email: string;
    phone: string;
  };
  products?: Array<{
    name: string;
    description: string;
    category?: string[];
    features?: string[];
    demoLink?: string;
    trialLink?: string;
  }>;
}

const SUPER_ADMIN_EMAIL =process.env.SUPER_ADMIN_MAIL_ID;

export default function VendorDetailPage() {
  const params = useParams();
  const userId = params.userId as string;
  const { user, isLoaded: userLoaded } = useUser();
  const [vendor, setVendor] = useState<VendorData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(true);
  const [activeTab, setActiveTab] = useState("overview");
  const [enabledSections, setEnabledSections] = useState<string[]>([
    "overview",
    "updates",
    "testimonials",
    "contact",
    "solved",
  ]);
  const [enabledSubSections, setEnabledSubSections] = useState<string[]>([
    "overview.product-description",
    "overview.how-we-help",
    "overview.key-metrics",
    "overview.prerequisites",
    "overview.specialties",
    "overview.integrations",
    "updates.updates-list",
    "updates.roadmap",
    "testimonials.testimonials-list",
    "contact.book-demo",
    "contact.company-overview",
    "contact.contact-info",
    "contact.team-leadership",
    "solved.solved-projects-list",
  ]);

  const userEmail = user?.emailAddresses[0]?.emailAddress || "";
  const isSuperAdmin = userEmail === SUPER_ADMIN_EMAIL;
  // Special case: medicodio and seed-medicodio are linked to hitesh.ms24@gmail.com
  const isMedicodio = userId === "medicodio" || userId === "seed-medicodio";
  const isVendorOwner = user?.id === userId || (isMedicodio && isSuperAdmin);

  useEffect(() => {
    async function fetchVendor() {
      try {
        setLoading(true);
        setError(null);
        
        // Special case: medicodio and seed-medicodio use a special endpoint
        let endpoint;
        if (isMedicodio && isSuperAdmin) {
          endpoint = `/api/vendor/special/medicodio`;
        } else if (isVendorOwner || isSuperAdmin) {
          // If vendor is viewing their own page OR superadmin, use private endpoint (allows unapproved profiles)
          endpoint = `/api/vendor/${userId}`;
        } else {
        // Otherwise, use public endpoint (only approved profiles)
          endpoint = `/api/vendor/public/${userId}`;
        }
        
        const response = await fetch(endpoint);
        const data = await response.json();
        
        if (!response.ok || !data.success) {
          // Handle 404 more gracefully
          if (response.status === 404) {
            setError("Vendor profile not found. The vendor may not have completed their profile yet.");
          } else if (response.status === 401) {
            setError("You don't have permission to view this vendor profile.");
          } else {
            setError(data.error || "Failed to load vendor profile");
          }
          setVendor(null);
          return;
        }
        
        if (data.success && data.data) {
          setVendor(data.data);
        } else {
          setError(data.error || "Vendor profile not found");
          setVendor(null);
        }
      } catch (err) {
        console.error("Error fetching vendor:", err);
        setError(err instanceof Error ? err.message : "Failed to load vendor profile");
        setVendor(null);
      } finally {
        setLoading(false);
      }
    }

    if (userId && userLoaded) {
      fetchVendor();
    }
  }, [userId, userLoaded, isVendorOwner, isMedicodio, isSuperAdmin]);

  const handleUpdate = async (section: string, data: any) => {
    if (!vendor || !isSuperAdmin) return;

    try {
      const response = await fetch("/api/vendor/admin/update", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          vendorUserId: vendor.userId,
          updates: data,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update vendor");
      }

      const result = await response.json();
      if (result.success) {
        // Refresh vendor data
        let refreshResponse;
        if (isMedicodio && isSuperAdmin) {
          refreshResponse = await fetch(`/api/vendor/special/medicodio`);
        } else {
          refreshResponse = await fetch(`/api/vendor/public/${userId}`);
        }
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          if (refreshData.success && refreshData.data) {
            setVendor(refreshData.data);
          }
        }
      }
    } catch (err) {
      console.error("Error updating vendor:", err);
      throw err;
    }
  };

  const handleSectionSave = async (field: string, value: any) => {
    if (!vendor || (!isVendorOwner && !isSuperAdmin)) return;

    try {
      let response;
      if (isSuperAdmin) {
        // Use admin endpoint for super admin
        response = await fetch("/api/vendor/admin/update", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            vendorUserId: vendor.userId,
            updates: { [field]: value },
          }),
        });
      } else if (isVendorOwner) {
        // Use regular vendor endpoint for vendor owners
        response = await fetch(`/api/vendor/${userId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ [field]: value }),
        });
      } else {
        throw new Error("Unauthorized");
      }

      if (!response.ok) {
        throw new Error("Failed to save");
      }

      const result = await response.json();
      if (result.success) {
        // Refresh vendor data
        let refreshResponse;
        if (isMedicodio && isSuperAdmin) {
          refreshResponse = await fetch(`/api/vendor/special/medicodio`);
        } else if (isVendorOwner) {
          refreshResponse = await fetch(`/api/vendor/${userId}`);
        } else {
          refreshResponse = await fetch(`/api/vendor/public/${userId}`);
        }
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          if (refreshData.success && refreshData.data) {
            setVendor(refreshData.data);
          }
        }
      }
    } catch (err) {
      console.error("Error saving section:", err);
      throw err;
    }
  };

  const handleProductAdd = async (product: any) => {
    if (!vendor) return;

    try {
      const currentProducts = vendor.products || [];
      const updatedProducts = [...currentProducts, product];

      let response;
      if (isSuperAdmin) {
        // Use admin endpoint for super admin
        response = await fetch("/api/vendor/admin/update", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            vendorUserId: vendor.userId,
            updates: { products: updatedProducts },
          }),
        });
      } else if (isVendorOwner) {
        // Use regular vendor endpoint for vendor owners
        response = await fetch(`/api/vendor/${userId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ products: updatedProducts }),
        });
      } else {
        throw new Error("Unauthorized");
      }

      if (!response.ok) {
        throw new Error("Failed to add product");
      }

      const result = await response.json();
      if (result.success) {
        // Refresh vendor data
        let refreshResponse;
        if (isMedicodio && isSuperAdmin) {
          refreshResponse = await fetch(`/api/vendor/special/medicodio`);
        } else if (isVendorOwner) {
          refreshResponse = await fetch(`/api/vendor/${userId}`);
        } else {
          refreshResponse = await fetch(`/api/vendor/public/${userId}`);
        }
        if (refreshResponse.ok) {
          const refreshData = await refreshResponse.json();
          if (refreshData.success && refreshData.data) {
            setVendor(refreshData.data);
          }
        }
      }
    } catch (err) {
      console.error("Error adding product:", err);
      alert("Failed to add product. Please try again.");
    }
  };


  if (loading || !userLoaded) {
    return (
        <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 flex overflow-y-auto" style={{ height: "100vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
          <Sidebar
            isOpen={isSidebarOpen}
            onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            onClose={() => setIsSidebarOpen(false)}
            isCollapsed={isSidebarCollapsed}
            onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
          <div className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"} max-w-7xl mx-auto px-6 py-16 pt-8 flex items-center justify-center`}>
          <div className="flex flex-col items-center gap-4">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
            <div className="text-zinc-600">Loading vendor profile...</div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !vendor) {
    // If vendor is viewing their own page and profile doesn't exist, show helpful message
    if (isVendorOwner) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 flex overflow-y-auto" style={{ height: "100vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
          <Sidebar
            isOpen={isSidebarOpen}
            onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
            onClose={() => setIsSidebarOpen(false)}
            isCollapsed={isSidebarCollapsed}
            onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
          />
          <div className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"} max-w-7xl mx-auto px-6 py-16 pt-8 flex items-center justify-center`}>
            <div className="text-center max-w-2xl">
              <h1 className="text-3xl font-bold text-zinc-900 mb-4">Create Your Vendor Profile</h1>
              <p className="text-zinc-600 mb-6">
                You haven't created your vendor profile yet. Click the button below to get started and showcase your AI solutions to healthcare institutions.
              </p>
              <button
                onClick={() => {
                  // Open vendor questionnaire - this will be handled by the vendor page itself
                  window.location.reload();
                }}
                className="px-6 py-3 bg-gradient-to-r from-blue-600 to-teal-600 text-white rounded-lg hover:from-blue-700 hover:to-teal-700 transition-all font-medium shadow-lg hover:shadow-xl"
              >
                Create Vendor Profile
              </button>
            </div>
          </div>
        </div>
      );
    }
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-50 to-zinc-100 flex overflow-y-auto" style={{ height: "100vh", overflowY: "auto", WebkitOverflowScrolling: "touch" }}>
        <Sidebar
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
          onClose={() => setIsSidebarOpen(false)}
          isCollapsed={isSidebarCollapsed}
          onCollapseToggle={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
        />
        <div className={`flex-1 transition-all duration-300 ${isSidebarCollapsed ? "lg:ml-16" : "lg:ml-64"} max-w-7xl mx-auto px-6 py-16 pt-8`}>
          <div className="bg-red-50 border border-red-200 rounded-lg p-6">
            <div className="text-red-600 font-semibold">Error: {error || "Vendor not found"}</div>
          </div>
        </div>
      </div>
    );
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
          <div className="max-w-7xl mx-auto bg-white rounded-3xl shadow-xl border border-zinc-200 overflow-hidden">
            {/* Banner */}
            <VendorBanner
              companyName={vendor.companyName}
              solutionCategory={vendor.solutionCategory}
              website={vendor.website}
              solutionDescription={vendor.solutionDescription}
              productDescription={vendor.productDescription}
              missionStatement={vendor.missionStatement}
            />

            {/* Navigation Tabs - Centered Below Banner */}
            <div className="w-full bg-white border-b border-zinc-100 px-10">
              <VendorTabs 
                activeTab={activeTab} 
                onTabChange={setActiveTab}
                isVendorOwner={isVendorOwner}
                isSuperAdmin={isSuperAdmin}
                enabledSections={enabledSections}
                enabledSubSections={enabledSubSections}
                onToggleSection={(sectionId) => {
                  setEnabledSections((prev) => {
                    const newSections = prev.includes(sectionId)
                      ? prev.filter((id) => id !== sectionId)
                      : [...prev, sectionId];
                    
                    if (activeTab === sectionId && !newSections.includes(sectionId)) {
                      if (newSections.length > 0) {
                        setActiveTab(newSections[0]);
                      }
                    }
                    
                    return newSections;
                  });
                }}
                onToggleSubSection={(sectionId, subSectionId) => {
                  const subSectionKey = `${sectionId}.${subSectionId}`;
                  setEnabledSubSections((prev) => {
                    if (prev.includes(subSectionKey)) {
                      return prev.filter((id) => id !== subSectionKey);
                    } else {
                      return [...prev, subSectionKey];
                    }
                  });
                }}
              />
            </div>

            {/* Main Content - Two Column Layout */}
            <div className="px-10 py-12">
              <div className="flex flex-col lg:flex-row gap-12">
                {/* Left Column - Profile Details & Stats (approx 32%) */}
                <div className="w-full lg:w-[32%] space-y-10">
                  {/* Profile Completion Card */}
                  <div className="bg-zinc-50 rounded-2xl border border-zinc-100 p-8 shadow-sm">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-bold text-zinc-900">Complete your profile</h3>
                      <span className="text-sm font-semibold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg">82%</span>
                    </div>
                    <div className="w-full bg-zinc-200 rounded-full h-2.5 mb-6">
                      <div className="bg-blue-600 h-2.5 rounded-full" style={{ width: '82%' }}></div>
                    </div>
                    <p className="text-sm text-zinc-500 leading-relaxed">
                      Add more details to reach 100% and increase your visibility to buyers.
                    </p>
                  </div>

                  {/* Profile Details */}
                  <div className="space-y-10">
                    <h3 className="font-bold text-zinc-900 text-xl tracking-tight">Profile</h3>
                    
                    <div className="space-y-10">
                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-5">ABOUT</h4>
                        <div className="space-y-5">
                          <div className="flex items-center gap-4 text-sm text-zinc-600">
                            <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shadow-sm">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                            </div>
                            <span className="font-semibold text-zinc-900">{vendor.companyName}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-zinc-600">
                            <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shadow-sm">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m0 10h1m-1 4h1m-1 4h1" /></svg>
                            </div>
                            <span className="font-semibold text-zinc-900">AI Department</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-zinc-600">
                            <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shadow-sm">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" /></svg>
                            </div>
                            <span className="font-semibold text-zinc-900">{vendor.location?.state}, {vendor.location?.country}</span>
                          </div>
                        </div>
                      </div>

                      <div>
                        <h4 className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest mb-5">CONTACTS</h4>
                        <div className="space-y-5">
                          <div className="flex items-center gap-4 text-sm text-zinc-600">
                            <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shadow-sm font-bold text-sm">@</div>
                            <span className="font-semibold text-zinc-900 truncate">{vendor.primaryContact?.email || 'contact@site.com'}</span>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-zinc-600">
                            <div className="w-10 h-10 rounded-xl bg-zinc-50 border border-zinc-100 flex items-center justify-center text-zinc-400 shadow-sm">
                              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" /></svg>
                            </div>
                            <span className="font-semibold text-zinc-900">{vendor.primaryContact?.phone || '+1 (609) 972-22-22'}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Right Column - Main Feed & Content (approx 68%) */}
                <div className="w-full lg:w-[68%]">
                  {/* Conditional Tab Content rendering */}
                  {activeTab === "overview" ? (
                    <div className="space-y-10">
                      <OverviewTabContent
                        productDescription={vendor.productDescription}
                        solutionDescription={vendor.solutionDescription}
                        targetSpecialties={vendor.targetSpecialties}
                        specialtiesPerformance={vendor.specialtiesPerformance}
                        keyMetrics={vendor.keyMetrics}
                        deploymentOptions={vendor.deploymentOptions}
                        integrationCapabilities={vendor.integrationCapabilities}
                        targetInstitutionTypes={vendor.targetInstitutionTypes}
                        technologyStack={vendor.technologyStack}
                        integrations={vendor.integrations}
                        enabledSubSections={enabledSubSections}
                        isEditable={isVendorOwner || isSuperAdmin}
                        onSave={handleSectionSave}
                      />
                    </div>
                  ) : activeTab === "updates" ? (
                    <UpdatesTabContent
                      updates={vendor.updates}
                      futureRoadmap={vendor.futureRoadmap}
                      enabledSubSections={enabledSubSections}
                      isEditable={isVendorOwner || isSuperAdmin}
                      onSave={handleSectionSave}
                    />
                  ) : activeTab === "testimonials" ? (
                    <TestimonialsTabContent
                      testimonials={vendor.customerTestimonials}
                      vendorUserId={vendor.userId}
                      companyName={vendor.companyName}
                      isVendorOwner={user?.id === vendor.userId || (isMedicodio && isSuperAdmin)}
                      enabledSubSections={enabledSubSections}
                      onRefresh={async () => {
                        let refreshResponse;
                        if (isMedicodio && isSuperAdmin) {
                          refreshResponse = await fetch(`/api/vendor/special/medicodio`);
                        } else {
                          refreshResponse = await fetch(`/api/vendor/public/${userId}`);
                        }
                        if (refreshResponse.ok) {
                          const refreshData = await refreshResponse.json();
                          if (refreshData.success && refreshData.data) {
                            setVendor(refreshData.data);
                          }
                        }
                      }}
                    />
                  ) : activeTab === "contact" ? (
                    <ContactTabContent
                      companyName={vendor.companyName}
                      companyType={vendor.companyType}
                      website={vendor.website}
                      foundedYear={vendor.foundedYear}
                      location={vendor.location}
                      companySize={vendor.companySize}
                      missionStatement={vendor.missionStatement}
                      headquarters={vendor.headquarters}
                      primaryContact={vendor.primaryContact}
                      secondaryContact={vendor.secondaryContact}
                      demoLink={vendor.demoLink}
                      trialLink={vendor.trialLink}
                      teamMembers={vendor.teamMembers}
                      enabledSubSections={enabledSubSections}
                      isEditable={isVendorOwner || isSuperAdmin}
                      onSave={handleSectionSave}
                    />
                  ) : activeTab === "solved" ? (
                    <SolvedProjectsTabContent
                      vendorUserId={vendor.userId}
                      enabledSubSections={enabledSubSections}
                    />
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
