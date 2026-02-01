export function EmptySelectedState() {
    return (
        <div className="flex items-center justify-center h-full">
            <div className="text-center max-w-md px-8">
                <div className="w-24 h-24 bg-gradient-to-br from-blue-50 to-teal-50 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
                    <svg
                        className="w-12 h-12 text-blue-400"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                    >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                </div>
                <h3 className="text-xl font-semibold text-zinc-900 mb-2">Select a proposal</h3>
                <p className="text-zinc-500 text-sm">
                    Choose a proposal from the list to view detailed information
                </p>
            </div>
        </div>
    );
}
