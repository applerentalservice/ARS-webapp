import React, { useState, useMemo } from 'react';
import { Vehicle, PricingMode, Ride, VehicleStatus } from '../types';
import { PRICING } from '../constants';
import { BikeIcon, ScooterIcon, EVScooterIcon } from './Icons';

interface VehicleSheetProps {
  vehicle: Vehicle | null;
  onClose: () => void;
  onScheduleRide: (vehicle: Vehicle, pricingMode: PricingMode) => void;
  bookings: Ride[];
  isVerified: boolean;
}

const getPricing = (vehicleType: Vehicle['type']) => {
  const day = new Date().getDay();
  const isWeekend = day === 0 || day === 6;
  const rates = PRICING[vehicleType];
  return {
    perHour: rates.perHour,
    dailyPass: isWeekend ? rates.dailyPassWeekend : rates.dailyPassWeekday,
  };
};

const statusInfo: Record<VehicleStatus, { text: string; classes: string }> = {
    [VehicleStatus.Available]: { text: "Available", classes: "bg-green-500/20 text-green-400" },
    [VehicleStatus.InUse]: { text: "In Use", classes: "bg-yellow-500/20 text-yellow-400" },
    [VehicleStatus.Maintenance]: { text: "Maintenance", classes: "bg-red-500/20 text-red-400" },
};

export const VehicleSheet: React.FC<VehicleSheetProps> = ({ vehicle, onClose, onScheduleRide, bookings, isVerified }) => {
  const [pricingMode, setPricingMode] = useState<PricingMode>(PricingMode.PerHour);

  const vehiclePricing = useMemo(() => vehicle ? getPricing(vehicle.type) : null, [vehicle]);
  
  const isAvailable = vehicle?.status === VehicleStatus.Available;

  const upcomingBookings = useMemo(() =>
    bookings
      .filter(b => b.vehicle.id === vehicle?.id && b.startTime > Date.now())
      .sort((a, b) => a.startTime - b.startTime),
    [bookings, vehicle]
  );
  
  const formatBookingTime = (ts: number) => {
    return new Date(ts).toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
        hour12: true,
    });
  };

  if (!vehicle) return null;
  
  const currentStatus = statusInfo[vehicle.status];

  const getIcon = () => {
    switch (vehicle.type) {
      case 'Activa': return <BikeIcon className="h-8 w-8 text-primary" />;
      case 'Radeon': return <ScooterIcon className="h-8 w-8 text-primary" />;
      case 'EV Scooter': return <EVScooterIcon className="h-8 w-8 text-primary" />;
    }
  };

  const getButtonText = () => {
    if (!isVerified) return 'Complete KYC to Book';
    if (!isAvailable) return `Vehicle is ${vehicle.status}`;
    return 'Schedule Ride';
  };
  
  const canSchedule = isVerified && isAvailable;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-70 z-40" onClick={onClose}>
      <div 
        className="fixed bottom-0 left-0 right-0 bg-surface rounded-t-3xl p-6 shadow-2xl z-50 transform transition-transform duration-300 ease-in-out"
        onClick={(e) => e.stopPropagation()}
        style={{ transform: vehicle ? 'translateY(0)' : 'translateY(100%)' }}
      >
        <div className="flex items-center mb-4">
          {getIcon()}
          <div className="ml-4">
            <h2 className="text-2xl font-bold text-on-surface">{vehicle.name}</h2>
            <div className="flex items-center gap-2 mt-1">
                <p className="text-on-surface-secondary">{vehicle.type}</p>
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${currentStatus.classes}`}>
                    {currentStatus.text}
                </span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4 text-center my-6">
          {vehicle.battery && (
            <div className="bg-background p-3 rounded-lg">
              <p className="text-sm text-on-surface-secondary">Battery</p>
              <p className="text-xl font-semibold text-secondary">{vehicle.battery}%</p>
            </div>
          )}
          {vehicle.range && (
            <div className="bg-background p-3 rounded-lg">
              <p className="text-sm text-on-surface-secondary">Range</p>
              <p className="text-xl font-semibold text-on-surface">{vehicle.range} km</p>
            </div>
          )}
          {vehicle.mileage && (
            <div className="bg-background p-3 rounded-lg col-span-2">
              <p className="text-sm text-on-surface-secondary">Mileage</p>
              <p className="text-xl font-semibold text-on-surface">{vehicle.mileage} km/l</p>
            </div>
          )}
        </div>
        
        <div className="space-y-3 mb-6">
          <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${pricingMode === PricingMode.PerHour ? 'border-primary bg-primary/10' : 'border-gray-700'}`} onClick={() => setPricingMode(PricingMode.PerHour)}>
            <div className="flex-grow">
              <p className="font-semibold text-on-surface">{PricingMode.PerHour}</p>
              <p className="text-sm text-on-surface-secondary">Pay as you go</p>
            </div>
            <p className="text-lg font-bold text-primary">₹{vehiclePricing?.perHour}/hr</p>
          </label>
          <label className={`flex items-center p-4 border rounded-lg cursor-pointer ${pricingMode === PricingMode.DailyPass ? 'border-primary bg-primary/10' : 'border-gray-700'}`} onClick={() => setPricingMode(PricingMode.DailyPass)}>
             <div className="flex-grow">
              <p className="font-semibold text-on-surface">{PricingMode.DailyPass}</p>
              <p className="text-sm text-on-surface-secondary">12 hours unlimited</p>
            </div>
            <p className="text-lg font-bold text-primary">₹{vehiclePricing?.dailyPass}</p>
          </label>
        </div>

        {upcomingBookings.length > 0 && (
            <div className="mb-6">
                <h3 className="font-semibold text-on-surface text-lg mb-2">Booked Slots</h3>
                <div className="space-y-2 bg-background p-3 rounded-lg max-h-28 overflow-y-auto">
                    {upcomingBookings.map(booking => (
                        <div key={booking.id} className="text-sm text-on-surface-secondary flex items-center">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-2 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                            <span>{formatBookingTime(booking.startTime)}</span>
                        </div>
                    ))}
                </div>
            </div>
        )}

        <button 
          onClick={() => onScheduleRide(vehicle, pricingMode)}
          disabled={!canSchedule}
          className="w-full bg-primary text-white py-4 rounded-xl text-lg font-semibold hover:bg-orange-600 transition-colors shadow-lg disabled:bg-gray-600 disabled:cursor-not-allowed"
        >
          {getButtonText()}
        </button>
      </div>
    </div>
  );
};