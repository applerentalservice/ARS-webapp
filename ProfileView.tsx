import React, { useState, useRef } from 'react';
import { User, KycStatus } from '../types';

interface ProfileViewProps {
    user: User;
    onUpdateUser: (user: User) => void;
    onLogout: () => void;
    onBack: () => void;
    onShowTerms: () => void;
    onGoToAddMoney: (amount: number) => void;
}

const kycStatusInfo: Record<KycStatus, { text: string; classes: string }> = {
    [KycStatus.VERIFIED]: { text: "Verified", classes: "bg-green-500/20 text-green-400" },
    [KycStatus.PENDING]: { text: "Pending Verification", classes: "bg-yellow-500/20 text-yellow-400" },
    [KycStatus.REJECTED]: { text: "Rejected", classes: "bg-red-500/20 text-red-400" },
    [KycStatus.NOT_SUBMITTED]: { text: "Not Submitted", classes: "bg-gray-500/20 text-gray-400" },
};


export const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser, onLogout, onBack, onShowTerms, onGoToAddMoney }) => {
    const [isEditing, setIsEditing] = useState(false);
    const [name, setName] = useState(user.name);
    const [email, setEmail] = useState(user.email);
    const [phone, setPhone] = useState(user.phoneNumber || '');
    const [secondaryPhone, setSecondaryPhone] = useState(user.secondaryPhoneNumber || '');
    const [addAmount, setAddAmount] = useState('');
    const fileInputRef = useRef<HTMLInputElement>(null);
    
    const handleSave = () => {
        onUpdateUser({ ...user, name, email, phoneNumber: phone, secondaryPhoneNumber: secondaryPhone });
        setIsEditing(false);
    };

    const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const reader = new FileReader();
            reader.onload = (event) => {
                onUpdateUser({ ...user, profilePhotoUrl: event.target?.result as string });
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleAddMoney = () => {
        const amount = parseFloat(addAmount);
        if (!isNaN(amount) && amount > 0) {
            onGoToAddMoney(amount);
            setAddAmount('');
        }
    };

    return (
        <div className="fixed inset-0 bg-background flex flex-col p-6 pt-16">
            <div className="flex items-center mb-6">
                <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-surface-light">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                </button>
                <h1 className="text-3xl font-bold text-on-surface">Profile</h1>
            </div>
            
            <div className="flex-grow overflow-y-auto">
                <div className="bg-surface p-6 rounded-2xl shadow-sm mb-6">
                    <div className="flex items-center justify-between">
                         <div className="flex items-center">
                            <div className="relative">
                                <img src={user.profilePhotoUrl} className="w-20 h-20 rounded-full object-cover" alt="User"/>
                                <button onClick={() => fileInputRef.current?.click()} className="absolute bottom-0 right-0 bg-primary/80 rounded-full p-1.5 hover:bg-primary">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-white" viewBox="0 0 20 20" fill="currentColor"><path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" /><path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" /></svg>
                                </button>
                                <input type="file" ref={fileInputRef} onChange={handlePhotoChange} accept="image/*" className="hidden"/>
                            </div>
                            <div className="ml-4">
                                <p className="text-2xl font-bold text-on-surface">{user.name}</p>
                                <p className="text-on-surface-secondary">{user.email}</p>
                            </div>
                        </div>
                    </div>
                     <div className="mt-4 border-t border-white/10 pt-4 flex justify-between items-center">
                        <span className="text-on-surface-secondary">KYC Status</span>
                        <span className={`text-xs font-semibold px-2 py-1 rounded-full ${kycStatusInfo[user.kycStatus].classes}`}>
                            {kycStatusInfo[user.kycStatus].text}
                        </span>
                    </div>
                </div>

                {isEditing ? (
                    <div className="bg-surface p-6 rounded-2xl shadow-sm mb-6 space-y-4">
                        <h3 className="text-lg font-bold">Edit Information</h3>
                        <div><label>Name</label><input value={name} onChange={e => setName(e.target.value)} className="w-full p-2 mt-1 border border-gray-600 rounded bg-surface-light text-on-surface" /></div>
                        <div><label>Email</label><input value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 mt-1 border border-gray-600 rounded bg-surface-light text-on-surface" /></div>
                        <div><label>Phone</label><input value={phone} onChange={e => setPhone(e.target.value)} className="w-full p-2 mt-1 border border-gray-600 rounded bg-surface-light text-on-surface" /></div>
                        <div><label>Secondary Phone</label><input value={secondaryPhone} onChange={e => setSecondaryPhone(e.target.value)} className="w-full p-2 mt-1 border border-gray-600 rounded bg-surface-light text-on-surface" /></div>
                        <button onClick={handleSave} className="w-full bg-primary text-white p-2 rounded-lg">Save Changes</button>
                        <button onClick={() => setIsEditing(false)} className="w-full bg-gray-600 text-white p-2 rounded-lg mt-2">Cancel</button>
                    </div>
                ) : (
                    <div className="bg-surface p-4 rounded-2xl shadow-sm space-y-1 mb-6">
                        <div className="p-2 flex justify-between"><span className="text-on-surface-secondary">Phone</span><span>{user.phoneNumber}</span></div>
                        <div className="p-2 flex justify-between"><span className="text-on-surface-secondary">Secondary Phone</span><span>{user.secondaryPhoneNumber || 'N/A'}</span></div>
                         <button onClick={() => setIsEditing(true)} className="p-2 flex justify-between w-full hover:bg-surface-light rounded-lg text-left transition-colors text-primary"><span>Edit Information</span></button>
                    </div>
                )}


                <div className="bg-surface p-6 rounded-2xl shadow-sm mb-6">
                     <div className="flex justify-between items-center">
                        <span className="text-lg font-semibold">Wallet Balance</span>
                        <span className="font-bold text-secondary text-2xl">₹{user.walletBalance.toFixed(2)}</span>
                    </div>
                    <div className="mt-4 flex gap-2">
                        <input type="number" value={addAmount} onChange={(e) => setAddAmount(e.target.value)} placeholder="Amount" className="flex-grow p-2 border border-gray-600 rounded bg-surface-light text-on-surface" />
                        <button onClick={handleAddMoney} className="bg-primary text-white px-6 rounded-lg font-semibold">Add Money</button>
                    </div>
                </div>

                <div className="bg-surface p-4 rounded-2xl shadow-sm space-y-1">
                    <button onClick={onShowTerms} className="p-2 flex justify-between w-full hover:bg-surface-light rounded-lg text-left transition-colors">
                        <span>Terms & Conditions</span>
                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface-secondary"><path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" /></svg>
                    </button>
                     <button onClick={onLogout} className="p-2 flex justify-between w-full hover:bg-surface-light rounded-lg text-left text-red-500 transition-colors">
                        <span>Logout</span>
                    </button>
                </div>
            </div>
        </div>
    );
};