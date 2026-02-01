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
        className="h-48 lg:h-64 w-full bg-slate-50 relative overflow-hidden border-b border-zinc-100"
      >
        {/* Abstract Geometrics with subtle randomness */}
        <div className="absolute inset-0 opacity-60 pointer-events-none">
          {/* Large Background Shapes */}
          <div
            className="absolute rounded-[80px] mix-blend-multiply opacity-20 filter blur-2xl"
            style={{
              width: '800px',
              height: '800px',
              backgroundColor: '#dbeafe', // blue-100
              left: '-200px',
              top: '-300px',
              transform: `rotate(${companyName.length * 5}deg)`
            }}
          ></div>

          <div
            className="absolute rounded-[100px] mix-blend-multiply opacity-15 filter blur-3xl"
            style={{
              width: '600px',
              height: '600px',
              backgroundColor: '#f0fdfa', // teal-50
              right: '-100px',
              top: '-150px',
              transform: `rotate(-${companyName.length * 7}deg)`
            }}
          ></div>

          {/* Overlapping Squares/Rectangles */}
          <div className="absolute w-[500px] h-[500px] bg-blue-100/40 rounded-[60px] rotate-[15deg] -left-20 -top-40 mix-blend-multiply transition-transform duration-1000"></div>
          <div className="absolute w-[400px] h-[400px] bg-teal-50/60 rounded-[40px] -rotate-[10deg] right-10 -top-20 mix-blend-multiply"></div>

          {/* Decorative Large Frame */}
          <div
            className="absolute border-[1.5px] border-indigo-100/30 rounded-[40px]"
            style={{
              width: '450px',
              height: '450px',
              left: '50%',
              top: '-100px',
              transform: `translateX(-50%) rotate(${companyName.length * 3}deg)`
            }}
          ></div>

          {/* Random 'Threads' */}
          <svg className="absolute inset-0 w-full h-full opacity-30">
            {[...Array(6)].map((_, i) => (
              <path
                key={i}
                d={`M${-100 + (i * 200)} ${-50} Q ${400 + (i * 100)} ${100 + (i * 20)} ${1200} ${300 + (i * 50)}`}
                fill="none"
                stroke="#94a3b8"
                strokeWidth="0.5"
                className="opacity-40"
              />
            ))}
            {[...Array(4)].map((_, i) => (
              <path
                key={`v-${i}`}
                d={`M${200 + (i * 300)} ${-100} L ${100 + (i * 250)} ${500}`}
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="0.5"
                className="opacity-30"
              />
            ))}
          </svg>

          {/* Thread/Line Patterns */}
          <div className="absolute inset-0 flex flex-col justify-around py-4 opacity-20">
            {[...Array(12)].map((_, i) => (
              <div
                key={i}
                className="h-[0.5px] w-full bg-gradient-to-r from-transparent via-slate-300 to-transparent"
                style={{
                  transform: `rotate(${(i * 3) - 15}deg) translateY(${i * 2}px) scale(1.5)`,
                  opacity: (12 - i) / 20
                }}
              />
            ))}
          </div>

          {/* Subtle dots for texture */}
          <div className="absolute inset-0" style={{ backgroundImage: 'radial-gradient(circle, #e2e8f0 0.5px, transparent 0.5px)', backgroundSize: '32px 32px' }}></div>
        </div>
      </div>

      {/* Profile Section Overlay */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative -mt-24 lg:-mt-32 flex flex-col items-center">
          {/* Circular Profile Picture */}
          <div className="relative">
            <div className="h-32 w-32 lg:h-48 lg:w-48 rounded-full border-4 border-white bg-white shadow-xl overflow-hidden flex items-center justify-center">
              <div className="h-full w-full bg-blue-600 flex items-center justify-center">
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

