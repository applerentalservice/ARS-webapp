export enum VehicleType {
  Activa = 'Activa',
  Radeon = 'Radeon',
  EVScooter = 'EV Scooter',
}

export enum VehicleStatus {
  Available = 'Available',
  InUse = 'In Use',
  Maintenance = 'Maintenance',
}

export interface Vehicle {
  id: number;
  type: VehicleType;
  name: string;
  status: VehicleStatus;
  battery?: number; 
  range?: number; 
  mileage?: number;
}

export enum PricingMode {
  PerHour = 'Per Hour',
  DailyPass = 'Daily Pass',
}

export interface Ride {
  id: number;
  userId: number;
  vehicle: Vehicle;
  startTime: number;
  endTime?: number;
  cost?: number;
  pricingMode: PricingMode;
  paymentStatus: 'Pending' | 'Completed';
  durationHours?: number; // Used for pre-booked hourly rides to check for conflicts
  route?: { lat: number, lng: number }[];
}

export enum UserRole {
    USER = 'USER',
    ADMIN = 'ADMIN',
}

export enum KycStatus {
    NOT_SUBMITTED = 'NOT_SUBMITTED',
    PENDING = 'PENDING',
    VERIFIED = 'VERIFIED',
    REJECTED = 'REJECTED',
}

export interface User {
    id: number;
    name: string;
    email: string;
    password?: string; // Simple mock, not for production
    role: UserRole;
    kycStatus: KycStatus;
    aadharUrl?: string;
    licenseUrl?: string;
    walletBalance: number;
    phoneNumber?: string;
    secondaryPhoneNumber?: string;
    profilePhotoUrl?: string;
}

export enum AppView {
  Auth,
  AddPhone,
  Home,
  Ride,
  Summary,
  History,
  Profile,
  Terms,
  Schedule,
  Payment,
  KycUpload,
  KycPending,
  AdminDashboard,
  AddToWallet,
}