
import React from 'react';

export const BikeIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 6h9.75M10.5 6a1.5 1.5 0 1 1-3 0m3 0a1.5 1.5 0 1 0-3 0M3.75 6H7.5m3 12h9.75m-9.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-3.75 0H7.5m9-6h3.75m-3.75 0a1.5 1.5 0 0 1-3 0m3 0a1.5 1.5 0 0 0-3 0m-9.75 0h9.75" />
  </svg>
);

export const ScooterIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 9.75 1.5 1.5-1.5 1.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12h13.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="m9 15.75-1.5 1.5-1.5-1.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 9.75v1.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 9.75v1.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M18 9.75v1.5" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M18.375 12.739 16.5 16.5h-9l-1.875-3.761" />
  </svg>
);

export const EVScooterIcon: React.FC<{ className?: string }> = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className={className}>
    <path strokeLinecap="round" strokeLinejoin="round" d="m3.75 13.5 10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75Z" />
  </svg>
);
