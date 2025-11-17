import React from 'react';

interface AddMoneyViewProps {
    amount: number;
    onConfirm: () => void;
    onBack: () => void;
}

export const AddMoneyView: React.FC<AddMoneyViewProps> = ({ amount, onConfirm, onBack }) => {
    const upiId = "vmtamilnadu1-1@okhdfcbank";
    const payeeName = "Apple Bike Rental Wallet";
    const note = `Add ₹${amount.toFixed(2)} to wallet`;

    const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${amount.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(upiString)}&bgcolor=1E1E1E&color=E0E0E0&qzone=1`;

    return (
        <div className="fixed inset-0 bg-background flex flex-col p-6 pt-16 text-center">
            <div className="flex items-center mb-6 absolute top-4 left-4">
                <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-surface-light">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                </button>
            </div>
            <h1 className="text-3xl font-bold text-on-surface">Add Money to Wallet</h1>
            <p className="text-on-surface-secondary mt-2">Scan the QR code or use your favorite UPI app</p>
            
            <div className="flex-grow flex flex-col items-center justify-center">
                <div className="bg-surface p-4 rounded-2xl shadow-lg">
                    <img src={qrUrl} alt="UPI QR Code" width="256" height="256" />
                </div>
                <p className="mt-4 font-semibold text-on-surface">Amount to Add</p>
                <p className="text-5xl font-bold text-primary mb-4">₹{amount.toFixed(2)}</p>
                <p className="text-sm text-on-surface-secondary">UPI ID: {upiId}</p>
            </div>

            <div className="pb-4 space-y-3">
                 <a 
                    href={upiString}
                    className="w-full bg-surface text-primary border border-primary py-4 rounded-xl text-lg font-semibold hover:bg-primary/10 transition-colors shadow-sm flex items-center justify-center gap-2"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 1.5a.75.75 0 0 0-1.5 0v1.518A3 3 0 0 0 7.5 6h5a3 3 0 0 0-1.75-2.982V1.5ZM9.25 3h1.5v1.171a3.001 3.001 0 0 0 1.25.437V3.5h-4v1.108c.442-.263.92-.418 1.418-.466A3.002 3.002 0 0 0 9.25 4.5v-.329V3ZM7.5 7.5A2.5 2.5 0 0 0 5 10v2.5a2.5 2.5 0 0 0 2.5 2.5h5A2.5 2.5 0 0 0 15 12.5V10A2.5 2.5 0 0 0 12.5 7.5h-5Zm-1.5 5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v.75a.75.75 0 0 1-1.5 0V12a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v.75a.75.75 0 0 1-1.5 0V12.5Z" /></svg>
                    Pay with UPI App
                </a>
                 <button onClick={onConfirm} className="w-full bg-primary text-white py-3 rounded-xl text-md font-semibold hover:bg-orange-600 transition-colors">
                    I've Paid, Update Wallet
                </button>
            </div>
        </div>
    );
};