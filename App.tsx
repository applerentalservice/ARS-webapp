import React, { useState, useCallback, useMemo } from 'react';
import { AppView, Vehicle, Ride, PricingMode, User, UserRole, KycStatus, VehicleStatus } from './types';
import { VEHICLES as INITIAL_VEHICLES, PRICING, MOCK_USERS } from './constants';
import { VehicleSheet } from './components/VehicleSheet';
import { RideView } from './components/RideView';
import { SummaryView } from './components/SummaryView';
import { BikeIcon, ScooterIcon, EVScooterIcon } from './components/Icons';
import { sendBookingNotificationToAdmins, sendBookingConfirmationToCustomer } from './services/notificationService';
import { AuthScreen } from './components/AuthScreen';
import { AdminDashboard } from './components/AdminDashboard';
import { KycUploadView, KycPendingView } from './components/KycViews';
import { ProfileView } from './components/ProfileView';
import { AddPhoneView } from './components/AddPhoneView';
import { TermsModal } from './components/TermsModal';
import { AddMoneyView } from './components/AddMoneyView';

// --- Helper Functions ---
const calculateCost = (ride: Ride, endTime: number): number => {
  const { vehicle, pricingMode, startTime } = ride;
  const rates = PRICING[vehicle.type];

  if (pricingMode === PricingMode.DailyPass) {
    const day = new Date(startTime).getDay();
    const isWeekend = day === 0 || day === 6;
    return isWeekend ? rates.dailyPassWeekend : rates.dailyPassWeekday;
  }
  
  const durationMs = endTime - startTime;
  const durationHours = durationMs / (1000 * 60 * 60);
  return durationHours * rates.perHour;
};

const isSlotAvailable = (vehicleId: number, desiredStartTime: number, durationHours: number, allBookings: Ride[]): boolean => {
    const desiredEndTime = desiredStartTime + durationHours * 60 * 60 * 1000;

    const vehicleBookings = allBookings.filter(b => b.vehicle.id === vehicleId);

    for (const booking of vehicleBookings) {
        const bookingDurationHours = booking.pricingMode === PricingMode.DailyPass ? 12 : booking.durationHours || 1;
        const bookingEndTime = booking.startTime + bookingDurationHours * 60 * 60 * 1000;

        // Check for overlap: (StartA < EndB) and (EndA > StartB)
        if (desiredStartTime < bookingEndTime && desiredEndTime > booking.startTime) {
            return false; // Found an overlapping booking
        }
    }

    return true; // No conflicts found
};


// --- Child Components ---

const statusInfo: Record<VehicleStatus, { text: string; classes: string }> = {
    [VehicleStatus.Available]: { text: "Available", classes: "bg-green-500/20 text-green-400" },
    [VehicleStatus.InUse]: { text: "In Use", classes: "bg-yellow-500/20 text-yellow-400" },
    [VehicleStatus.Maintenance]: { text: "Maintenance", classes: "bg-red-500/20 text-red-400" },
};

const KycPrompt: React.FC<{ status: KycStatus; onVerify: () => void }> = ({ status, onVerify }) => {
    if (status === KycStatus.VERIFIED) return null;

    const message = status === KycStatus.NOT_SUBMITTED
        ? "Verify your account to start booking rides."
        : "Your document verification is pending.";

    return (
        <div className="bg-yellow-500/10 text-yellow-400 p-3 rounded-lg flex items-center justify-between mb-4">
            <p className="text-sm font-medium">{message}</p>
            {status === KycStatus.NOT_SUBMITTED && (
                <button onClick={onVerify} className="text-sm font-bold text-yellow-300 underline">Verify Now</button>
            )}
        </div>
    );
};

const HomeView: React.FC<{ 
    vehicles: Vehicle[], 
    onSelectVehicle: (v: Vehicle) => void, 
    bookings: Ride[], 
    currentUser: User,
    onVerifyClick: () => void
}> = ({ vehicles, onSelectVehicle, bookings, currentUser, onVerifyClick }) => {
    const getIcon = (vehicle: Vehicle) => {
        switch(vehicle.type) {
            case 'Activa': return <BikeIcon className="h-8 w-8 text-primary" />;
            case 'Radeon': return <ScooterIcon className="h-8 w-8 text-primary" />;
            case 'EV Scooter': return <EVScooterIcon className="h-8 w-8 text-primary" />;
        }
    };

    return (
        <div className="p-6 pt-16 bg-background h-full overflow-y-auto pb-24">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold text-on-surface">Available Vehicles</h1>
            </div>
             <KycPrompt status={currentUser.kycStatus} onVerify={onVerifyClick} />
            <div className="space-y-4">
                {vehicles.map(vehicle => {
                    const upcomingBookings = bookings.filter(b => b.vehicle.id === vehicle.id && b.startTime > Date.now());
                    const currentStatus = statusInfo[vehicle.status];
                    return (
                        <button
                            key={vehicle.id}
                            onClick={() => onSelectVehicle(vehicle)}
                            className="w-full bg-surface p-4 rounded-xl shadow-md flex items-center text-left hover:bg-surface-light transition-colors"
                        >
                            <div className="p-3 bg-primary/10 rounded-lg mr-4">
                                {getIcon(vehicle)}
                            </div>
                            <div className="flex-grow">
                                <p className="font-semibold text-on-surface text-lg">{vehicle.name}</p>
                                <div className="flex items-center gap-2 mt-1">
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${currentStatus.classes}`}>
                                        {currentStatus.text}
                                    </span>
                                    {upcomingBookings.length > 0 && (
                                        <span className="text-xs font-semibold text-blue-400 bg-blue-500/20 px-2 py-0.5 rounded-full">
                                            Scheduled
                                        </span>
                                    )}
                                </div>
                            </div>
                            <div className="text-right space-y-1">
                                {vehicle.range && (
                                    <p className="text-sm text-on-surface-secondary">{vehicle.range} km range</p>
                                )}
                                {vehicle.mileage && (
                                    <p className="text-sm text-on-surface-secondary">{vehicle.mileage} km/l</p>
                                )}
                            </div>
                        </button>
                    )
                })}
            </div>
        </div>
    );
};

const ScheduleView: React.FC<{
  bookingDetails: { vehicle: Vehicle, pricingMode: PricingMode },
  onConfirm: (details: { date: string, time: string, duration: number, cost: number }) => void,
  onBack: () => void,
  isSlotAvailable: (startTime: number, duration: number) => boolean;
}> = ({ bookingDetails, onConfirm, onBack, isSlotAvailable: checkAvailability }) => {
  const { vehicle, pricingMode } = bookingDetails;
  const today = new Date().toISOString().split('T')[0];
  const [date, setDate] = useState(today);
  const [time, setTime] = useState('09:00');
  const [duration, setDuration] = useState(1); // in hours
  const [error, setError] = useState('');
  const [termsAgreed, setTermsAgreed] = useState(false);
  const [showTerms, setShowTerms] = useState(false);

  const cost = useMemo(() => {
    const rates = PRICING[vehicle.type];
    if (pricingMode === PricingMode.DailyPass) {
      const day = new Date(date).getDay();
      const isWeekend = day === 0 || day === 6;
      return isWeekend ? rates.dailyPassWeekend : rates.dailyPassWeekday;
    }
    return rates.perHour * duration;
  }, [vehicle, pricingMode, date, duration]);

  const handleConfirm = () => {
    setError('');
    const selectedStartTime = new Date(`${date}T${time}`).getTime();
    const rideDuration = pricingMode === PricingMode.DailyPass ? 12 : duration;

    if (selectedStartTime < Date.now()) {
        setError("Cannot book a time in the past.");
        return;
    }

    if (!checkAvailability(selectedStartTime, rideDuration)) {
        setError("This time slot is unavailable. Please choose another time.");
        return;
    }
    onConfirm({ date, time, duration: rideDuration, cost });
  };


  return (
    <>
    {showTerms && <TermsModal onClose={() => setShowTerms(false)} />}
    <div className="fixed inset-0 bg-background flex flex-col p-6 pt-16">
      <div className="flex items-center mb-6">
          <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-surface-light">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
          </button>
          <h1 className="text-3xl font-bold text-on-surface">Schedule Your Ride</h1>
      </div>
      <div className="flex-grow overflow-y-auto">
        <div className="bg-surface p-4 rounded-xl shadow-sm mb-6">
            <p className="text-on-surface-secondary">Vehicle</p>
            <p className="font-bold text-xl text-on-surface">{vehicle.name}</p>
            <p className="text-primary font-semibold mt-1">{pricingMode}</p>
        </div>

        <div>
            <label className="font-semibold text-on-surface mb-2 block">Select Date</label>
            <input type="date" value={date} min={today} onChange={e => setDate(e.target.value)} className="w-full p-3 border border-gray-600 rounded-lg bg-surface text-on-surface mb-6"/>

            <label className="font-semibold text-on-surface mb-2 block">Select Time</label>
            <input 
              type="time" 
              value={time} 
              onChange={e => setTime(e.target.value)} 
              className="w-full p-3 border border-gray-600 rounded-lg bg-surface text-on-surface mb-6"
            />
            
            {pricingMode === PricingMode.PerHour && (
              <>
                <label className="font-semibold text-on-surface mb-2 block">Select Duration (Hours)</label>
                <div className="flex items-center space-x-4 mb-6">
                  <button onClick={() => setDuration(d => Math.max(1, d - 1))} className="p-2 w-10 h-10 bg-surface-light rounded-full font-bold text-lg text-on-surface">-</button>
                  <span className="text-xl font-bold w-12 text-center text-on-surface">{duration} hr</span>
                  <button onClick={() => setDuration(d => d + 1)} className="p-2 w-10 h-10 bg-surface-light rounded-full font-bold text-lg text-on-surface">+</button>
                </div>
              </>
            )}
        </div>
      </div>
      <div className="py-4">
        <div className="flex items-center mb-4">
            <input id="terms" type="checkbox" checked={termsAgreed} onChange={() => setTermsAgreed(!termsAgreed)} className="h-4 w-4 rounded border-gray-300 text-primary focus:ring-primary" />
            <label htmlFor="terms" className="ml-2 block text-sm text-on-surface-secondary">
                I agree to the <button onClick={() => setShowTerms(true)} className="font-medium text-primary hover:underline">Terms & Conditions</button>.
            </label>
        </div>
        {error && <p className="text-sm text-red-500 text-center mb-3">{error}</p>}
        <div className="flex justify-between items-center mb-4">
          <span className="text-lg text-on-surface-secondary">Total Price</span>
          <span className="text-3xl font-bold text-primary">₹{cost.toFixed(2)}</span>
        </div>
        <button onClick={handleConfirm} disabled={!termsAgreed} className="w-full bg-primary text-white py-4 rounded-xl text-lg font-semibold hover:bg-orange-600 disabled:bg-gray-600 disabled:cursor-not-allowed">
          Confirm & Proceed to Pay
        </button>
      </div>
    </div>
    </>
  );
};

const PaymentView: React.FC<{
    bookingDetails: { vehicle: Vehicle, cost: number },
    walletBalance: number,
    onComplete: () => void,
    onPayWithWallet: () => void,
    onBack: () => void,
}> = ({ bookingDetails, walletBalance, onComplete, onPayWithWallet, onBack }) => {
    const { vehicle, cost } = bookingDetails;
    const upiId = "vmtamilnadu1-1@okhdfcbank";
    const payeeName = "Apple Bike Rental";
    const note = `Booking for ${vehicle.name}`;

    const upiString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${cost.toFixed(2)}&cu=INR&tn=${encodeURIComponent(note)}`;
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=256x256&data=${encodeURIComponent(upiString)}&bgcolor=1E1E1E&color=E0E0E0&qzone=1`;

    const canPayWithWallet = walletBalance >= cost;

    return (
        <div className="fixed inset-0 bg-background flex flex-col p-6 pt-16 text-center">
            <div className="flex items-center mb-6 absolute top-4 left-4">
                <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-surface-light">
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
                </button>
            </div>
            <h1 className="text-3xl font-bold text-on-surface">Complete Payment</h1>
            <p className="text-on-surface-secondary mt-2">Scan the QR code or use your favorite UPI app</p>
            
            <div className="flex-grow flex flex-col items-center justify-center">
                <div className="bg-surface p-4 rounded-2xl shadow-lg">
                    <img src={qrUrl} alt="UPI QR Code" width="256" height="256" />
                </div>
                <p className="mt-4 font-semibold text-on-surface">Total Amount</p>
                <p className="text-5xl font-bold text-primary mb-4">₹{cost.toFixed(2)}</p>
                <p className="text-sm text-on-surface-secondary">UPI ID: {upiId}</p>
            </div>

            <div className="pb-4 space-y-3">
                 <button 
                    onClick={onPayWithWallet}
                    disabled={!canPayWithWallet}
                    className="w-full bg-secondary text-black py-4 rounded-xl text-lg font-semibold transition-colors shadow-lg flex items-center justify-center gap-2 disabled:bg-gray-600 disabled:cursor-not-allowed"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M3.5 4.5a.5.5 0 0 0-1 0v11a.5.5 0 0 0 1 0v-11ZM17.5 4.5a.5.5 0 0 0-1 0v11a.5.5 0 0 0 1 0v-11ZM4 10a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1v-1Z" /></svg>
                    Pay with Wallet (Balance: ₹{walletBalance.toFixed(2)})
                </button>
                 <a 
                    href={upiString}
                    className="w-full bg-surface text-primary border border-primary py-4 rounded-xl text-lg font-semibold hover:bg-primary/10 transition-colors shadow-sm flex items-center justify-center gap-2"
                 >
                    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor" className="w-5 h-5"><path d="M10.75 1.5a.75.75 0 0 0-1.5 0v1.518A3 3 0 0 0 7.5 6h5a3 3 0 0 0-1.75-2.982V1.5ZM9.25 3h1.5v1.171a3.001 3.001 0 0 0 1.25.437V3.5h-4v1.108c.442-.263.92-.418 1.418-.466A3.002 3.002 0 0 0 9.25 4.5v-.329V3ZM7.5 7.5A2.5 2.5 0 0 0 5 10v2.5a2.5 2.5 0 0 0 2.5 2.5h5A2.5 2.5 0 0 0 15 12.5V10A2.5 2.5 0 0 0 12.5 7.5h-5Zm-1.5 5a1 1 0 0 1 1-1h5a1 1 0 0 1 1 1v.75a.75.75 0 0 1-1.5 0V12a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1v.75a.75.75 0 0 1-1.5 0V12.5Z" /></svg>
                    Pay with UPI App
                </a>
                 <button onClick={onComplete} className="w-full bg-gray-700 text-on-surface py-3 rounded-xl text-md font-semibold hover:bg-gray-600 transition-colors">
                    I've Paid with UPI, Go to Home
                </button>
            </div>
        </div>
    );
};


const HistoryView: React.FC<{ rides: Ride[], onBack: () => void }> = ({ rides, onBack }) => {
    const formatDateTime = (ts: number) => new Date(ts).toLocaleString();
    return (
    <div className="fixed inset-0 bg-background flex flex-col p-6 pt-16">
        <div className="flex items-center mb-6">
            <button onClick={onBack} className="mr-4 p-2 rounded-full hover:bg-surface-light">
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6 text-on-surface"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 19.5 8.25 12l7.5-7.5" /></svg>
            </button>
            <h1 className="text-3xl font-bold text-on-surface">Ride History</h1>
        </div>
        {rides.length === 0 ? (
            <div className="flex-grow flex items-center justify-center text-on-surface-secondary">No rides yet.</div>
        ) : (
            <ul className="space-y-4 overflow-y-auto">
                {rides.slice().reverse().map(ride => (
                    <li key={ride.id} className="bg-surface p-4 rounded-xl shadow-sm">
                        <div className="flex justify-between items-center">
                            <p className="font-semibold text-on-surface">{ride.vehicle.name}</p>
                            <p className="font-bold text-primary text-lg">₹{ride.cost?.toFixed(2)}</p>
                        </div>
                        <p className="text-sm text-on-surface-secondary mt-1">{formatDateTime(ride.startTime)}</p>
                    </li>
                ))}
            </ul>
        )}
    </div>
)};


const BottomNav: React.FC<{ activeView: AppView, setView: (view: AppView) => void }> = ({ activeView, setView }) => (
    <div className="fixed bottom-0 left-0 right-0 bg-surface/80 backdrop-blur-lg p-2 shadow-[0_-2px_10px_rgba(0,0,0,0.2)] border-t border-white/10">
        <div className="flex justify-around">
            <button onClick={() => setView(AppView.Home)} className={`flex flex-col items-center p-2 rounded-lg w-20 transition-colors ${activeView === AppView.Home ? 'text-primary' : 'text-on-surface-secondary'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="m2.25 12 8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h7.5" /></svg>
                <span className="text-xs font-medium mt-1">Home</span>
            </button>
            <button onClick={() => setView(AppView.History)} className={`flex flex-col items-center p-2 rounded-lg w-20 transition-colors ${activeView === AppView.History ? 'text-primary' : 'text-on-surface-secondary'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z" /></svg>
                <span className="text-xs font-medium mt-1">History</span>
            </button>
            <button onClick={() => setView(AppView.Profile)} className={`flex flex-col items-center p-2 rounded-lg w-20 transition-colors ${activeView === AppView.Profile ? 'text-primary' : 'text-on-surface-secondary'}`}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor" className="w-7 h-7"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 1 1-7.5 0 3.75 3.75 0 0 1 7.5 0ZM4.501 20.118a7.5 7.5 0 0 1 14.998 0A17.933 17.933 0 0 1 12 21.75c-2.676 0-5.216-.584-7.499-1.632Z" /></svg>
                <span className="text-xs font-medium mt-1">Profile</span>
            </button>
        </div>
    </div>
);

// --- Main App Component ---

interface BookingDetails {
    vehicle: Vehicle;
    pricingMode: PricingMode;
    date?: string;
    time?: string;
    duration?: number;
    cost?: number;
}

function App() {
  const [currentView, setCurrentView] = useState<AppView>(AppView.Auth);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [users, setUsers] = useState<User[]>(MOCK_USERS);
  const [vehicles, setVehicles] = useState<Vehicle[]>(INITIAL_VEHICLES);
  const [showTermsModal, setShowTermsModal] = useState(false);

  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [activeRide, setActiveRide] = useState<Ride | null>(null);
  const [rideHistory, setRideHistory] = useState<Ride[]>([]);
  const [bookingDetails, setBookingDetails] = useState<BookingDetails | null>(null);
  const [walletAddAmount, setWalletAddAmount] = useState<number>(0);


  const isUserVerified = currentUser?.kycStatus === KycStatus.VERIFIED;

  // --- Auth Handlers ---
  const handleLogin = useCallback((email: string, pass: string): boolean => {
      const user = users.find(u => u.email === email && u.password === pass);
      if (user) {
          setCurrentUser(user);
          if (user.role === UserRole.ADMIN) {
              setCurrentView(AppView.AdminDashboard);
          } else {
              setCurrentView(AppView.Home);
          }
          return true;
      }
      return false;
  }, [users]);

  const handleSignUp = useCallback((name: string, email: string, pass: string): boolean => {
      if (users.some(u => u.email === email)) {
          return false;
      }
      const newUser: User = {
          id: Date.now(),
          name,
          email,
          password: pass,
          role: UserRole.USER,
          kycStatus: KycStatus.NOT_SUBMITTED,
          walletBalance: 0,
          profilePhotoUrl: `https://i.pravatar.cc/150?u=${email}`
      };
      setUsers(prev => [...prev, newUser]);
      setCurrentUser(newUser);
      setCurrentView(AppView.AddPhone); // New step after signup
      return true;
  }, [users]);
  
  const handleAddPhone = useCallback((phone: string, secondaryPhone: string) => {
    if (currentUser) {
        const updatedUser = { ...currentUser, phoneNumber: phone, secondaryPhoneNumber: secondaryPhone };
        setCurrentUser(updatedUser);
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
        setCurrentView(AppView.Home);
    }
  }, [currentUser]);

  const handleLogout = useCallback(() => {
    setCurrentUser(null);
    setCurrentView(AppView.Auth);
  }, []);

  const handleUpdateProfile = useCallback((updatedUser: User) => {
    setCurrentUser(updatedUser);
    setUsers(prevUsers => prevUsers.map(u => u.id === updatedUser.id ? updatedUser : u));
  }, []);

  // --- KYC Handlers ---
  const handleKycSubmit = useCallback((aadharUrl: string, licenseUrl: string) => {
    if (currentUser) {
        const updatedUser = { ...currentUser, kycStatus: KycStatus.PENDING, aadharUrl, licenseUrl };
        setCurrentUser(updatedUser);
        setUsers(prev => prev.map(u => u.id === currentUser.id ? updatedUser : u));
        setCurrentView(AppView.Home);
    }
  }, [currentUser]);

  // --- Wallet Handlers ---
  const handleGoToAddMoney = useCallback((amount: number) => {
    setWalletAddAmount(amount);
    setCurrentView(AppView.AddToWallet);
  }, []);
  
  const handleConfirmWalletTopUp = useCallback(() => {
      if (currentUser && walletAddAmount > 0) {
          const updatedUser = { ...currentUser, walletBalance: currentUser.walletBalance + walletAddAmount };
          handleUpdateProfile(updatedUser);
      }
      setWalletAddAmount(0);
      setCurrentView(AppView.Profile);
  }, [currentUser, walletAddAmount, handleUpdateProfile]);


  // --- Admin Handlers ---
  const handleUpdateKycStatus = useCallback((userId: number, status: KycStatus) => {
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, kycStatus: status } : u));
  }, []);
  
  const handleUpdateVehicle = useCallback((vehicle: Vehicle) => {
      setVehicles(prev => {
          const exists = prev.some(v => v.id === vehicle.id);
          if (exists) {
              return prev.map(v => v.id === vehicle.id ? vehicle : v);
          }
          return [...prev, { ...vehicle, id: Date.now() }];
      });
  }, []);
  
  const handleDeleteVehicle = useCallback((vehicleId: number) => {
      setVehicles(prev => prev.filter(v => v.id !== vehicleId));
  }, []);

  // --- Ride Handlers ---
  const handleSelectVehicle = useCallback((vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
  }, []);

  const handleCloseSheet = useCallback(() => {
    setSelectedVehicle(null);
  }, []);

  const handleScheduleRide = useCallback((vehicle: Vehicle, pricingMode: PricingMode) => {
    if (!currentUser?.phoneNumber) {
        setCurrentView(AppView.AddPhone);
        setSelectedVehicle(null);
        return;
    }
    if (!isUserVerified) {
        setCurrentView(AppView.KycUpload);
        setSelectedVehicle(null);
        return;
    }
    if (vehicle.status !== VehicleStatus.Available) return;
    
    setBookingDetails({ vehicle, pricingMode });
    setSelectedVehicle(null);
    setCurrentView(AppView.Schedule);
  }, [isUserVerified, currentUser]);
  
  const handleConfirmBooking = useCallback((details: { date: string, time: string, duration: number, cost: number }) => {
    if (bookingDetails) {
      setBookingDetails(prev => ({ ...prev!, ...details }));
      setCurrentView(AppView.Payment);
    }
  }, [bookingDetails]);

  const completeBooking = useCallback(() => {
     if(currentUser && bookingDetails && bookingDetails.date && bookingDetails.time && bookingDetails.cost && bookingDetails.duration) {
      const scheduledStartTime = new Date(`${bookingDetails.date}T${bookingDetails.time}`).getTime();
      const newBooking: Ride = {
        id: Date.now(),
        userId: currentUser.id,
        vehicle: bookingDetails.vehicle,
        startTime: scheduledStartTime,
        pricingMode: bookingDetails.pricingMode,
        cost: bookingDetails.cost,
        paymentStatus: 'Completed',
        durationHours: bookingDetails.duration,
      };
      setRideHistory(prev => [...prev, newBooking]);
      sendBookingNotificationToAdmins(newBooking);
      sendBookingConfirmationToCustomer(currentUser, newBooking);
      alert('Booking successful! A confirmation has been sent to your email.');
    }
    setBookingDetails(null);
    setCurrentView(AppView.Home);
  }, [bookingDetails, currentUser]);

  const handlePaymentSuccess = useCallback(() => {
    completeBooking();
  }, [completeBooking]);
  
  const handlePayWithWallet = useCallback(() => {
      if (currentUser && bookingDetails?.cost && currentUser.walletBalance >= bookingDetails.cost) {
          const updatedUser = { ...currentUser, walletBalance: currentUser.walletBalance - bookingDetails.cost };
          handleUpdateProfile(updatedUser);
          completeBooking();
      }
  }, [currentUser, bookingDetails, handleUpdateProfile, completeBooking]);


  const handleEndRide = useCallback(() => {
    if (activeRide) {
        const endTime = Date.now();
        const cost = calculateCost(activeRide, endTime);
        const finishedRide = { ...activeRide, endTime, cost, paymentStatus: 'Pending' as const };

        setRideHistory(prev => [...prev, finishedRide]);
        setActiveRide(null);
        setCurrentView(AppView.Summary);
    }
  }, [activeRide]);

  // --- Main Render Logic ---
  const renderContent = () => {
    if (!currentUser || currentView === AppView.Auth) {
      return <AuthScreen onLogin={handleLogin} onSignUp={handleSignUp} />;
    }

    if (currentUser.role === UserRole.ADMIN) {
        return <AdminDashboard 
            users={users.filter(u => u.role === UserRole.USER)}
            vehicles={vehicles}
            bookings={rideHistory}
            onUpdateKyc={handleUpdateKycStatus}
            onUpdateVehicle={handleUpdateVehicle}
            onDeleteVehicle={handleDeleteVehicle}
            onLogout={handleLogout}
        />;
    }
    
    // --- Logged-in User Views ---
    switch (currentView) {
        case AppView.AddPhone:
            return <AddPhoneView onSubmit={handleAddPhone} />;
        case AppView.AddToWallet:
             return <AddMoneyView 
                amount={walletAddAmount}
                onConfirm={handleConfirmWalletTopUp}
                onBack={() => setCurrentView(AppView.Profile)}
            />;
        case AppView.KycUpload:
            return <KycUploadView onSubmit={handleKycSubmit} onLogout={handleLogout} onBack={() => setCurrentView(AppView.Home)} />;
        case AppView.KycPending:
             return <KycPendingView status={currentUser.kycStatus} onLogout={handleLogout} />;
        case AppView.Schedule:
            return bookingDetails && <ScheduleView 
                bookingDetails={bookingDetails} 
                onConfirm={handleConfirmBooking} 
                onBack={() => setCurrentView(AppView.Home)}
                isSlotAvailable={(startTime, duration) => isSlotAvailable(bookingDetails.vehicle.id, startTime, duration, rideHistory)}
            />;
        case AppView.Payment:
            return bookingDetails && bookingDetails.cost && <PaymentView 
                bookingDetails={bookingDetails as {vehicle: Vehicle, cost: number}} 
                walletBalance={currentUser.walletBalance}
                onComplete={handlePaymentSuccess} 
                onPayWithWallet={handlePayWithWallet}
                onBack={() => setCurrentView(AppView.Schedule)} 
            />;
        case AppView.Ride:
            return activeRide && <RideView activeRide={activeRide} onEndRide={handleEndRide} />;
        case AppView.Summary: {
            const lastRide = rideHistory.find(r => r.id === rideHistory[rideHistory.length-1].id && r.paymentStatus === 'Pending');
            return lastRide && <SummaryView lastRide={lastRide} onPay={() => setCurrentView(AppView.Home)} />;
        }
        case AppView.History:
            const userRides = rideHistory.filter(r => r.userId === currentUser.id);
            return <HistoryView rides={userRides} onBack={() => setCurrentView(AppView.Home)} />;
        case AppView.Profile:
            return <ProfileView user={currentUser} onUpdateUser={handleUpdateProfile} onLogout={handleLogout} onBack={() => setCurrentView(AppView.Home)} onShowTerms={() => setShowTermsModal(true)} onGoToAddMoney={handleGoToAddMoney} />;
        case AppView.Home:
        default:
            return (
              <div className="h-screen w-screen flex flex-col bg-background">
                {showTermsModal && <TermsModal onClose={() => setShowTermsModal(false)} />}
                <main className="flex-grow">
                  <HomeView 
                    vehicles={vehicles} 
                    onSelectVehicle={handleSelectVehicle} 
                    bookings={rideHistory} 
                    currentUser={currentUser}
                    onVerifyClick={() => setCurrentView(AppView.KycUpload)}
                  />
                </main>
                <BottomNav activeView={currentView} setView={setCurrentView} />
                <VehicleSheet 
                  vehicle={selectedVehicle} 
                  onClose={handleCloseSheet} 
                  onScheduleRide={handleScheduleRide} 
                  bookings={rideHistory} 
                  isVerified={isUserVerified}
                />
              </div>
            );
    }
  };

  return (
    <div className="bg-background h-screen w-screen overflow-hidden font-sans antialiased text-on-surface">
      {renderContent()}
    </div>
  );
}

export default App;