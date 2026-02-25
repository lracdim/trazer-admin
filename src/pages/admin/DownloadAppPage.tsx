import React from 'react';

export default function DownloadAppPage() {
    return (
        <div className="p-8">
            <div className="max-w-4xl mx-auto">
                <header className="mb-10 text-center">
                    <h1 className="text-3xl font-bold text-white mb-2">Get Trazer Mobile</h1>
                    <p className="text-slate-400">Download the mobile mission interface for your security team.</p>
                </header>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    {/* iOS Section */}
                    <div className="bg-navy-900 border border-navy-700 rounded-2xl p-8 flex flex-col items-center text-center glass-card transition-all hover:border-purple-500/50">
                        <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="currentColor">
                                <path d="M18.71 13c-.02 2.36 1.92 3.5 1.97 3.53-1.09 1.58-2.77 1.8-3.38 1.82-1.47.15-2.86-.87-3.6-1.58-.75.71-1.85 1.56-3.32 1.41-.61-.02-2.3-.24-3.39-1.82.05-.03 1.99-1.17 1.97-3.53-.02-1.95-1.61-2.9-1.63-2.92.89-1.28 2.25-1.42 2.73-1.45 1.14-.11 2.23.68 2.8.68.57 0 1.87-.66 3.14-.53.53.02 2.02.16 3.03 1.63-.02.02-1.61.94-1.61 2.9h.01zM15.47 5.1c.51-.61.85-1.47.76-2.33-.74.03-1.64.49-2.17 1.11-.47.56-.88 1.45-.77 2.29.83.06 1.67-.46 2.18-1.07z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-white mb-2">Trazer for iOS</h2>
                        <p className="text-sm text-slate-400 mb-8">Scan to download from the Apple App Store.</p>

                        <div className="bg-white p-4 rounded-xl mb-8 shadow-inner shadow-black/10">
                            {/* Placeholder for QR Code */}
                            <div className="w-40 h-40 bg-slate-200 rounded flex items-center justify-center border-2 border-dashed border-slate-400">
                                <p className="text-[10px] text-slate-500 font-bold uppercase">QR Code Placeholder</p>
                            </div>
                        </div>

                        <button className="w-full py-4 bg-white text-navy-950 font-bold rounded-xl hover:bg-slate-200 transition-colors flex items-center justify-center gap-2">
                            <span>App Store</span>
                        </button>
                    </div>

                    {/* Android Section */}
                    <div className="bg-navy-900 border border-navy-700 rounded-2xl p-8 flex flex-col items-center text-center glass-card transition-all hover:border-blue-500/50">
                        <div className="w-16 h-16 bg-blue-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                            <svg width="32" height="32" viewBox="0 0 24 24" fill="white">
                                <path d="M17.523 15.3414L20.355 20.2464C20.575 20.6274 20.443 21.1144 20.062 21.3344C19.681 21.5544 19.194 21.4224 18.974 21.0414L16.13 16.1144C14.864 16.6664 13.468 16.9744 12 16.9744C10.532 16.9744 9.136 16.6664 7.87 16.1144L5.026 21.0414C4.806 21.4224 4.319 21.5544 3.938 21.3344C3.557 21.1144 3.425 20.6274 3.645 20.2464L6.477 15.3414C4.088 13.8434 2.5 11.2334 2.5 8.24341C2.5 7.97041 2.515 7.70141 2.545 7.43641H21.455C21.485 7.70141 21.5 7.97041 21.5 8.24341C21.5 11.2334 19.912 13.8434 17.523 15.3414ZM7 11.2434C7.55228 11.2434 8 10.7957 8 10.2434C8 9.69112 7.55228 9.24341 7 9.24341C6.44772 9.24341 6 9.69112 6 10.2434C6 10.7957 6.44772 11.2434 7 11.2434ZM17 11.2434C17.5523 11.2434 18 10.7957 18 10.2434C18 9.69112 17.5523 9.24341 17 9.24341C16.4477 9.24341 16 9.69112 16 10.2434C16 10.7957 16.4477 11.2434 17 11.2434ZM15.312 2.24341L16.711 3.64341C16.898 3.83041 16.898 4.13441 16.711 4.32141L15.312 5.72141C15.125 5.90841 14.821 5.90841 14.634 5.72141L13.235 4.32141C13.048 4.13441 13.048 3.83041 13.235 3.64341L14.634 2.24341C14.821 2.05641 15.125 2.05641 15.312 2.24341ZM8.688 2.24341L10.087 3.64341C10.274 3.83041 10.274 4.13441 10.087 4.32141L8.688 5.72141C8.501 5.90841 8.197 5.90841 8.01 5.72141L6.611 4.32141C6.424 4.13441 6.424 3.83041 6.611 3.64341L8.01 2.24341C8.197 2.05641 8.501 2.05641 8.688 2.24341Z" />
                            </svg>
                        </div>
                        <h2 className="text-xl font-bold text-white mb-2">Trazer for Android</h2>
                        <p className="text-sm text-slate-400 mb-8">Scan to download from the Google Play Store.</p>

                        <div className="bg-white p-4 rounded-xl mb-8 shadow-inner shadow-black/10">
                            {/* Placeholder for QR Code */}
                            <div className="w-40 h-40 bg-slate-200 rounded flex items-center justify-center border-2 border-dashed border-slate-400">
                                <p className="text-[10px] text-slate-500 font-bold uppercase">QR Code Placeholder</p>
                            </div>
                        </div>

                        <button className="w-full py-4 bg-blue-600 text-white font-bold rounded-xl hover:bg-blue-700 transition-colors flex items-center justify-center gap-2">
                            <span>Google Play</span>
                        </button>
                    </div>
                </div>

                <div className="mt-12 bg-navy-900/50 border border-navy-700 rounded-2xl p-8 backdrop-blur-sm">
                    <h3 className="text-lg font-bold text-white mb-6">Security Requirements</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-purple-500/10 flex items-center justify-center text-purple-400">
                                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M12 15V17M12 7V13M21 12C21 16.9706 16.9706 21 12 21C7.02944 21 3 16.9706 3 12C3 7.02944 7.02944 3 12 3C16.9706 3 21 7.02944 21 12Z" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-200">Authorized Devices Only</h4>
                                <p className="text-xs text-slate-500 mt-1">App login requires a valid badge ID and authorized credentials from headquarters.</p>
                            </div>
                        </div>
                        <div className="flex gap-4">
                            <div className="flex-shrink-0 w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
                                <svg width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
                                    <path d="M17.657 16.657L13.414 20.9a1.998 1.998 0 0 1-2.827 0l-4.244-4.243a8 8 0 1 1 11.314 0z" strokeLinecap="round" strokeLinejoin="round" />
                                    <path d="M15 11a3 3 0 1 1-6 0 3 3 0 0 1 6 0z" strokeLinecap="round" strokeLinejoin="round" />
                                </svg>
                            </div>
                            <div>
                                <h4 className="text-sm font-bold text-slate-200">Location Services</h4>
                                <p className="text-xs text-slate-500 mt-1">The app requires GPS permissions to be set to "Always Allow" for active patrol tracking.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
