import React from 'react';

export default function VerifiedBadge({ className = "w-4 h-4" }) {
    return (
        <span className={`inline-flex items-center justify-center bg-blue-500 text-white rounded-full p-0.5 shadow-lg shadow-blue-500/30 ${className}`} title="Verified Host">
            <svg viewBox="0 0 20 20" fill="currentColor" className="w-full h-full">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
        </span>
    );
}
