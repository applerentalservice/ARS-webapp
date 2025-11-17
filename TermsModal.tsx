import React from 'react';

interface TermsModalProps {
    onClose: () => void;
}

export const TermsModal: React.FC<TermsModalProps> = ({ onClose }) => (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
        <div className="bg-surface rounded-xl shadow-2xl p-6 w-full max-w-lg m-4" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-bold text-on-surface">Terms & Conditions</h2>
                <button onClick={onClose} className="p-1 rounded-full hover:bg-surface-light">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-on-surface-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>
            </div>
            <div className="max-h-[60vh] overflow-y-auto space-y-4 text-on-surface-secondary pr-2">
                <h3 className="font-bold text-on-surface">1. User Agreement</h3>
                <p>By using our service, you agree to these terms. You must be 18 years or older to rent a vehicle. You are responsible for the vehicle during your rental period.</p>
                
                <h3 className="font-bold text-on-surface">2. Vehicle-specific Guidelines</h3>
                <p><strong>Activa/Radeon:</strong> Please follow all traffic laws. Do not perform stunts. Park in designated areas only. A valid two-wheeler license is required.</p>
                <p><strong>EV Scooters:</strong> Always wear a helmet. Do not ride on sidewalks. Be aware of battery levels and plan your trip accordingly. The maximum speed must not exceed local regulations.</p>
                
                <h3 className="font-bold text-on-surface">3. Payments and Charges</h3>
                <p>All payments are processed via UPI or Wallet. Late returns will incur additional charges. Any damage to the vehicle will be assessed and charged to your account.</p>

                <h3 className="font-bold text-on-surface">4. Prohibited Activities</h3>
                <p>Using the vehicle for commercial purposes, racing, or any illegal activity is strictly prohibited. Sub-letting the vehicle is not allowed.</p>
                
                <p className="mt-4 font-bold text-on-surface">[INSERT YOUR FULL TERMS & CONDITIONS HERE]</p>
            </div>
        </div>
    </div>
);
