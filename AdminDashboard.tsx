import React, { useState } from 'react';
import { User, Vehicle, Ride, KycStatus, VehicleType, VehicleStatus } from '../types';

type AdminView = 'users' | 'vehicles' | 'bookings';

const kycStatusClasses: Record<KycStatus, string> = {
    [KycStatus.VERIFIED]: "bg-green-500/20 text-green-400",
    [KycStatus.PENDING]: "bg-yellow-500/20 text-yellow-400",
    [KycStatus.REJECTED]: "bg-red-500/20 text-red-400",
    [KycStatus.NOT_SUBMITTED]: "bg-gray-500/20 text-gray-400",
};

const paymentStatusClasses = {
    Completed: "bg-green-500/20 text-green-400",
    Pending: "bg-yellow-500/20 text-yellow-400",
}

const KycDocumentsModal: React.FC<{ user: User, onClose: () => void }> = ({ user, onClose }) => (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50" onClick={onClose}>
        <div className="bg-surface rounded-xl shadow-2xl p-6 w-full max-w-lg" onClick={e => e.stopPropagation()}>
            <h3 className="text-xl font-bold text-on-surface mb-4">KYC Documents for {user.name}</h3>
            <div className="space-y-4">
                <div>
                    <h4 className="font-semibold text-on-surface-secondary mb-2">Aadhar Card</h4>
                    {user.aadharUrl ? <img src={user.aadharUrl} alt="Aadhar Document" className="rounded-lg w-full" /> : <p>Not uploaded.</p>}
                </div>
                 <div>
                    <h4 className="font-semibold text-on-surface-secondary mb-2">Driving License</h4>
                    {user.licenseUrl ? <img src={user.licenseUrl} alt="License Document" className="rounded-lg w-full" /> : <p>Not uploaded.</p>}
                </div>
            </div>
            <button onClick={onClose} className="mt-6 w-full bg-primary text-white p-2 rounded-lg">Close</button>
        </div>
    </div>
);


// --- Sub-components for each management view ---

const UserManagement: React.FC<{ users: User[], onUpdateKyc: (userId: number, status: KycStatus) => void }> = ({ users, onUpdateKyc }) => {
    const [selectedUser, setSelectedUser] = useState<User | null>(null);
    return (
        <>
        {selectedUser && <KycDocumentsModal user={selectedUser} onClose={() => setSelectedUser(null)} />}
        <div className="space-y-3">
            {users.map(user => (
                <div key={user.id} className="bg-surface p-4 rounded-lg shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-bold text-on-surface">{user.name}</p>
                            <p className="text-sm text-on-surface-secondary">{user.email}</p>
                             <p className="text-sm text-on-surface-secondary mt-1">Phone: {user.phoneNumber || 'N/A'}</p>
                             {user.secondaryPhoneNumber && <p className="text-sm text-on-surface-secondary">Secondary: {user.secondaryPhoneNumber}</p>}
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full mt-2 inline-block ${kycStatusClasses[user.kycStatus]}`}>
                                {user.kycStatus.replace('_', ' ')}
                            </span>
                        </div>
                        <div className="flex items-center gap-2 flex-wrap justify-end">
                             <button onClick={() => setSelectedUser(user)} className="text-xs bg-gray-600 text-white px-3 py-1 rounded hover:bg-gray-700">View Docs</button>
                            {user.kycStatus === KycStatus.PENDING && (
                                <>
                                    <button onClick={() => onUpdateKyc(user.id, KycStatus.VERIFIED)} className="text-xs bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600">Approve</button>
                                    <button onClick={() => onUpdateKyc(user.id, KycStatus.REJECTED)} className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Reject</button>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            ))}
        </div>
        </>
    );
};

const VehicleManagement: React.FC<{ vehicles: Vehicle[], onUpdateVehicle: (v: Vehicle) => void, onDeleteVehicle: (id: number) => void }> = ({ vehicles, onUpdateVehicle, onDeleteVehicle }) => {
    const [name, setName] = useState('');
    const [type, setType] = useState<VehicleType>(VehicleType.Activa);

    const handleAdd = () => {
        if (!name) return;
        const newVehicle: Vehicle = {
            id: Date.now(),
            name,
            type,
            status: VehicleStatus.Available, // New vehicles are available by default
        };

        switch (type) {
            case VehicleType.Activa: newVehicle.mileage = 45; break;
            case VehicleType.Radeon: newVehicle.mileage = 70; break;
            case VehicleType.EVScooter:
                newVehicle.battery = 100;
                newVehicle.range = 90;
                break;
        }

        onUpdateVehicle(newVehicle);
        setName('');
    };
    
    return (
         <div className="space-y-4">
            <div className="bg-surface p-4 rounded-lg shadow-sm space-y-3">
                <h3 className="font-bold text-on-surface">Add New Vehicle</h3>
                <input value={name} onChange={e => setName(e.target.value)} placeholder="Vehicle Name (e.g., Activa #112)" className="w-full p-2 border border-gray-600 rounded bg-surface-light text-on-surface" />
                <select value={type} onChange={e => setType(e.target.value as VehicleType)} className="w-full p-2 border border-gray-600 rounded bg-surface-light text-on-surface">
                    {Object.values(VehicleType).map(t => <option key={t} value={t}>{t}</option>)}
                </select>
                <button onClick={handleAdd} className="w-full bg-primary text-white p-2 rounded hover:bg-orange-600">Add Vehicle</button>
            </div>
            {vehicles.map(vehicle => (
                <div key={vehicle.id} className="bg-surface p-4 rounded-lg shadow-sm flex justify-between items-center">
                    <div>
                        <p className="font-bold text-on-surface">{vehicle.name}</p>
                        <p className="text-sm text-on-surface-secondary">{vehicle.type}</p>
                    </div>
                    <button onClick={() => onDeleteVehicle(vehicle.id)} className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600">Delete</button>
                </div>
            ))}
        </div>
    );
};

const BookingManagement: React.FC<{ bookings: Ride[], users: User[] }> = ({ bookings, users }) => {
     const getUserName = (userId: number) => users.find(u => u.id === userId)?.name || 'Unknown User';
    return (
        <div className="space-y-3">
            {bookings.length === 0 && <p className="text-center text-on-surface-secondary mt-8">No bookings have been made yet.</p>}
            {bookings.slice().reverse().map(booking => (
                 <div key={booking.id} className="bg-surface p-4 rounded-lg shadow-sm">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="font-bold text-on-surface">{booking.vehicle.name}</p>
                            <p className="text-sm text-on-surface-secondary">User: {getUserName(booking.userId)}</p>
                        </div>
                         <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${paymentStatusClasses[booking.paymentStatus]}`}>
                            {booking.paymentStatus}
                        </span>
                    </div>
                    <div className="mt-2 text-sm text-on-surface-secondary border-t border-white/10 pt-2">
                        <p>Scheduled for: {new Date(booking.startTime).toLocaleString()}</p>
                        <p>Cost: <span className="font-semibold text-on-surface">₹{booking.cost?.toFixed(2)}</span></p>
                    </div>
                 </div>
            ))}
        </div>
    );
};

// --- Main Admin Dashboard Component ---

interface AdminDashboardProps {
    users: User[];
    vehicles: Vehicle[];
    bookings: Ride[];
    onUpdateKyc: (userId: number, status: KycStatus) => void;
    onUpdateVehicle: (v: Vehicle) => void;
    onDeleteVehicle: (id: number) => void;
    onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = (props) => {
    const [view, setView] = useState<AdminView>('users');

    const renderView = () => {
        switch(view) {
            case 'users': return <UserManagement users={props.users} onUpdateKyc={props.onUpdateKyc} />;
            case 'vehicles': return <VehicleManagement vehicles={props.vehicles} onUpdateVehicle={props.onUpdateVehicle} onDeleteVehicle={props.onDeleteVehicle} />;
            case 'bookings': return <BookingManagement bookings={props.bookings} users={props.users} />;
            default: return null;
        }
    };
    
    return (
        <div className="h-screen w-screen bg-background flex flex-col">
            <header className="bg-surface shadow-md p-4 flex justify-between items-center z-10">
                <h1 className="text-xl font-bold text-on-surface">Admin Dashboard</h1>
                <button onClick={props.onLogout} className="text-sm font-medium text-primary hover:underline">Logout</button>
            </header>
            <div className="flex-grow flex flex-col md:flex-row overflow-hidden">
                 <nav className="bg-surface border-b md:border-b-0 md:border-r border-white/10">
                    <div className="flex md:flex-col p-2 md:p-4 md:space-y-2 justify-around md:justify-start">
                        <button onClick={() => setView('users')} className={`px-4 py-2 text-sm font-medium rounded-md w-full text-left transition-colors ${view === 'users' ? 'bg-primary/10 text-primary' : 'text-on-surface-secondary'}`}>Users</button>
                        <button onClick={() => setView('vehicles')} className={`px-4 py-2 text-sm font-medium rounded-md w-full text-left transition-colors ${view === 'vehicles' ? 'bg-primary/10 text-primary' : 'text-on-surface-secondary'}`}>Vehicles</button>
                        <button onClick={() => setView('bookings')} className={`px-4 py-2 text-sm font-medium rounded-md w-full text-left transition-colors ${view === 'bookings' ? 'bg-primary/10 text-primary' : 'text-on-surface-secondary'}`}>Bookings</button>
                    </div>
                </nav>
                <main className="flex-grow p-4 overflow-y-auto">
                    {renderView()}
                </main>
            </div>
        </div>
    );
};