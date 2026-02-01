"use client";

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

interface InstitutionInfoProps {
  customer: CustomerData;
  activeTab: string;
}

export function InstitutionInfo({ customer, activeTab }: InstitutionInfoProps) {
  if (activeTab === "requirements") {
    return (
      <div className="space-y-10 animate-in fade-in duration-500">
        {/* Solution Categories */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center text-blue-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-zinc-900">Solution Categories</h2>
          </div>
          <p className="text-zinc-500 mb-8 leading-relaxed">The following AI solution categories have been identified as high-interest areas for potential implementation within the institution.</p>

          {customer.selectedAISolutions && customer.selectedAISolutions.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {customer.selectedAISolutions.map((solution, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-4 bg-zinc-50 rounded-xl border border-zinc-100 hover:border-blue-200 hover:bg-blue-50/30 transition-all group"
                >
                  <div className="w-2 h-2 rounded-full bg-blue-400 group-hover:scale-125 transition-transform"></div>
                  <span className="text-zinc-700 font-medium">{solution}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center bg-zinc-50 rounded-2xl border border-dashed border-zinc-200">
              <p className="text-zinc-500 italic">No solution categories selected yet.</p>
            </div>
          )}
        </div>

        {/* Priority */}
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center text-amber-600">
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <h2 className="text-2xl font-bold text-zinc-900">Implementation Priority</h2>
          </div>

          <div className="inline-flex items-center gap-3 px-4 py-2 bg-zinc-50 rounded-full border border-zinc-200 mb-6">
            <div className={`w-3 h-3 rounded-full ${customer.priority?.toLowerCase() === 'high' || customer.priority?.toLowerCase() === 'urgent'
                ? 'bg-red-500 animate-pulse'
                : customer.priority?.toLowerCase() === 'medium'
                  ? 'bg-amber-500'
                  : 'bg-emerald-500'
              }`}></div>
            <span className="text-sm font-bold text-zinc-700 uppercase tracking-wider">{customer.priority || 'Unspecified'}</span>
          </div>

          <div className={`p-6 rounded-xl border ${customer.priority?.toLowerCase() === 'high' || customer.priority?.toLowerCase() === 'urgent'
              ? 'bg-red-50/30 border-red-100'
              : customer.priority?.toLowerCase() === 'medium'
                ? 'bg-amber-50/30 border-amber-100'
                : 'bg-emerald-50/30 border-emerald-100'
            }`}>
            <p className="text-zinc-700 leading-relaxed font-medium">
              {customer.priority?.toLowerCase() === 'high' || customer.priority?.toLowerCase() === 'urgent'
                ? 'Urgent implementation requirement: This institution is looking for immediate solutions to address critical clinical or operational gaps.'
                : customer.priority?.toLowerCase() === 'medium'
                  ? 'Moderate implementation timeline: Exploring solutions for deployment within the next 6-12 months.'
                  : 'Strategic exploration: Researching available AI solutions for future-proofing and long-term innovation roadmaps.'}
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === "contact") {
    return (
      <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm animate-in fade-in duration-500">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center text-indigo-600">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-zinc-900">Primary Contact</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-6">
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Full Name</p>
              <p className="text-lg font-bold text-zinc-900">{customer.primaryContact.name}</p>
            </div>
            <div>
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">Title / Role</p>
              <p className="text-zinc-700">{customer.primaryContact.title}</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="flex flex-col p-4 bg-zinc-50 rounded-xl border border-zinc-100 italic">
              <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-3">Reach Out</p>
              <div className="flex items-center gap-3 mb-3 text-blue-600 font-medium">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
                <a href={`mailto:${customer.primaryContact.email}`} className="hover:underline break-all">{customer.primaryContact.email}</a>
              </div>
              <div className="flex items-center gap-3 text-zinc-700">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                </svg>
                <span>{customer.primaryContact.phone}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default Overview Tab
  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="bg-white rounded-2xl border border-zinc-200 p-10 shadow-sm text-center">
        <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6 text-blue-600">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m0 10h1m-1 4h1m-1 4h1" />
          </svg>
        </div>
        <h2 className="text-3xl font-bold text-zinc-900 mb-4">{customer.institutionName}</h2>
        <p className="text-lg text-zinc-500 max-w-2xl mx-auto leading-relaxed">
          A leading {customer.institutionType?.toLowerCase() || 'healthcare organization'} based in {customer.location?.state}, committed to advancing patient care through the strategic adoption of Artificial Intelligence.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Location</h3>
          <div className="flex items-center gap-3 text-zinc-700">
            <svg className="w-5 h-5 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            </svg>
            <span className="font-medium">{customer.location?.state || 'N/A'}, {customer.location?.country || 'N/A'}</span>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-zinc-200 p-8 shadow-sm">
          <h3 className="text-sm font-bold text-zinc-400 uppercase tracking-widest mb-4">Focus Area</h3>
          <div className="flex items-center gap-3 text-zinc-700">
            <svg className="w-5 h-5 text-teal-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="font-medium">{customer.selectedAISolutions && customer.selectedAISolutions.length > 0 ? `${customer.selectedAISolutions.length} Solution Categories` : 'Exploring AI solutions'}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
