import React, { useState } from 'react';

interface AddPhoneViewProps {
    onSubmit: (phone: string, secondaryPhone: string) => void;
}

export const AddPhoneView: React.FC<AddPhoneViewProps> = ({ onSubmit }) => {
    const [phone, setPhone] = useState('');
    const [secondaryPhone, setSecondaryPhone] = useState('');
    const [error, setError] = useState('');

    const handleSubmit = () => {
        if (!phone || !/^\d{10}$/.test(phone)) {
            setError('Please enter a valid 10-digit primary phone number.');
            return;
        }
        if (secondaryPhone && !/^\d{10}$/.test(secondaryPhone)) {
            setError('Please enter a valid 10-digit secondary phone number.');
            return;
        }
        setError('');
        onSubmit(phone, secondaryPhone);
    };

    return (
        <div className="fixed inset-0 bg-background flex flex-col items-center justify-center p-6 text-center">
            <h1 className="text-3xl font-bold text-on-surface mb-2">One Last Step</h1>
            <p className="text-on-surface-secondary mb-8 max-w-sm">Please provide your phone number for account security and booking updates.</p>
            
            <div className="w-full max-w-sm space-y-4">
                 <div>
                    <label className="text-sm font-medium text-on-surface-secondary text-left block">Primary Phone Number</label>
                    <input
                        type="tel"
                        value={phone}
                        onChange={e => setPhone(e.target.value)}
                        className="w-full p-3 mt-1 border border-gray-600 rounded-lg bg-surface-light text-on-surface focus:border-primary focus:ring-primary"
                        placeholder="10-digit mobile number"
                        maxLength={10}
                    />
                </div>
                 <div>
                    <label className="text-sm font-medium text-on-surface-secondary text-left block">Secondary Phone Number (Optional)</label>
                    <input
                        type="tel"
                        value={secondaryPhone}
                        onChange={e => setSecondaryPhone(e.target.value)}
                        className="w-full p-3 mt-1 border border-gray-600 rounded-lg bg-surface-light text-on-surface focus:border-primary focus:ring-primary"
                        placeholder="For emergency contact"
                        maxLength={10}
                    />
                </div>

                {error && <p className="text-sm text-red-500">{error}</p>}

                <button 
                    onClick={handleSubmit}
                    className="w-full bg-primary text-white py-4 rounded-xl text-lg font-semibold hover:bg-orange-600 transition-colors shadow-lg"
                >
                    Save & Continue
                </button>
            </div>
        </div>
    );
};
