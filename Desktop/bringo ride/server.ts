import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import authRouter from './server/routes/auth';
import { initDatabase, User } from './server/models';
import {
  Driver,
  Rider,
  Trip,
  PricingRule,
  Message,
  SystemStats,
  Location,
} from './src/types';

// Constants and Port Configurations
const PORT = 3000;
const app = express();
app.use(express.json());

// Initialize Gemini API Client lazily
let aiInstance: any = null;
function getGeminiAI() {
  if (!aiInstance && process.env.GEMINI_API_KEY) {
    try {
      aiInstance = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      console.log('Gemini AI integrated successfully.');
    } catch (err) {
      console.error('Failed to initialize Gemini:', err);
    }
  }
  return aiInstance;
}

// ----------------- Mock Database / In-Memory State -----------------
// Standard coordinate landmarks in Freetown, Sierra Leone (Hub for Orange Money & Afrimoney)
const LANDMARKS: Record<string, Location> = {
  aberdeen: { name: 'Aberdeen Beach', address: 'Aberdeen Tourist Road, Freetown', lat: 8.4900, lng: -13.2900 },
  lumley: { name: 'Lumley Roundabout', address: 'Lumley Motor Road, Freetown', lat: 8.4550, lng: -13.2800 },
  wilkinson: { name: 'Wilkinson Road', address: '142 Wilkinson Rd, Freetown', lat: 8.4720, lng: -13.2700 },
  cottonTree: { name: 'Cotton Tree Downtown', address: 'State Avenue, Central Freetown', lat: 8.4840, lng: -13.2350 },
  kissy: { name: 'Kissy East End', address: 'Kissy Ferry Terminal Road, Freetown', lat: 8.4750, lng: -13.1900 },
  hillStation: { name: 'Hill Station', address: 'Presidential Lodge Rd, Freetown', lat: 8.4500, lng: -13.2300 },
  juba: { name: 'Juba Barracks Hill', address: 'Juba Main Road, Freetown', lat: 8.4410, lng: -13.2920 },
};

// Pricing config
let pricingRule: PricingRule = {
  id: 'rules-standard',
  baseFare: 15.00, // In SLE (Leones)
  perKmRate: 6.50,
  perMinuteRate: 1.20,
  surgeMultiplier: 1.0,
  commissionRate: 15, // 15% commission to Bringo
};

// Initial state data
let riders: Rider[] = [
  {
    id: 'rider-1',
    name: 'Alfred Selvalie',
    email: 'alfredprosperselvalie@gmail.com',
    phone: '+232 77 123456',
    rating: 4.8,
    walletBalance: 250.00,
    promoBalance: 0.0,
    isVerified: true,
    savedLocations: [
      { id: 'save-1', name: 'Home', address: '142 Wilkinson Rd, Freetown', lat: 8.4720, lng: -13.2700, icon: 'home' },
      { id: 'save-2', name: 'Office', address: 'State Avenue, Central Freetown', lat: 8.4840, lng: -13.2350, icon: 'briefcase' },
    ],
  },
];

let drivers: Driver[] = [
  {
    id: 'driver-1',
    name: 'Alhaji Kamara',
    email: 'alhaji.kamara@bringo.sl',
    phone: '+232 76 543210',
    rating: 4.9,
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150',
    status: 'online',
    vehicleModel: 'Senke Rugged 150cc',
    vehiclePlate: 'SL-BODA-092',
    vehicleType: 'boda',
    currentLat: 8.4710,
    currentLng: -13.2680,
    walletBalance: 450.00,
    earningsToday: 75.00,
    ratingSum: 49,
    tripsCompleted: 10,
    documents: {
      idCardUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
      drivingLicenseUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400',
      approved: true,
      status: 'approved',
    },
  },
  {
    id: 'driver-2',
    name: 'Mariama Turay',
    email: 'mariama.turay@bringo.sl',
    phone: '+232 78 987654',
    rating: 4.7,
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150',
    status: 'online',
    vehicleModel: 'Toyota Corolla 2018',
    vehiclePlate: 'SL-COMFORT-981',
    vehicleType: 'comfort',
    currentLat: 8.4910,
    currentLng: -13.2880,
    walletBalance: 820.00,
    earningsToday: 130.00,
    ratingSum: 47,
    tripsCompleted: 22,
    documents: {
      idCardUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
      drivingLicenseUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400',
      approved: true,
      status: 'approved',
    },
  },
  {
    id: 'driver-3',
    name: 'Joseph Koroma',
    email: 'joseph.koroma@bringo.sl',
    phone: '+232 30 112233',
    rating: 4.5,
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
    status: 'offline',
    vehicleModel: 'Nissan Almera 2015',
    vehiclePlate: 'SL-STANDARD-412',
    vehicleType: 'standard',
    currentLat: 8.4830,
    currentLng: -13.2320,
    walletBalance: 120.00,
    earningsToday: 0.0,
    ratingSum: 45,
    tripsCompleted: 43,
    documents: {
      idCardUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
      drivingLicenseUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400',
      approved: true,
      status: 'approved',
    },
  },
  {
    id: 'driver-4',
    name: 'Fatmata Bangura',
    email: 'fatmata.bangura@bringo.sl',
    phone: '+232 88 445566',
    rating: 5.0,
    avatar: 'https://images.unsplash.com/photo-1531746020798-e6953c6e8e04?w=150',
    status: 'offline',
    vehicleModel: 'Hyundai Elantra 2017',
    vehiclePlate: 'SL-STANDARD-055',
    vehicleType: 'standard',
    currentLat: 8.4520,
    currentLng: -13.2280,
    walletBalance: 0.0,
    earningsToday: 0.0,
    ratingSum: 0,
    tripsCompleted: 0,
    documents: {
      idCardUrl: 'https://images.unsplash.com/photo-1620121692029-d088224ddc74?w=400',
      drivingLicenseUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400',
      approved: false,
      status: 'pending',
    },
  },
];

let trips: Trip[] = [
  {
    id: 'trip-past-1',
    riderId: 'rider-1',
    riderName: 'Alfred Selvalie',
    riderPhone: '+232 77 123456',
    riderRating: 4.8,
    driverId: 'driver-1',
    driverName: 'Alhaji Kamara',
    driverPhone: '+232 76 543210',
    driverRating: 4.9,
    driverVehicle: 'Senke Rugged 150cc',
    driverPlate: 'SL-BODA-092',
    pickup: { name: 'Cotton Tree Downtown', address: 'State Avenue, Central Freetown', lat: 8.484, lng: -13.235 },
    destination: { name: 'Wilkinson Road', address: '142 Wilkinson Rd, Freetown', lat: 8.472, lng: -13.270 },
    fare: 45.00,
    currency: 'SLE',
    paymentMethod: 'orange_money_sl',
    status: 'completed',
    progress: 1.0,
    routeCoords: [],
    ratingByRider: 5,
    reviewByRider: 'Freetown traffic was absolute chaos but Alhaji got me home safe and sound! Best boda rider in town.',
    createdAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 3600 * 1000).toISOString(),
  },
  {
    id: 'trip-past-2',
    riderId: 'rider-1',
    riderName: 'Alfred Selvalie',
    riderPhone: '+232 77 123456',
    riderRating: 4.8,
    driverId: 'driver-2',
    driverName: 'Mariama Turay',
    driverPhone: '+232 78 987654',
    driverRating: 4.7,
    driverVehicle: 'Toyota Corolla 2018',
    driverPlate: 'SL-COMFORT-981',
    pickup: { name: 'Aberdeen Beach', address: 'Aberdeen Tourist Road, Freetown', lat: 8.4900, lng: -13.2900 },
    destination: { name: 'Kissy East End', address: 'Kissy Ferry Terminal Road, Freetown', lat: 8.4750, lng: -13.1900 },
    fare: 85.00,
    currency: 'SLE',
    paymentMethod: 'stripe',
    status: 'completed',
    progress: 1.0,
    routeCoords: [],
    ratingByRider: 4,
    reviewByRider: 'Very spacious and clean ride. Safe driver!',
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
  }
];
let chats: Message[] = [];

// Helper function to calculate Euclidean distance (approximate km for routing)
function calculateDistance(loc1: { lat: number; lng: number }, loc2: { lat: number; lng: number }) {
  const dLat = (loc2.lat - loc1.lat) * 111.32; // ~111km per degree
  const dLng = (loc2.lng - loc1.lng) * 111.32 * Math.cos((loc1.lat + loc2.lat) * Math.PI / 360);
  return Math.sqrt(dLat * dLat + dLng * dLng);
}

// Generates route coordinates (linear interpolation helper for smooth client car transitions)
function generateRoutePoints(from: Location, to: Location, steps = 20): [number, number][] {
  const points: [number, number][] = [];
  for (let i = 0; i <= steps; i++) {
    const ratio = i / steps;
    const lat = from.lat + (to.lat - from.lat) * ratio;
    const lng = from.lng + (to.lng - from.lng) * ratio;
    // Add minor wiggles to simulate following real streets (not pure straight segments)
    const wiggleFactor = 0.0007 * Math.sin(ratio * Math.PI * 4);
    points.push([lat + wiggleFactor, lng + (i % 2 === 0 ? wiggleFactor : -wiggleFactor)]);
  }
  return points;
}

// ----------------- Real-Time Simulation Loop -----------------
// Runs every 4 seconds to simulate GPS telemetry, trip progress, and auto-matching.
setInterval(() => {
  let stateChanged = false;

  // Process ride status updates and GPS movement
  trips.forEach((trip) => {
    if (trip.status === 'arriving') {
      // Driver moving towards Rider pickup Point
      trip.progress += 0.15; // Fast arrival for simulation purposes (~24s)
      if (trip.progress >= 1.0) {
        trip.status = 'active'; // Rider gets in the car
        trip.progress = 0;
        trip.updatedAt = new Date().toISOString();

        // Put driver at the pickup coordinates
        if (trip.driverId) {
          const drv = drivers.find((d) => d.id === trip.driverId);
          if (drv) {
            drv.currentLat = trip.pickup.lat;
            drv.currentLng = trip.pickup.lng;
            drv.status = 'busy';
          }
        }
      } else {
        // Interpolate driver's coordinates towards Pickup location
        if (trip.driverId) {
          const drv = drivers.find((d) => d.id === trip.driverId);
          if (drv) {
            const index = Math.min(
              Math.floor(trip.progress * trip.routeCoords.length),
              trip.routeCoords.length - 1
            );
            const coord = trip.routeCoords[index];
            if (coord) {
              drv.currentLat = coord[0];
              drv.currentLng = coord[1];
            }
          }
        }
      }
      stateChanged = true;
    } else if (trip.status === 'active') {
      // Tripping in progress towards Destination Point
      trip.progress += 0.1; // Standard ride length (~40s)
      if (trip.progress >= 1.0) {
        trip.status = 'completed';
        trip.progress = 1.0;
        trip.updatedAt = new Date().toISOString();

        // Compute commissions & credit wallets
        const commission = parseFloat((trip.fare * (pricingRule.commissionRate / 100)).toFixed(2));
        const driverEarnings = parseFloat((trip.fare - commission).toFixed(2));

        if (trip.driverId) {
          const drv = drivers.find((d) => d.id === trip.driverId);
          if (drv) {
            drv.currentLat = trip.destination.lat;
            drv.currentLng = trip.destination.lng;
            drv.status = 'online'; // Now free again
            drv.walletBalance += driverEarnings;
            drv.earningsToday += driverEarnings;
            drv.tripsCompleted += 1;
          }
        }

        // Debit Rider wallet (unless dynamic promo codes covered it)
        const rd = riders.find((r) => r.id === trip.riderId);
        if (rd) {
          rd.walletBalance = Math.max(0, parseFloat((rd.walletBalance - trip.fare).toFixed(2)));
        }

        // Post auto message
        chats.push({
          id: `msg-${Date.now()}`,
          tripId: trip.id,
          senderRole: 'system',
          text: `Your trip to ${trip.destination.name} has concluded. Thank you for choosing Bringo Ride! Please rate your experience.`,
          timestamp: new Date().toISOString(),
        });
      } else {
        // Interpolate driver coordinates towards Destination
        if (trip.driverId) {
          const drv = drivers.find((d) => d.id === trip.driverId);
          if (drv) {
            const points = generateRoutePoints(trip.pickup, trip.destination);
            const index = Math.min(
              Math.floor(trip.progress * points.length),
              points.length - 1
            );
            const coord = points[index];
            if (coord) {
              drv.currentLat = coord[0];
              drv.currentLng = coord[1];
            }
          }
        }
      }
      stateChanged = true;
    }
  });

  // Handle Automatic AI/Agent Matching for 'searching' trips if drivers are online
  trips.forEach((trip) => {
    if (trip.status === 'searching') {
      // Find closest online standard/comfort/boda driver
      const vehicleTypeMap: Record<string, string> = {
        'comfort': 'comfort',
        'standard': 'standard',
        'boda': 'boda',
      };

      // Search matching driver in memory
      const matchableDriver = drivers.find((d) => {
        const isOnline = d.status === 'online';
        const isApproved = d.documents.approved;
        // Rider didn't filter strictly or we match generally
        const matchesPlate = d.status === 'online' && isApproved;
        return matchesPlate;
      });

      if (matchableDriver) {
        // Move to matching state
        trip.status = 'matching';
        trip.driverId = matchableDriver.id;
        trip.driverName = matchableDriver.name;
        trip.driverPhone = matchableDriver.phone;
        trip.driverVehicle = matchableDriver.vehicleModel;
        trip.driverPlate = matchableDriver.vehiclePlate;
        trip.driverRating = matchableDriver.rating;
        trip.updatedAt = new Date().toISOString();
        matchableDriver.status = 'busy'; // Reserved
        stateChanged = true;

        chats.push({
          id: `msg-${Date.now()}`,
          tripId: trip.id,
          senderRole: 'system',
          text: `Driver ${matchableDriver.name} is picking up your request. Processing confirmation.`,
          timestamp: new Date().toISOString(),
        });
      }
    }
  });

  // Slowly simulate minor roaming of idle offline/online drivers to keep map alive
  drivers.forEach((d) => {
    if (d.status === 'online') {
      const roamLat = d.currentLat + (Math.random() - 0.5) * 0.0006;
      const roamLng = d.currentLng + (Math.random() - 0.5) * 0.0006;
      d.currentLat = roamLat;
      d.currentLng = roamLng;
    }
  });
}, 4000);

// ----------------- DATABASE DRIVEN AUTH API (V2) -----------------
app.use('/api/v2/auth', authRouter);

// ----------------- SERVER ENDPOINTS / APIS -----------------

// 1. Core Platform Synchronization State
app.get('/api/state', (req, res) => {
  const stats: SystemStats = {
    totalRides: trips.length,
    activeRides: trips.filter((t) => t.status !== 'completed' && t.status !== 'cancelled').length,
    totalDrivers: drivers.length,
    onlineDrivers: drivers.filter((d) => d.status === 'online').length,
    totalCommissionEarned: parseFloat(
      trips
        .filter((t) => t.status === 'completed')
        .reduce((sum, t) => sum + t.fare * (pricingRule.commissionRate / 100), 0)
        .toFixed(2)
    ),
    totalRevenue: parseFloat(
      trips
        .filter((t) => t.status === 'completed')
        .reduce((sum, t) => sum + t.fare, 0)
        .toFixed(2)
    ),
  };

  res.json({
    riders,
    drivers,
    trips,
    chats,
    pricingRule,
    stats,
    landmarks: Object.values(LANDMARKS),
  });
});

// 2. Authentication Systems (OTP / Mock JWT verify)
app.post('/api/auth/otp/send', (req, res) => {
  const { phone, role } = req.body;
  if (!phone) {
    return res.status(400).json({ error: 'Phone number is mandatory' });
  }

  // Realistic OTP generation
  const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

  if (role === 'rider') {
    let rider = riders.find((r) => r.phone === phone);
    if (!rider) {
      // Create new rider on-the-fly
      rider = {
        id: `rider-${Date.now()}`,
        name: `Rider ${phone.slice(-4)}`,
        email: `rider-${phone.slice(-4)}@bringo.sl`,
        phone,
        rating: 5.0,
        walletBalance: 100.00, // Welcome gift!
        promoBalance: 0.0,
        isVerified: false,
        savedLocations: [
          { id: 'save-1', name: 'Home', address: LANDMARKS.wilkinson.address, lat: LANDMARKS.wilkinson.lat, lng: LANDMARKS.wilkinson.lng, icon: 'home' },
          { id: 'save-2', name: 'Office', address: LANDMARKS.cottonTree.address, lat: LANDMARKS.cottonTree.lat, lng: LANDMARKS.cottonTree.lng, icon: 'briefcase' },
        ],
      };
      riders.push(rider);
    }
    rider.otpCode = generatedOtp;
  } else {
    // Driver OTP Signup
    let driver = drivers.find((d) => d.phone === phone);
    if (!driver) {
      driver = {
        id: `driver-${Date.now()}`,
        name: `Driver Partner ${phone.slice(-4)}`,
        email: `driver-${phone.slice(-4)}@bringo.sl`,
        phone,
        rating: 5.0,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150',
        status: 'offline',
        vehicleModel: 'Bajaj RE Auto-Rickshaw',
        vehiclePlate: 'SL-BODA-' + Math.floor(100 + Math.random() * 900),
        vehicleType: 'boda',
        currentLat: LANDMARKS.cottonTree.lat + (Math.random() - 0.5) * 0.02,
        currentLng: LANDMARKS.cottonTree.lng + (Math.random() - 0.5) * 0.02,
        walletBalance: 0.0,
        earningsToday: 0.0,
        ratingSum: 0,
        tripsCompleted: 0,
        documents: {
          idCardUrl: '',
          drivingLicenseUrl: '',
          approved: false,
          status: 'none',
        },
      };
      drivers.push(driver);
    }
    // We can save or respond with OTP directly for visual mock-ease
    res.locals.driverOtp = generatedOtp; // just a placeholder
  }

  console.log(`[OTP Engine] OTP sent to ${phone}: ${generatedOtp}`);
  res.json({ success: true, message: 'OTP Sent successfully', mockOtp: generatedOtp });
});

app.post('/api/auth/otp/verify', (req, res) => {
  const { phone, otp, role } = req.body;
  if (!phone || !otp) {
    return res.status(400).json({ error: 'Phone and OTP are required' });
  }

  if (role === 'rider') {
    const rider = riders.find((r) => r.phone === phone);
    if (rider) {
      rider.isVerified = true;
      rider.otpCode = undefined;
      return res.json({ success: true, rider, token: `jwt-bearer-rider-${rider.id}` });
    }
  } else {
    const driver = drivers.find((d) => d.phone === phone);
    if (driver) {
      return res.json({ success: true, driver, token: `jwt-bearer-driver-${driver.id}` });
    }
  }

  res.status(400).json({ error: 'Invalid verification OTP or unknown profile' });
});

// 3. Pricing & Trip Estimator
app.post('/api/trips/estimate', (req, res) => {
  const { pickup, destination, promoCode } = req.body;
  if (!pickup || !destination) {
    return res.status(400).json({ error: 'Pickup & destination coordinates are required' });
  }

  const distance = calculateDistance(pickup, destination);
  const estimatedMin = Math.ceil(distance * 2.5); // 2.5 mins per km in typical city traffic

  // Base estimations for standard, comfort & motorcycle models
  const calcFare = (perKm: number) => {
    const raw = pricingRule.baseFare + (distance * perKm) + (estimatedMin * pricingRule.perMinuteRate);
    return parseFloat((raw * pricingRule.surgeMultiplier).toFixed(2));
  };

  let bodaFare = calcFare(4.0);
  let standardFare = calcFare(6.5);
  let comfortFare = calcFare(9.5);

  // Apply visual promo codes
  let discount = 0;
  if (promoCode === 'BRINGO50') {
    discount = 0.50; // 50% off
  } else if (promoCode === 'WELCOME20') {
    discount = 0.20; // 20% off
  }

  if (discount > 0) {
    bodaFare = parseFloat((bodaFare * (1 - discount)).toFixed(2));
    standardFare = parseFloat((standardFare * (1 - discount)).toFixed(2));
    comfortFare = parseFloat((comfortFare * (1 - discount)).toFixed(2));
  }

  res.json({
    distance: parseFloat(distance.toFixed(2)),
    durationMinutes: estimatedMin,
    fares: {
      boda: bodaFare,
      standard: standardFare,
      comfort: comfortFare,
    },
    surgeMultiplier: pricingRule.surgeMultiplier,
    appliedDiscount: discount > 0 ? `${discount * 100}% discount applied` : null,
  });
});

// 4. Booking Flow - Trip Request
app.post('/api/trips/request', (req, res) => {
  const { riderId, pickup, destination, fare, paymentMethod, promoCode, vehicleType } = req.body;
  const rider = riders.find((r) => r.id === riderId);
  if (!rider) {
    return res.status(404).json({ error: 'Rider context not found' });
  }

  // Generate complete trip request
  const newTrip: Trip = {
    id: `trip-${Date.now()}`,
    riderId: rider.id,
    riderName: rider.name,
    riderPhone: rider.phone,
    riderRating: rider.rating,
    pickup,
    destination,
    fare,
    currency: 'SLE',
    paymentMethod: paymentMethod || 'orange_money_sl',
    status: 'searching', // Enter match queue
    promoCode,
    progress: 0.0,
    routeCoords: generateRoutePoints(pickup, destination),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };

  trips.push(newTrip);

  chats.push({
    id: `msg-sys-${Date.now()}`,
    tripId: newTrip.id,
    senderRole: 'system',
    text: `System alert: Finding nearby drivers in Freetown for your ${vehicleType || 'vehicle'} booking. Route distance is ~${calculateDistance(pickup, destination).toFixed(1)} km.`,
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, trip: newTrip });
});

// 5. Driver Actions: Acceptance & Status controls
app.post('/api/drivers/status', (req, res) => {
  const { driverId, status } = req.body;
  const driver = drivers.find((d) => d.id === driverId);
  if (!driver) {
    return res.status(404).json({ error: 'Driver profile not found' });
  }

  driver.status = status; // online / offline
  res.json({ success: true, driver });
});

app.post('/api/drivers/onboard', (req, res) => {
  const { driverId, documents, vehiclePlate, vehicleModel, vehicleType } = req.body;
  const driver = drivers.find((d) => d.id === driverId);
  if (!driver) {
    return res.status(404).json({ error: 'Driver partner not found' });
  }

  driver.vehiclePlate = vehiclePlate || driver.vehiclePlate;
  driver.vehicleModel = vehicleModel || driver.vehicleModel;
  driver.vehicleType = vehicleType || driver.vehicleType;
  driver.documents = {
    idCardUrl: documents.idCardUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=400',
    drivingLicenseUrl: documents.drivingLicenseUrl || 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400',
    approved: false, // Must be approved by Admin in Admin pane!
    status: 'pending',
  };

  res.json({ success: true, driver });
});

app.post('/api/trips/respond', (req, res) => {
  const { tripId, driverId, action } = req.body; // action: 'accept' | 'reject'
  const trip = trips.find((t) => t.id === tripId);
  const driver = drivers.find((d) => d.id === driverId);

  if (!trip || !driver) {
    return res.status(404).json({ error: 'Trip or driver context invalid' });
  }

  if (action === 'accept') {
    trip.status = 'arriving'; // Driver is now on the way to pick up
    trip.driverId = driver.id;
    trip.driverName = driver.name;
    trip.driverPhone = driver.phone;
    trip.driverRating = driver.rating;
    trip.driverVehicle = driver.vehicleModel;
    trip.driverPlate = driver.vehiclePlate;
    trip.progress = 0;
    trip.updatedAt = new Date().toISOString();

    driver.status = 'busy';

    chats.push({
      id: `msg-${Date.now()}`,
      tripId: trip.id,
      senderRole: 'system',
      text: `${driver.name} is arriving shortly in a ${driver.vehicleModel} (${driver.vehiclePlate}).`,
      timestamp: new Date().toISOString(),
    });

    res.json({ success: true, trip });
  } else {
    // Driver rejected, reset trip to look for another
    trip.status = 'searching';
    trip.driverId = undefined;
    trip.driverName = undefined;
    trip.updatedAt = new Date().toISOString();
    driver.status = 'online'; // Return driver to available pool

    res.json({ success: true, message: 'Trip request declined, re-entering queue' });
  }
});

app.post('/api/trips/cancel', (req, res) => {
  const { tripId } = req.body;
  const trip = trips.find((t) => t.id === tripId);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  trip.status = 'cancelled';
  trip.updatedAt = new Date().toISOString();

  if (trip.driverId) {
    const drv = drivers.find((d) => d.id === trip.driverId);
    if (drv) {
      drv.status = 'online';
    }
  }

  chats.push({
    id: `msg-${Date.now()}`,
    tripId: trip.id,
    senderRole: 'system',
    text: 'This ride request has been cancelled.',
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, trip });
});

// Trip Ratings
app.post('/api/trips/rate', (req, res) => {
  const { tripId, rating, review, role } = req.body;
  const trip = trips.find((t) => t.id === tripId);
  if (!trip) {
    return res.status(404).json({ error: 'Trip not found' });
  }

  if (role === 'rider') {
    trip.ratingByRider = rating;
    trip.reviewByRider = review;

    // Recalculate average driver rating
    if (trip.driverId) {
      const drv = drivers.find((d) => d.id === trip.driverId);
      if (drv) {
        drv.ratingSum += rating;
        drv.rating = parseFloat((drv.ratingSum / drv.tripsCompleted).toFixed(1));
      }
    }
  } else {
    trip.ratingByDriver = rating;
  }

  res.json({ success: true, trip });
});

// 6. In-App Messaging & Smart Driver Replies (using Gemini)
app.post('/api/trips/send-message', async (req, res) => {
  const { tripId, text, senderRole } = req.body;
  if (!tripId || !text) {
    return res.status(400).json({ error: 'Trip ID and message text are mandatory' });
  }

  const newMessage: Message = {
    id: `msg-${Date.now()}`,
    tripId,
    senderRole,
    text,
    timestamp: new Date().toISOString(),
  };

  chats.push(newMessage);

  // If rider sends a message to driver, trigger driver's simulation callback!
  if (senderRole === 'rider') {
    const trip = trips.find((t) => t.id === tripId);
    if (trip && trip.driverId) {
      const driver = drivers.find((d) => d.id === trip.driverId);
      const ai = getGeminiAI();

      if (ai) {
        try {
          // AI Response generation representing a polite ride-hailing driver in Freetown traffic
          const prompt = `You are a polite, helpful ride share driver named "${driver?.name || 'the driver'}" in Freetown, Sierra Leone driving a "${driver?.vehicleModel}". 
          A customer riding with you has just sent this chat message: "${text}". 
          Write a concise, natural, friendly, 1-sentence reply as the driver. Be helpful and professional. Do not write markdown, just plaintext.`;
          
          const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: prompt,
          });

          const replyText = response.text ? response.text.trim() : "I'm on my way, boss. See you in a minute!";
          
          setTimeout(() => {
            chats.push({
              id: `msg-ai-${Date.now()}`,
              tripId,
              senderRole: 'driver',
              text: replyText,
              timestamp: new Date().toISOString(),
            });
          }, 1500);

        } catch (ex) {
          console.error('Gemini messaging simulation failed, reverting to automated driver preset.', ex);
          generateDefaultDriverReply(tripId);
        }
      } else {
        generateDefaultDriverReply(tripId);
      }
    }
  }

  res.json({ success: true, chat: newMessage });
});

function generateDefaultDriverReply(tripId: string) {
  setTimeout(() => {
    const defaultReplies = [
      'Yes, boss! Dem traffic heavy small but I on Wilkinson road now, I dey arrive shortly.',
      'Received with thanks. Keep safe, arriving in 2 minutes.',
      'No problem at all! I have noted standard location details.',
      'Perfect, I will turn on the AC as requested.',
    ];
    chats.push({
      id: `msg-mock-${Date.now()}`,
      tripId,
      senderRole: 'driver',
      text: defaultReplies[Math.floor(Math.random() * defaultReplies.length)],
      timestamp: new Date().toISOString(),
    });
  }, 1500);
}

// 7. Wallet Topup API (Simulated payment Gateway for Stripe / Orange Money / Afrimoney)
app.post('/api/rider/wallet/topup', (req, res) => {
  const { riderId, amount, gateway, details } = req.body;
  const rider = riders.find((r) => r.id === riderId);
  if (!rider) {
    return res.status(404).json({ error: 'Rider not found' });
  }

  const topupValue = parseFloat(amount);
  if (isNaN(topupValue) || topupValue <= 0) {
    return res.status(400).json({ error: 'Invalid top-up value' });
  }

  // Credit wallet balance
  rider.walletBalance = parseFloat((rider.walletBalance + topupValue).toFixed(2));

  console.log(`[Payment Gateway] Successfully captured top-up: ${topupValue} via ${gateway}`);
  res.json({
    success: true,
    message: `Top-up of SLE ${topupValue} via ${gateway} complete.`,
    newBalance: rider.walletBalance,
  });
});

// 8. Admin Controls: Driver KYC Approvals & Global Commission setting
app.post('/api/admin/kyc/approve', (req, res) => {
  const { driverId, approved } = req.body;
  const driver = drivers.find((d) => d.id === driverId);
  if (!driver) {
    return res.status(404).json({ error: 'Driver profile not detected' });
  }

  driver.documents.approved = approved;
  driver.documents.status = approved ? 'approved' : 'rejected';
  if (approved) {
    driver.status = 'online'; // Move straight to available pool on approval
  } else {
    driver.status = 'offline';
  }

  res.json({ success: true, driver });
});

app.post('/api/admin/pricing', (req, res) => {
  const { baseFare, perKmRate, perMinuteRate, surgeMultiplier, commissionRate } = req.body;

  if (baseFare !== undefined) pricingRule.baseFare = parseFloat(baseFare);
  if (perKmRate !== undefined) pricingRule.perKmRate = parseFloat(perKmRate);
  if (perMinuteRate !== undefined) pricingRule.perMinuteRate = parseFloat(perMinuteRate);
  if (surgeMultiplier !== undefined) pricingRule.surgeMultiplier = parseFloat(surgeMultiplier);
  if (commissionRate !== undefined) pricingRule.commissionRate = parseFloat(commissionRate);

  res.json({ success: true, pricingRule });
});

app.post('/api/admin/dispatcher/assign', (req, res) => {
  const { tripId, driverId } = req.body;
  const trip = trips.find((t) => t.id === tripId);
  const driver = drivers.find((d) => d.id === driverId);

  if (!trip || !driver) {
    return res.status(404).json({ error: 'Trip or driver matching parameter wrong' });
  }

  trip.status = 'arriving';
  trip.driverId = driver.id;
  trip.driverName = driver.name;
  trip.driverPhone = driver.phone;
  trip.driverVehicle = driver.vehicleModel;
  trip.driverPlate = driver.vehiclePlate;
  trip.driverRating = driver.rating;
  trip.progress = 0;
  trip.updatedAt = new Date().toISOString();

  driver.status = 'busy';

  chats.push({
    id: `msg-${Date.now()}`,
    tripId: trip.id,
    senderRole: 'system',
    text: `Manual Dispatch: Fleet controller assigned ${driver.name} to this ride.`,
    timestamp: new Date().toISOString(),
  });

  res.json({ success: true, trip });
});

// ----------------- PROFILE MANAGEMENT & SAVED LOCATIONS APIS -----------------

// Update rider or driver personal profile
app.post('/api/profile/update', async (req, res) => {
  const { id, role, name, email, phone, vehicleModel, vehiclePlate, vehicleType } = req.body;

  if (!id) {
    return res.status(400).json({ success: false, error: 'User ID is required' });
  }

  try {
    // 1. Update in-memory collections (for immediate reactive UI update via /api/state)
    if (role === 'driver') {
      const driver = drivers.find(d => d.id === id);
      if (driver) {
        if (name) driver.name = name;
        if (email) driver.email = email;
        if (phone) driver.phone = phone;
        if (vehicleModel) driver.vehicleModel = vehicleModel;
        if (vehiclePlate) driver.vehiclePlate = vehiclePlate;
        if (vehicleType) driver.vehicleType = vehicleType;
      }
    } else {
      const rider = riders.find(r => r.id === id);
      if (rider) {
        if (name) rider.name = name;
        if (email) rider.email = email;
        if (phone) rider.phone = phone;
      }
    }

    // 2. Persist in SQL DB (if user account exists in DB)
    const sqlUser = await User.findByPk(id);
    if (sqlUser) {
      if (name) sqlUser.name = name;
      if (email) sqlUser.email = email;
      if (phone) sqlUser.phone = phone;
      if (role === 'driver') {
        if (vehicleModel) sqlUser.vehicleModel = vehicleModel;
        if (vehiclePlate) sqlUser.vehiclePlate = vehiclePlate;
        if (vehicleType) sqlUser.vehicleType = vehicleType;
      }
      await sqlUser.save();
    }

    res.json({ success: true, message: 'Profile updated successfully' });
  } catch (error: any) {
    console.error('Error updating profile in DB:', error);
    res.status(500).json({ success: false, error: 'Profile update failed', details: error.message });
  }
});

// Add or Remove rider saved locations
app.post('/api/profile/saved-locations', async (req, res) => {
  const { riderId, action, locationId, name, address, lat, lng, icon } = req.body;

  if (!riderId || !action) {
    return res.status(400).json({ success: false, error: 'riderId and action are required' });
  }

  const rider = riders.find(r => r.id === riderId);
  if (!rider) {
    return res.status(404).json({ success: false, error: 'Rider not found' });
  }

  if (action === 'add') {
    if (!name || !address) {
      return res.status(400).json({ success: false, error: 'Name and address are required to save location' });
    }
    const newLoc = {
      id: `save-${Date.now()}`,
      name,
      address,
      lat: lat || 8.4844 + (Math.random() - 0.5) * 0.02,
      lng: lng || -13.2351 + (Math.random() - 0.5) * 0.02,
      icon: icon || 'home'
    };
    rider.savedLocations = rider.savedLocations || [];
    rider.savedLocations.push(newLoc);
    return res.json({ success: true, message: 'Saved location added successfully', savedLocations: rider.savedLocations });
  } else if (action === 'delete') {
    if (!locationId) {
      return res.status(400).json({ success: false, error: 'locationId is required for deletion' });
    }
    rider.savedLocations = (rider.savedLocations || []).filter(loc => loc.id !== locationId);
    return res.json({ success: true, message: 'Saved location removed successfully', savedLocations: rider.savedLocations });
  }

  res.status(400).json({ success: false, error: 'Invalid action specified' });
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'Platform operational', timestamp: new Date().toISOString() });
});

// ----------------- VITE DEVELOPMENT & SINGLE RUNTIME ENGINE -----------------
async function startFullStackServer() {
  // Initialize Sequelize Database & Tables lazily prior to accepting HTTP connections
  await initDatabase();

  if (process.env.NODE_ENV !== 'production') {
    // Inject Vite middleware in development
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    // Serve production static builds
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`=========================================`);
    console.log(`  BRINGO RINDE FULL-STACK STARTUP BOOTED  `);
    console.log(`  Listening on http://0.0.0.0:${PORT}    `);
    console.log(`=========================================`);
  });
}

startFullStackServer();
