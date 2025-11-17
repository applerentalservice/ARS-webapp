
import React, { useState, useEffect, useMemo } from 'react';
import { Ride } from '../types';
import { PRICING } from '../constants';
import { BikeIcon, ScooterIcon, EVScooterIcon } from './Icons';

interface RideViewProps {
  activeRide: Ride;
  onEndRide: () => void;
}

const getPricingRate = (ride: Ride) => {
  const { vehicle, pricingMode } = ride;
  const rates = PRICING[vehicle.type];
  if (pricingMode === 'Per Hour') {
    return rates.perHour;
  }
  const day = new Date(ride.startTime).getDay();
  const isWeekend = day === 0 || day === 6;
  return isWeekend ? rates.dailyPassWeekend : rates.dailyPassWeekday;
};

export const RideView: React.FC<RideViewProps> = ({ activeRide, onEndRide }) => {
  const [duration, setDuration] = useState(0);

  const rate = useMemo(() => getPricingRate(activeRide), [activeRide]);

  useEffect(() => {
    const timer = setInterval(() => {
      setDuration(Date.now() - activeRide.startTime);
    }, 1000);
    return () => clearInterval(timer);
  }, [activeRide.startTime]);

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  const calculateCost = () => {
    if (activeRide.pricingMode === 'Daily Pass') {
      return rate.toFixed(2);
    }
    const hours = duration / (1000 * 60 * 60);
    return (hours * rate).toFixed(2);
  };
  
  const getIcon = (vehicleType: Ride['vehicle']['type']) => {
    switch (vehicleType) {
      case 'Activa': return <BikeIcon className="h-10 w-10 text-white" />;
      case 'Radeon': return <ScooterIcon className="h-10 w-10 text-white" />;
      case 'EV Scooter': return <EVScooterIcon className="h-10 w-10 text-white" />;
    }
  };

  return (
    <div className="fixed inset-0 bg-primary flex flex-col justify-between text-white p-6">
      <div>
        <div className="flex items-center space-x-4 pt-8">
            {getIcon(activeRide.vehicle.type)}
            <div>
                <h1 className="text-3xl font-bold">{activeRide.vehicle.name}</h1>
                <p className="text-lg opacity-80">Ride in Progress</p>
            </div>
        </div>
      </div>
      
      <div className="text-center">
        <p className="text-xl opacity-80">CURRENT COST</p>
        <h2 className="text-7xl font-bold my-2">₹{calculateCost()}</h2>
        <p className="text-xl opacity-80">DURATION</p>
        <h3 className="text-5xl font-semibold">{formatDuration(duration)}</h3>
      </div>
      
      <div className="pb-8">
        <button 
          onClick={onEndRide}
          className="w-full bg-red-500 text-white py-5 rounded-2xl text-xl font-bold hover:bg-red-600 transition-colors shadow-2xl"
        >
          End Ride
        </button>
      </div>
    </div>
  );
};
