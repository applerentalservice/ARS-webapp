
import React, { useState } from 'react';
import { Ride } from '../types';

interface SummaryViewProps {
  lastRide: Ride;
  onPay: () => void;
}

export const SummaryView: React.FC<SummaryViewProps> = ({ lastRide, onPay }) => {
  const [photo, setPhoto] = useState<File | null>(null);

  const formatDuration = (ms: number) => {
    const totalSeconds = Math.floor(ms / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      setPhoto(event.target.files[0]);
    }
  };

  return (
    <div className="fixed inset-0 bg-background flex flex-col p-6 pt-16">
      <h1 className="text-4xl font-bold text-on-surface mb-2">Ride Summary</h1>
      <p className="text-on-surface-secondary mb-8">Here are the details of your latest ride.</p>
      
      <div className="bg-surface rounded-2xl shadow-md p-6 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex justify-between items-center pb-4 border-b">
            <span className="text-on-surface-secondary">Vehicle</span>
            <span className="font-semibold text-on-surface">{lastRide.vehicle.name}</span>
          </div>
          <div className="flex justify-between items-center py-4 border-b">
            <span className="text-on-surface-secondary">Duration</span>
            <span className="font-semibold text-on-surface">{formatDuration(lastRide.endTime! - lastRide.startTime)}</span>
          </div>
          <div className="flex justify-between items-center pt-4">
            <span className="text-on-surface-secondary text-lg">Total Cost</span>
            <span className="font-bold text-primary text-2xl">₹{lastRide.cost?.toFixed(2)}</span>
          </div>
        </div>

        <div className="mt-8">
            <h3 className="font-semibold text-on-surface mb-2">Vehicle Condition Verification</h3>
            <p className="text-sm text-on-surface-secondary mb-4">Please upload a photo of the parked vehicle to complete your ride.</p>
            <label className="w-full flex items-center justify-center p-6 border-2 border-dashed rounded-lg cursor-pointer hover:bg-gray-50">
                <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                <div className="text-center">
                    {photo ? (
                        <p className="text-secondary font-semibold">✅ {photo.name}</p>
                    ) : (
                        <>
                            <svg className="mx-auto h-12 w-12 text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true"><path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"></path></svg>
                            <p className="text-sm text-on-surface-secondary">Click to upload photo</p>
                        </>
                    )}
                </div>
            </label>
        </div>
      </div>
      
      <button 
        onClick={onPay}
        disabled={!photo}
        className="mt-6 w-full bg-primary text-white py-4 rounded-xl text-lg font-semibold hover:bg-blue-600 transition-colors shadow-lg disabled:bg-gray-400 disabled:cursor-not-allowed"
      >
        Proceed to Payment
      </button>
    </div>
  );
};
