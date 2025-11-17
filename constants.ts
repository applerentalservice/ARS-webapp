import { Vehicle, VehicleType, User, UserRole, KycStatus, VehicleStatus } from './types';

export const VEHICLES: Vehicle[] = [
  { id: 1, type: VehicleType.Activa, name: 'Activa #101', mileage: 45, status: VehicleStatus.Available },
  { id: 2, type: VehicleType.Radeon, name: 'Radeon #205', mileage: 70, status: VehicleStatus.Available },
  { id: 3, type: VehicleType.EVScooter, name: 'EV #310', battery: 85, range: 90, status: VehicleStatus.Available },
  { id: 4, type: VehicleType.EVScooter, name: 'EV #312', battery: 60, range: 60, status: VehicleStatus.InUse },
  { id: 5, type: VehicleType.Activa, name: 'Activa #108', mileage: 45, status: VehicleStatus.Maintenance },
  { id: 6, type: VehicleType.Radeon, name: 'Radeon #211', mileage: 70, status: VehicleStatus.Available },
];

export const PRICING = {
  [VehicleType.Activa]: {
    perHour: 50,
    dailyPassWeekday: 500,
    dailyPassWeekend: 600,
  },
  [VehicleType.Radeon]: {
    perHour: 60,
    dailyPassWeekday: 600,
    dailyPassWeekend: 700,
  },
  [VehicleType.EVScooter]: {
    perHour: 100,
    dailyPassWeekday: 900, // Assuming premium over Radeon
    dailyPassWeekend: 1000,
  },
};

export const MOCK_USERS: User[] = [
    {
        id: 1,
        name: "Admin User",
        email: "applerentalservice@gmail.com",
        password: "apple@2025",
        role: UserRole.ADMIN,
        kycStatus: KycStatus.VERIFIED,
        walletBalance: 0,
        phoneNumber: '9876543210',
        profilePhotoUrl: 'https://i.pravatar.cc/150?u=admin@apple.com'
    },
    {
        id: 2,
        name: "Verified Customer",
        email: "verified@test.com",
        password: "password",
        role: UserRole.USER,
        kycStatus: KycStatus.VERIFIED,
        aadharUrl: "https://placehold.co/600x400/orange/white?text=Aadhar+for+Verified+Customer",
        licenseUrl: "https://placehold.co/600x400/blue/white?text=License+for+Verified+Customer",
        walletBalance: 250.00,
        phoneNumber: '1234567890',
        secondaryPhoneNumber: '0987654321',
        profilePhotoUrl: 'https://i.pravatar.cc/150?u=verified@test.com'
    },
    {
        id: 3,
        name: "Pending Customer",
        email: "pending@test.com",
        password: "password",
        role: UserRole.USER,
        kycStatus: KycStatus.PENDING,
        aadharUrl: "https://placehold.co/600x400/orange/white?text=Aadhar+for+Pending+Customer",
        licenseUrl: "https://placehold.co/600x400/blue/white?text=License+for+Pending+Customer",
        walletBalance: 50.00,
        phoneNumber: '1122334455',
        profilePhotoUrl: 'https://i.pravatar.cc/150?u=pending@test.com'
    },
     {
        id: 4,
        name: "New Customer",
        email: "new@test.com",
        password: "password",
        role: UserRole.USER,
        kycStatus: KycStatus.NOT_SUBMITTED,
        walletBalance: 0,
        // No phone number initially
        profilePhotoUrl: 'https://i.pravatar.cc/150?u=new@test.com'
    }
];