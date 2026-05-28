export type DriverStatus = 'offline' | 'online' | 'busy';

export type TripStatus =
  | 'searching'
  | 'matching'
  | 'accepted'
  | 'arriving'
  | 'active'
  | 'completed'
  | 'cancelled';

export interface Location {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface SavedLocation extends Location {
  id: string;
  icon: string;
}

export interface Rider {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  walletBalance: number;
  promoBalance: number;
  savedLocations: SavedLocation[];
  isVerified: boolean;
  otpCode?: string;
}

export interface KYCDocuments {
  idCardUrl: string;
  drivingLicenseUrl: string;
  approved: boolean;
  status: 'pending' | 'approved' | 'rejected' | 'none';
}

export interface Driver {
  id: string;
  name: string;
  email: string;
  phone: string;
  rating: number;
  avatar: string;
  status: DriverStatus;
  vehicleModel: string;
  vehiclePlate: string;
  vehicleType: 'comfort' | 'standard' | 'boda'; // boda is motorcycle (local SL/West Africa culture)
  currentLat: number;
  currentLng: number;
  walletBalance: number;
  earningsToday: number;
  ratingSum: number;
  tripsCompleted: number;
  documents: KYCDocuments;
}

export interface Trip {
  id: string;
  riderId: string;
  riderName: string;
  riderPhone: string;
  riderRating: number;
  driverId?: string;
  driverName?: string;
  driverPhone?: string;
  driverRating?: number;
  driverVehicle?: string;
  driverPlate?: string;
  pickup: Location;
  destination: Location;
  fare: number;
  currency: string; // "SLL" or "LE" (Leone) or "USD"
  paymentMethod: 'stripe' | 'orange_money_sl' | 'afrimoney';
  status: TripStatus;
  promoCode?: string;
  ratingByRider?: number;
  reviewByRider?: string;
  ratingByDriver?: number;
  progress: number; // 0 to 1 value representing trip journey completeness
  routeCoords: [number, number][]; // coordinates along the path
  createdAt: string;
  updatedAt: string;
}

export interface PricingRule {
  id: string;
  baseFare: number;
  perKmRate: number;
  perMinuteRate: number;
  surgeMultiplier: number;
  commissionRate: number; // e.g. 15%
}

export interface SystemStats {
  totalRides: number;
  activeRides: number;
  totalDrivers: number;
  onlineDrivers: number;
  totalCommissionEarned: number;
  totalRevenue: number;
}

export interface Message {
  id: string;
  tripId: string;
  senderRole: 'rider' | 'driver' | 'system';
  text: string;
  timestamp: string;
}
