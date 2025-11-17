import React, { useState } from 'react';
import { KycStatus } from '../types';

interface KycUploadViewProps {
    onSubmit: (aadharUrl: string, licenseUrl: string) => void;
    onLogout: () => void;
    onBack: () => void;
}

export const KycUploadView: React.FC<KycUploadViewProps> = ({ onSubmit, onLogout, onBack }) => {
    const [aadhar, setAadhar] = useState<File | null>(null);
    const [license, setLicense] = useState<File | null>(null);

    const handleSubmit = () => {
        if (aadhar && license) {
            // In a real app, you would upload these files and get back URLs.
            // Here, we just mock the URLs.
            onSubmit('https://placehold.co/600x400/orange/white?text=Aadhar', 'https://placehold.co/600x400/blue/white?text=License');
        }
    };

    return (
        <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6 text-center">
            <div className="absolute top-6 left-6">
                <button onClick={onBack} className="p-2 rounded-full hover:bg-surface-light">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                </button>
            </div>
            <h1 className="text-3xl font-bold text-on-surface mb-2">Account Verification</h1>
            <p className="text-on-surface-secondary mb-8 max-w-sm">To start booking rides, please upload your Aadhar and Driving License for verification.</p>
            
            <div className="w-full max-w-sm space-y-4">
                 <label className="w-full flex items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-surface-light">
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setAadhar(e.target.files?.[0] || null)} />
                    <div className="text-center">
                        {aadhar ? (
                            <p className="text-secondary font-semibold">✅ Aadhar: {aadhar.name}</p>
                        ) : (
                            <p className="text-sm text-on-surface-secondary">Click to upload Aadhar</p>
                        )}
                    </div>
                </label>
                 <label className="w-full flex items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-surface-light">
                    <input type="file" accept="image/*" className="hidden" onChange={(e) => setLicense(e.target.files?.[0] || null)} />
                    <div className="text-center">
                        {license ? (
                            <p className="text-secondary font-semibold">✅ License: {license.name}</p>
                        ) : (
                            <p className="text-sm text-on-surface-secondary">Click to upload License</p>
                        )}
                    </div>
                </label>

                <button 
                    onClick={handleSubmit}
                    disabled={!aadhar || !license}
                    className="w-full bg-primary text-white py-4 rounded-xl text-lg font-semibold hover:bg-orange-600 transition-colors shadow-lg disabled:bg-gray-600"
                >
                    Submit for Verification
                </button>
                 <button onClick={onLogout} className="text-on-surface-secondary text-sm">
                    Logout
                </button>
            </div>
        </div>
    );
};


interface KycPendingViewProps {
    status: KycStatus;
    onLogout: () => void;
}

export const KycPendingView: React.FC<KycPendingViewProps> = ({ status, onLogout }) => {
    const isRejected = status === KycStatus.REJECTED;

    return (
        <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6 text-center">
             <div className={`mb-6 p-4 rounded-full ${isRejected ? 'bg-red-500/10' : 'bg-yellow-500/10'}`}>
                {isRejected ? (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                )}
            </div>
            <h1 className="text-3xl font-bold text-on-surface mb-2">
                {isRejected ? 'Verification Failed' : 'Verification Pending'}
            </h1>
            <p className="text-on-surface-secondary mb-8 max-w-sm">
                 {isRejected 
                    ? 'There was an issue with your documents. Please contact support to resolve this.'
                    : 'Your documents are under review. We will notify you once verification is complete. This usually takes 1-2 business days.'
                 }
            </p>
            <button onClick={onLogout} className="text-on-surface-secondary text-sm underline">
                Logout
            </button>
        </div>
    );
};