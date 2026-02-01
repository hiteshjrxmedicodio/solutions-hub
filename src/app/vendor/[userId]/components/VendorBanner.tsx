"use client";

interface VendorBannerProps {
  companyName: string;
  solutionCategory?: string[];
  website?: string;
  solutionDescription?: string;
  productDescription?: string;
  missionStatement?: string;
}

export function VendorBanner({
  companyName,
  solutionCategory,
  website,
  solutionDescription,
  productDescription,
  missionStatement,
}: VendorBannerProps) {
  return (
    <div className="relative w-full">
      {/* Top Banner Background */}
      <div 
        className="h-48 lg:h-64 w-full bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 relative overflow-hidden"
      >
        {/* Abstract shapes to mimic image 1 */}
        <div className="absolute top-0 left-0 w-full h-full opacity-30">
          <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[140%] bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob"></div>
          <div className="absolute top-[-20%] right-[-10%] w-[50%] h-[140%] bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-2000"></div>
          <div className="absolute bottom-[-20%] left-[20%] w-[50%] h-[140%] bg-pink-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-blob animation-delay-4000"></div>
        </div>
      </div>

      {/* Profile Section Overlay */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-24 lg:-mt-32 flex flex-col items-center">
          {/* Circular Profile Picture */}
          <div className="relative">
            <div className="h-32 w-32 lg:h-48 lg:w-48 rounded-full border-4 border-white bg-white shadow-xl overflow-hidden flex items-center justify-center">
              <div className="h-full w-full bg-gradient-to-br from-blue-600 to-blue-800 flex items-center justify-center">
                <span className="text-5xl lg:text-7xl font-bold text-white">
                  {companyName?.charAt(0)}
                </span>
              </div>
            </div>
            {/* Online status indicator */}
            <div className="absolute bottom-4 right-4 h-5 w-5 bg-emerald-500 border-4 border-white rounded-full"></div>
          </div>

          {/* Profile Info */}
          <div className="mt-4 text-center">
            <div className="flex items-center justify-center gap-2">
              <h1 className="text-3xl font-bold text-zinc-900">{companyName}</h1>
              <svg className="w-6 h-6 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                <path d="M6.267 3.455a3.066 3.066 0 001.745-.713 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.713 3.066 3.066 0 012.812 2.812 3.066 3.066 0 00.713 1.745 3.066 3.066 0 010 3.976 3.066 3.066 0 00-.713 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.713 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.713 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.713-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.713-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" />
              </svg>
            </div>
            
            <div className="mt-2 flex flex-wrap items-center justify-center gap-4 text-zinc-500 text-sm">
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m0 10h1m-1 4h1m-1 4h1" />
                </svg>
                <span>{solutionCategory?.[0] || 'AI Solution Provider'}</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>San Francisco, US</span>
              </div>
              <div className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>Joined March 2025</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

