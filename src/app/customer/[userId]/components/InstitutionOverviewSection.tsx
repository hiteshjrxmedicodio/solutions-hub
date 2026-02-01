"use client";

interface InstitutionOverviewSectionProps {
    institutionName: string;
    institutionType?: string;
    location?: {
        state: string;
        country: string;
    };
}

export function InstitutionOverviewSection({
    institutionName,
    institutionType,
    location,
}: InstitutionOverviewSectionProps) {
    return (
        <div className="space-y-8">
            <div>
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">About the Institution</h3>
                <p className="text-zinc-600 leading-relaxed italic">
                    "{institutionName} is a {institutionType?.toLowerCase() || 'healthcare organization'} focused on delivering quality care and exploring innovative AI solutions."
                </p>
            </div>

            <div className="h-px bg-zinc-100 w-full"></div>

            <div className="space-y-5">
                <h3 className="text-xs font-bold text-zinc-400 uppercase tracking-widest mb-4">Quick Details</h3>

                <div className="grid grid-cols-1 gap-4">
                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-10V4m0 10V4m0 10h1m-1 4h1m-1 4h1" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Type</p>
                            <p className="text-sm text-zinc-900 font-semibold">{institutionType || 'N/A'}</p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-teal-50 flex items-center justify-center text-teal-600">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                            </svg>
                        </div>
                        <div>
                            <p className="text-[10px] text-zinc-400 font-bold uppercase tracking-wider">Location</p>
                            <p className="text-sm text-zinc-900 font-semibold">
                                {location ? `${location.state}, ${location.country}` : 'N/A'}
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
