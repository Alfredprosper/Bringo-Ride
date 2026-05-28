import React, { useState, useEffect, useRef } from 'react';
import {
  Compass,
  MapPin,
  Car,
  Navigation,
  Send,
  User,
  Shield,
  CreditCard,
  Award,
  Sliders,
  Users,
  CheckCircle,
  XCircle,
  Plus,
  RefreshCw,
  MessageSquare,
  AlertTriangle,
  Flame,
  Star,
  DollarSign,
  TrendingUp,
  FileText,
  Activity,
  Layers,
  Phone,
  ArrowRight,
  Sparkles,
  Wallet,
  LogOut
} from 'lucide-react';
import CityMap from './components/CityMap';
import Logo from './components/Logo';
import AuthPortal from './components/AuthPortal';
import UserProfile from './components/UserProfile';
import { Trip, Driver, Rider, PricingRule, SystemStats, Location, Message } from './types';

export default function App() {
  // Navigation / Tab state: 'rider' | 'driver' | 'dispatcher' | 'admin'
  const [activeTab, setActiveTab] = useState<'rider' | 'driver' | 'dispatcher' | 'admin'>('rider');

  // Backend Sync State
  const [riders, setRiders] = useState<Rider[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [chats, setChats] = useState<Message[]>([]);
  const [pricingRule, setPricingRule] = useState<PricingRule | null>(null);
  const [systemStats, setSystemStats] = useState<SystemStats | null>(null);
  const [landmarks, setLandmarks] = useState<Location[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notification, setNotification] = useState<string | null>(null);

  // Bringo Database JWT Auth State v2
  const [showAuthPortal, setShowAuthPortal] = useState(false);
  const [showUserProfileModal, setShowUserProfileModal] = useState(false);
  const [dbToken, setDbToken] = useState<string | null>(localStorage.getItem('bringo_jwt_token'));
  const [dbUser, setDbUser] = useState<any | null>(JSON.parse(localStorage.getItem('bringo_user_info') || 'null'));

  // Form States - Rider
  const [selectedPickup, setSelectedPickup] = useState<Location | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<Location | null>(null);
  const [promoCode, setPromoCode] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<string | null>(null);
  const [selectedVehicleType, setSelectedVehicleType] = useState<'comfort' | 'standard' | 'boda'>('boda');
  const [estimatedFare, setEstimatedFare] = useState<number | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<'stripe' | 'orange_money_sl' | 'afrimoney'>('orange_money_sl');
  const [topupAmount, setTopupAmount] = useState('');
  const [chatMessage, setChatMessage] = useState('');
  const [sosActive, setSosActive] = useState(false);

  // Review state
  const [ratingInput, setRatingInput] = useState<number>(5);
  const [reviewInput, setReviewInput] = useState('');

  // Form States - Driver
  const [selectedDriverId, setSelectedDriverId] = useState<string>('driver-1');
  const [kycFullname, setKycFullname] = useState('');
  const [kycPlate, setKycPlate] = useState('');
  const [kycModel, setKycModel] = useState('');
  const [kycType, setKycType] = useState<'comfort' | 'standard' | 'boda'>('boda');
  const [kycPhone, setKycPhone] = useState('');

  // Form States - Admin Pricing
  const [adminBaseFare, setAdminBaseFare] = useState('15');
  const [adminPerKm, setAdminPerKm] = useState('6.5');
  const [adminPerMin, setAdminPerMin] = useState('1.2');
  const [adminSurge, setAdminSurge] = useState('1.0');
  const [adminCommission, setAdminCommission] = useState('15');
  const [showHeatmap, setShowHeatmap] = useState(false);

  // References for scrolling chats
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Core synchronization
  const fetchState = async () => {
    try {
      const res = await fetch('/api/state');
      const data = await res.json();
      setRiders(data.riders || []);
      setDrivers(data.drivers || []);
      setTrips(data.trips || []);
      setChats(data.chats || []);
      setPricingRule(data.pricingRule || null);
      setSystemStats(data.stats || null);
      setLandmarks(data.landmarks || []);

      // Autofill Admin stats first time
      if (data.pricingRule && isLoading) {
        setAdminBaseFare(data.pricingRule.baseFare.toString());
        setAdminPerKm(data.pricingRule.perKmRate.toString());
        setAdminPerMin(data.pricingRule.perMinuteRate.toString());
        setAdminSurge(data.pricingRule.surgeMultiplier.toString());
        setAdminCommission(data.pricingRule.commissionRate.toString());
      }
      setIsLoading(false);
    } catch (err) {
      console.error('Error syncing Bringo Ride telemetry State:', err);
    }
  };

  useEffect(() => {
    fetchState();
    const interval = setInterval(fetchState, 3000);
    return () => clearInterval(interval);
  }, []);

  // Scroll to bottom of active conversation channel
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chats]);

  const activeRider = riders[0] || null;
  const activeDriver = drivers.find(d => d.id === selectedDriverId) || null;
  const activeRiderTrip = trips.find(t => t.riderId === activeRider?.id && t.status !== 'completed' && t.status !== 'cancelled') || null;

  // Resolve actual reactive user object matching either DB auth or active local participant
  const getResolvedProfileData = () => {
    const targetId = dbToken && dbUser ? dbUser.id : (activeTab === 'driver' ? activeDriver?.id : activeRider?.id);
    const targetRole = dbToken && dbUser ? dbUser.role : (activeTab === 'driver' ? 'driver' : 'rider');

    if (targetRole === 'driver') {
      return drivers.find(d => d.id === targetId) || activeDriver;
    } else {
      return riders.find(r => r.id === targetId) || activeRider;
    }
  };

  const resolvedProfileUser = getResolvedProfileData();
  const resolvedProfileRole = dbToken && dbUser ? dbUser.role : (activeTab === 'driver' ? 'driver' : 'rider');

  // Recalculate Estimates when endpoints modification triggers
  useEffect(() => {
    if (selectedPickup && selectedDestination) {
      const getEstimate = async () => {
        try {
          const res = await fetch('/api/trips/estimate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              pickup: selectedPickup,
              destination: selectedDestination,
              promoCode: appliedPromo || undefined,
            }),
          });
          const data = await res.json();
          if (data.fares) {
            setEstimatedFare(data.fares[selectedVehicleType]);
          }
        } catch (ex) {
          console.error(ex);
        }
      };
      getEstimate();
    }
  }, [selectedPickup, selectedDestination, selectedVehicleType, appliedPromo]);

  // Handle Location click selection from dynamic map
  const selectLocalLocation = (loc: Location, type: 'pickup' | 'destination') => {
    if (type === 'pickup') {
      setSelectedPickup(loc);
      triggerToast(`Pickup location set: ${loc.name}`);
    } else {
      setSelectedDestination(loc);
      triggerToast(`Destination location set: ${loc.name}`);
    }
  };

  const triggerToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAuthSuccess = (token: string, userData: any) => {
    setDbToken(token);
    setDbUser(userData);
    localStorage.setItem('bringo_jwt_token', token);
    localStorage.setItem('bringo_user_info', JSON.stringify(userData));
    triggerToast(`Welcome, ${userData.name}! Verified securely via Bringo DB JWT Gateway.`);
    setShowAuthPortal(false);
    fetchState();
  };

  const handleSignOut = () => {
    setDbToken(null);
    setDbUser(null);
    localStorage.removeItem('bringo_jwt_token');
    localStorage.removeItem('bringo_user_info');
    triggerToast("Successfully signed out of local JWT session.");
  };

  // OTP Validation Demo Verification flow
  const handleRiderOtpVerify = async () => {
    if (!activeRider) return;
    try {
      const smsRes = await fetch('/api/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: activeRider.phone, role: 'rider' }),
      });
      const smsData = await smsRes.json();
      const code = smsData.mockOtp;
      
      const verifyRes = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: activeRider.phone, otp: code, role: 'rider' }),
      });
      const verifyData = await verifyRes.json();
      if (verifyData.success) {
        triggerToast("Rider authenticated successfully via Sierra Leone OTP Service!");
        fetchState();
      }
    } catch (err) {
      triggerToast("Verification error: Try again");
    }
  };

  // Booking Flow Dispatch
  const handleRequestRide = async () => {
    if (!activeRider || !selectedPickup || !selectedDestination || !estimatedFare) {
      triggerToast("Please setup both Pickup and Destination pins");
      return;
    }

    try {
      const res = await fetch('/api/trips/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          riderId: activeRider.id,
          pickup: selectedPickup,
          destination: selectedDestination,
          fare: estimatedFare,
          paymentMethod: selectedPayment,
          promoCode: appliedPromo,
          vehicleType: selectedVehicleType,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Ride ordered! Finding Bringo Driver coordinates in Freetown...");
        fetchState();
      }
    } catch (ex) {
      triggerToast("Failed requesting, support node unresponsive");
    }
  };

  // Promo Engine check
  const applyPromoCode = () => {
    if (promoCode === 'BRINGO50') {
      setAppliedPromo('BRINGO50');
      triggerToast("Success! Coupon applied: 50% discount on fare");
    } else if (promoCode === 'WELCOME20') {
      setAppliedPromo('WELCOME20');
      triggerToast("Success! Coupon applied: 20% welcome discount");
    } else {
      triggerToast("Invalid promotion code");
    }
  };

  // Rider Wallet Recharge
  const executeWalletTopup = async () => {
    if (!activeRider || !topupAmount) return;
    try {
      const res = await fetch('/api/rider/wallet/topup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          riderId: activeRider.id,
          amount: topupAmount,
          gateway: selectedPayment,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(`Deposited ${topupAmount} SLE using ${selectedPayment.toUpperCase()}`);
        setTopupAmount('');
        fetchState();
      }
    } catch (ex) {
      triggerToast("Payment hub error - please check limits");
    }
  };

  // Customer / Rider Messaging
  const handleSendChat = async () => {
    if (!activeRiderTrip || !chatMessage.trim()) return;
    try {
      const res = await fetch('/api/trips/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId: activeRiderTrip.id,
          text: chatMessage,
          senderRole: 'rider',
        }),
      });
      const data = await res.json();
      if (data.success) {
        setChatMessage('');
        fetchState();
      }
    } catch (err) {
      triggerToast("Messaging gateway timeout");
    }
  };

  // Rating and review submit
  const handleRateTrip = async (tripId: string) => {
    try {
      const res = await fetch('/api/trips/rate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          tripId,
          rating: ratingInput,
          review: reviewInput,
          role: 'rider',
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Thank you for your review on Bringo!");
        setReviewInput('');
        fetchState();
      }
    } catch (err) {
      triggerToast("Rating registry failed");
    }
  };

  // Driver Status Actions (Toggle online/offline)
  const toggleDriverStatus = async () => {
    if (!activeDriver) return;
    const newStatus = activeDriver.status === 'online' ? 'offline' : 'online';
    try {
      const res = await fetch('/api/drivers/status', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId: activeDriver.id, status: newStatus }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(`You are now ${newStatus.toUpperCase()}`);
        fetchState();
      }
    } catch (ex) {
      console.error(ex);
    }
  };

  // Driver KYC Document Onboarding Upload Simulator
  const handleKycOnboarding = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDriver) return;
    try {
      const res = await fetch('/api/drivers/onboard', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          driverId: activeDriver.id,
          vehiclePlate: kycPlate,
          vehicleModel: kycModel,
          vehicleType: kycType,
          documents: {
            idCardUrl: 'https://images.unsplash.com/photo-1620121692029-d088224ddc74?w=400',
            drivingLicenseUrl: 'https://images.unsplash.com/photo-1554415707-6e8cfc93fe23?w=400',
          },
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("KYC Application submitted! Awaiting administrator evaluation.");
        setKycPlate('');
        setKycModel('');
        fetchState();
      }
    } catch (ex) {
      triggerToast("Registry error on file packet uploads");
    }
  };

  // Respond to request
  const driverRespondTrip = async (tripId: string, action: 'accept' | 'reject') => {
    try {
      const res = await fetch('/api/trips/respond', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tripId, driverId: selectedDriverId, action }),
      });
      const data = await res.json();
      triggerToast(action === 'accept' ? "Ride accepted! Routing to customer" : "Declined request");
      fetchState();
    } catch (ex) {
      console.error(ex);
    }
  };

  // Admin App Save Pricing Settings
  const handleSavePricing = async () => {
    try {
      const res = await fetch('/api/admin/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          baseFare: adminBaseFare,
          perKmRate: adminPerKm,
          perMinuteRate: adminPerMin,
          surgeMultiplier: adminSurge,
          commissionRate: adminCommission,
        }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Pricing Algorithm parameters calculated & synchronized successfully!");
        fetchState();
      }
    } catch (ex) {
      triggerToast("Network cluster rejected values");
    }
  };

  // Admin KYC decision Approval
  const handleApproveKyc = async (driverId: string, status: boolean) => {
    try {
      const res = await fetch('/api/admin/kyc/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId, approved: status }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast(status ? "Driver approved! Credentials active." : "Driver profile locked.");
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Dispatcher overrides
  const dispatcherAssignRide = async (tripId: string, driverId: string) => {
    try {
      const res = await fetch('/api/admin/dispatcher/assign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tripId, driverId }),
      });
      const data = await res.json();
      if (data.success) {
        triggerToast("Central dispatcher override assignment complete!");
        fetchState();
      }
    } catch (ex) {
      triggerToast("Dispatcher node assignment error");
    }
  };

  // SOS Emergency button logic
  const triggerSos = () => {
    setSosActive(!sosActive);
    if (!sosActive) {
      triggerToast("🚨 EMERGENCY PANIC ACTIVE! Local police & security services notified.");
    }
  };

  // Clean form pins
  const resetPins = () => {
    setSelectedPickup(null);
    setSelectedDestination(null);
    setEstimatedFare(null);
    setAppliedPromo(null);
    triggerToast("Map markers reset");
  };

  // Simulated live drivers with active trip mapping inside general workspace
  const mapAssociatedDrivers = drivers.filter(d => d.status !== 'offline');

  return (
    <div className="relative min-h-screen bg-[#020617] text-slate-100 font-sans flex flex-col select-none antialiased">
      {/* Background Neon Mesh Gradients for Frosted Glass vibe */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-600/10 rounded-full blur-[140px]"></div>
        <div className="absolute bottom-[15%] right-[-10%] w-[45%] h-[45%] bg-indigo-600/15 rounded-full blur-[140px]"></div>
        <div className="absolute top-[40%] right-[20%] w-[35%] h-[35%] bg-emerald-500/5 rounded-full blur-[120px]"></div>
      </div>

      {/* Persistent Notification Bar */}
      {notification && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-full max-w-md px-4 animate-bounce">
          <div className="bg-slate-900/90 border border-white/20 backdrop-blur-xl px-4 py-3 rounded-xl shadow-2xl flex items-center gap-3 text-xs font-medium text-blue-400">
            <Sparkles className="w-4 h-4 text-orange-400 shrink-0 animate-pulse" />
            <span className="flex-1 text-slate-200">{notification}</span>
          </div>
        </div>
      )}

      {/* Top Header Navigation */}
      <header className="relative z-10 border-b border-white/10 bg-white/5 backdrop-blur-md flex items-center justify-between px-6 py-4 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center gap-4 md:gap-8">
          <div className="flex items-center gap-2">
            <Logo size="sm" />
          </div>
          
          {/* Main Workspace Workspace Tabs */}
          <nav className="flex items-center gap-1.5 bg-white/5 border border-white/10 p-1 rounded-xl">
            <button
              onClick={() => setActiveTab('rider')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                activeTab === 'rider'
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Rider Portal
            </button>
            <button
              onClick={() => setActiveTab('driver')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                activeTab === 'driver'
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              Driver Suite
            </button>
            <button
              onClick={() => setActiveTab('dispatcher')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                activeTab === 'dispatcher'
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Sliders className="w-3.5 h-3.5" />
              Dispatcher Panel
            </button>
            <button
              onClick={() => setActiveTab('admin')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold tracking-wide transition-all duration-300 flex items-center gap-1.5 ${
                activeTab === 'admin'
                  ? 'bg-blue-500 text-white shadow-lg shadow-blue-500/20'
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Admin Controls
            </button>
          </nav>
        </div>

        {/* Global Network Status Info */}
        <div className="flex items-center gap-3">
          <button
            onClick={fetchState}
            className="p-2 hover:bg-white/5 rounded-xl border border-white/5 text-slate-400 hover:text-white transition-colors"
            title="Force synchronization"
          >
            <RefreshCw className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
          </button>
          
          <div className="hidden md:flex bg-emerald-500/10 border border-emerald-500/20 px-3 py-1.5 rounded-full items-center gap-2">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            <span className="text-[10px] text-emerald-400 font-mono tracking-wide font-bold">TELEMETRY SECURE</span>
          </div>

          {/* Secure DB Authentication State Display */}
          {dbToken && dbUser ? (
            <button
              onClick={() => setShowUserProfileModal(true)}
              className="flex items-center gap-2 bg-blue-500/10 hover:bg-blue-500/20 border border-blue-500/20 hover:border-blue-500/40 px-3 py-1.5 rounded-xl transition-all cursor-pointer active:scale-95 text-left"
              title="View & Edit Database Profile Settings"
              id="header-profile-db-user"
            >
              <div className="w-6 h-6 rounded bg-gradient-to-r from-blue-500 to-indigo-600 flex items-center justify-center font-bold text-[10px] text-white uppercase shrink-0">
                {dbUser.name[0]}
              </div>
              <div className="hidden lg:block">
                <p className="text-[10px] font-bold text-slate-200 line-clamp-1 max-w-[90px]">{dbUser.name}</p>
                <div className="flex items-center gap-1">
                  <span className="text-[8px] text-blue-400 capitalize">{dbUser.role}</span>
                  <span className="text-[8px] text-slate-500">•</span>
                  <span className="text-[8px] text-yellow-400 font-bold uppercase tracking-wider">Profile</span>
                </div>
              </div>
            </button>
          ) : activeRider && (
            <button
              onClick={() => setShowUserProfileModal(true)}
              className="flex items-center gap-2 bg-slate-800/60 hover:bg-slate-800 border border-white/5 hover:border-white/20 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer active:scale-95 text-left"
              title="View & Edit Participant Profile Settings"
              id="header-profile-local-user"
            >
              <div className="w-7 h-7 rounded-lg bg-pink-500 flex items-center justify-center font-bold text-xs text-white uppercase shadow-sm shrink-0">
                {activeRider.name[0]}
              </div>
              <div className="hidden lg:block">
                <p className="text-[10px] font-bold text-slate-200 truncate max-w-[80px]">{activeRider.name}</p>
                <div className="flex items-center gap-1">
                  <span className="text-[8px] text-slate-400">Rider</span>
                  <span className="text-[8px] text-slate-600">•</span>
                  <span className="text-[8px] text-blue-400 font-bold uppercase tracking-wider">Profile</span>
                </div>
              </div>
            </button>
          )}

          {/* Prominent Header Sign Out Button */}
          {dbToken && dbUser ? (
            <button
              onClick={handleSignOut}
              className="bg-red-600 hover:bg-red-700 text-white border border-red-500/30 px-3 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg shadow-red-500/25 active:scale-95 cursor-pointer hover:border-red-400"
              title="Sign Out of Bringo Secure Session"
              id="header-prominent-sign-out"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          ) : (
            <button
              onClick={() => setShowAuthPortal(true)}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white border border-blue-500/20 px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-lg active:scale-95 cursor-pointer"
              title="Authenticate with DB"
              id="header-prominent-sign-in"
            >
              <span>Sign In V2</span>
            </button>
          )}
        </div>
      </header>

      {/* Main Panel Content Setup */}
      <main className="relative z-10 flex-1 grid grid-cols-1 lg:grid-cols-12 p-6 gap-6 overflow-hidden min-h-0">
        
        {/* Left Interactive Tool columns Custom Layout */}
        <div className="col-span-1 lg:col-span-4 flex flex-col gap-6 overflow-y-auto pr-0 lg:pr-2 max-h-[calc(100vh-160px)]">

          {/* RIDER CONSOLE VIEW */}
          {activeTab === 'rider' && activeRider && (
            <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 flex flex-col gap-5 shadow-xl">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <div>
                  <h3 className="font-bold text-sm tracking-wide text-white">FREETOWN BOOKING DECK</h3>
                  <p className="text-[10px] text-slate-400">Order a standard boda or comfortable taxi instantly</p>
                </div>
                <span className="px-2 py-0.5 rounded bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono">
                  SLE {activeRider.walletBalance.toFixed(2)}
                </span>
              </div>

              {/* Saved Locations Shortcuts */}
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-2">Saved Locations Presets</span>
                <div className="grid grid-cols-2 gap-2">
                  {landmarks.map((loc) => (
                    <button
                      key={loc.name}
                      onClick={() => {
                        if (!selectedPickup) {
                          setSelectedPickup(loc);
                          triggerToast(`Pickup marked as ${loc.name}`);
                        } else {
                          setSelectedDestination(loc);
                          triggerToast(`Destination marked as ${loc.name}`);
                        }
                      }}
                      className="text-left p-2.5 rounded-xl bg-slate-900/60 hover:bg-slate-800 border border-white/5 text-[10px] tracking-wide text-slate-300 transition-all flex items-center gap-1.5 truncate cursor-pointer"
                    >
                      <MapPin className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <div className="truncate">
                        <p className="font-bold truncate text-slate-200">{loc.name}</p>
                        <p className="text-[8px] text-slate-500 truncate">{loc.address}</p>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Pin Address Selector Inputs */}
              <div className="space-y-3">
                <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 relative">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 flex-shrink-0"></span>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">1. Pickup Pin Terminal</span>
                      <p className="text-[11px] font-semibold text-slate-100 truncate">
                        {selectedPickup ? selectedPickup.name : 'Select standard location from map / presets'}
                      </p>
                    </div>
                    {selectedPickup && (
                      <button onClick={() => setSelectedPickup(null)} className="text-slate-500 hover:text-white text-xs">×</button>
                    )}
                  </div>
                </div>

                <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 relative">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-500 flex-shrink-0"></span>
                    <div className="flex-1 min-w-0">
                      <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">2. Destination Pin Point</span>
                      <p className="text-[11px] font-semibold text-slate-100 truncate">
                        {selectedDestination ? selectedDestination.name : 'Click any map pin / badge above'}
                      </p>
                    </div>
                    {selectedDestination && (
                      <button onClick={() => setSelectedDestination(null)} className="text-slate-500 hover:text-white text-xs">×</button>
                    )}
                  </div>
                </div>
                {selectedPickup && selectedDestination && (
                  <button onClick={resetPins} className="text-[9px] text-orange-400 hover:underline flex items-center justify-end w-full">
                    Reset route selection
                  </button>
                )}
              </div>

              {/* Vehicle Type Choice */}
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-2">3. Selection Vehicle Type</span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setSelectedVehicleType('boda')}
                    className={`p-2.5 rounded-xl border transition-all text-center cursor-pointer flex flex-col items-center justify-center ${
                      selectedVehicleType === 'boda'
                        ? 'bg-blue-500/20 border-blue-500 text-white shadow'
                        : 'bg-slate-900/60 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-lg mb-1">🏍️</span>
                    <span className="text-[9px] font-bold block uppercase">Boda-Boda</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">Rapid, Local</span>
                  </button>

                  <button
                    onClick={() => setSelectedVehicleType('standard')}
                    className={`p-2.5 rounded-xl border transition-all text-center cursor-pointer flex flex-col items-center justify-center ${
                      selectedVehicleType === 'standard'
                        ? 'bg-blue-500/20 border-blue-500 text-white shadow'
                        : 'bg-slate-900/60 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-lg mb-1">🚗</span>
                    <span className="text-[9px] font-bold block uppercase">Standard</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">Comfort Cab</span>
                  </button>

                  <button
                    onClick={() => setSelectedVehicleType('comfort')}
                    className={`p-2.5 rounded-xl border transition-all text-center cursor-pointer flex flex-col items-center justify-center ${
                      selectedVehicleType === 'comfort'
                        ? 'bg-blue-500/20 border-blue-500 text-white shadow'
                        : 'bg-slate-900/60 border-white/5 text-slate-400 hover:text-white'
                    }`}
                  >
                    <span className="text-lg mb-1">⭐</span>
                    <span className="text-[9px] font-bold block uppercase">Premium</span>
                    <span className="text-[8px] text-slate-400 mt-0.5">AC Executive</span>
                  </button>
                </div>
              </div>

              {/* Payment Gateway Selectors */}
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-2">4. Payment Gateway Route</span>
                <div className="grid grid-cols-3 gap-1.5">
                  <button
                    onClick={() => { setSelectedPayment('orange_money_sl'); triggerToast("Orange Money SL selected."); }}
                    className={`p-1.5 rounded-lg border text-[9px] font-semibold tracking-tight transition-all text-center ${
                      selectedPayment === 'orange_money_sl'
                        ? 'bg-orange-500/20 border-orange-500 text-orange-400'
                        : 'bg-slate-900/50 border-white/5 text-slate-400'
                    }`}
                  >
                    Orange Money
                  </button>
                  <button
                    onClick={() => { setSelectedPayment('afrimoney'); triggerToast("Afrimoney SL selected."); }}
                    className={`p-1.5 rounded-lg border text-[9px] font-semibold tracking-tight transition-all text-center ${
                      selectedPayment === 'afrimoney'
                        ? 'bg-red-500/20 border-red-500 text-red-400'
                        : 'bg-slate-900/50 border-white/5 text-slate-400'
                    }`}
                  >
                    Afrimoney
                  </button>
                  <button
                    onClick={() => { setSelectedPayment('stripe'); triggerToast("Stripe Payment card gateway active."); }}
                    className={`p-1.5 rounded-lg border text-[9px] font-semibold tracking-tight transition-all text-center ${
                      selectedPayment === 'stripe'
                        ? 'bg-indigo-505/20 border-indigo-500 text-indigo-400'
                        : 'bg-slate-900/50 border-white/5 text-slate-400'
                    }`}
                  >
                    Stripe Card
                  </button>
                </div>
              </div>

              {/* Promo Code Entry Wrapper */}
              <div>
                <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-1">Coupon / Promocode</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Enter Coupon (e.g. BRINGO50)"
                    value={promoCode}
                    onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                    className="flex-1 bg-slate-950 border border-white/10 rounded-xl px-3 py-1.5 text-xs text-white uppercase focus:outline-none focus:border-blue-500 font-mono"
                  />
                  <button
                    onClick={applyPromoCode}
                    className="bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold tracking-wide cursor-pointer transition-colors"
                  >
                    Apply
                  </button>
                </div>
              </div>

              {/* Ride Estimation Presentation & Dynamic Button Order Trigger */}
              {estimatedFare ? (
                <div className="bg-slate-950/80 p-4 rounded-xl border border-white/10 divide-y divide-white/5 animate-fade-in">
                  <div className="flex justify-between items-center pb-2 text-xs">
                    <span className="text-slate-400 font-medium">Freetown Standard Route Tariff</span>
                    <span className="text-slate-200 font-bold font-mono">SLE {estimatedFare.toFixed(2)}</span>
                  </div>
                  {appliedPromo && (
                    <div className="flex justify-between items-center py-2 text-[10px]">
                      <span className="text-orange-400 font-medium">Coupon active</span>
                      <span className="text-orange-400 font-bold font-mono">-50% BRINGO Ride Promo</span>
                    </div>
                  )}
                  <div className="pt-2">
                    <button
                      onClick={handleRequestRide}
                      className="w-full bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white text-xs font-bold py-3 px-4 rounded-xl shadow-lg shadow-blue-500/20 hover:scale-[1.01] transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <Navigation className="w-3.5 h-3.5" />
                      ORDER BRINGO RIDE NOW
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-950/20 p-4 rounded-xl border border-white/5 text-center text-[11px] text-slate-500">
                  Select pickup and destination on standard maps to load live route rate options.
                </div>
              )}

              {/* Database-Driven JWT Auth Gateway (V2) */}
              <div className="bg-slate-900 border border-white/10 rounded-xl p-3 flex flex-col gap-2 shadow-inner">
                {dbToken && dbUser ? (
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-2 text-emerald-400 text-[10px] leading-tight font-medium">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping shrink-0"></span>
                      <span>🛡️ Secure JWT Session: Active for <strong>{dbUser.name}</strong> ({dbUser.role === 'driver' ? 'Driver Partner' : 'Rider Participant'})</span>
                    </div>
                    <p className="text-[9px] text-slate-400 font-mono break-all truncate" title={dbToken}>
                      Token: {dbToken.slice(0, 30)}...
                    </p>
                    <div className="flex gap-2">
                      <button
                        onClick={handleSignOut}
                        className="bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-400 text-[9px] font-bold py-1 px-2.5 rounded transition-colors cursor-pointer"
                      >
                        Sign Out / Disconnect JWT
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    <p className="text-[10px] text-slate-300 leading-tight">
                      🔒 <strong>Bringo Database Auth (JWT):</strong> Access Sierra Leone's real backend signup, mobile SMS verification, and role registrations.
                    </p>
                    <button
                      onClick={() => setShowAuthPortal(true)}
                      className="bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-extrabold py-1.5 px-3 rounded-lg transition-colors cursor-pointer self-start"
                    >
                      Sign In or Sign Up via Database OTP (V2)
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* DRIVER MANAGEMENT PORTAL */}
          {activeTab === 'driver' && activeDriver && (
            <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 flex flex-col gap-5 shadow-xl">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <div className="flex items-center gap-2">
                  <img src={activeDriver.avatar} alt="drv" className="w-8 h-8 rounded-full border border-white/15" />
                  <div>
                    <h3 className="font-bold text-xs text-white">{activeDriver.name}</h3>
                    <p className="text-[9px] text-slate-400 uppercase font-mono">{activeDriver.vehiclePlate}</p>
                  </div>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-[10px] font-mono text-emerald-400">SLE {activeDriver.walletBalance.toFixed(2)}</span>
                  <span className="text-[8px] text-slate-400">Owner earnings</span>
                </div>
              </div>

              {/* Shift Switch status controller */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-white/5">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-400 font-bold block">Duty Status</span>
                    <p className="text-xs text-slate-200 mt-0.5 font-medium">
                      {activeDriver.status === 'online' ? '🟢 Online - Receiving Requests' : activeDriver.status === 'busy' ? '🚨 Busy - Driving Customer' : '⚪ Offline Shift'}
                    </p>
                  </div>
                  <button
                    onClick={toggleDriverStatus}
                    disabled={activeDriver.status === 'busy'}
                    className={`px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-wide transition-all ${
                      activeDriver.status === 'online'
                        ? 'bg-rose-500/20 hover:bg-rose-500 text-rose-300'
                        : 'bg-emerald-500 text-white shadow'
                    } disabled:opacity-40`}
                  >
                    {activeDriver.status === 'online' ? 'Go Offline' : 'Go Online'}
                  </button>
                </div>
              </div>

              {/* Selector for Driver Profile testing */}
              <div>
                <span className="text-[10px] uppercase font-mono text-slate-400 font-bold block mb-1">Switch Simulated Profile Driver</span>
                <select
                  value={selectedDriverId}
                  onChange={(e) => setSelectedDriverId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
                >
                  {drivers.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.vehicleType.toUpperCase()} - {d.status.toUpperCase()})
                    </option>
                  ))}
                </select>
              </div>

              {/* Onboarding documentation submission portal */}
              <div>
                <h4 className="text-xs font-bold text-slate-300 mb-2 uppercase font-mono tracking-wider">KYC Document Upload</h4>
                <form onSubmit={handleKycOnboarding} className="space-y-3.5">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[9px] text-slate-400 block mb-0.5">Vehicle License Plate</label>
                      <input
                        type="text"
                        placeholder="SL-COMFORT-981"
                        required
                        value={kycPlate}
                        onChange={(e) => setKycPlate(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-slate-100"
                      />
                    </div>
                    <div>
                      <label className="text-[9px] text-slate-400 block mb-0.5">Vehicle Model</label>
                      <input
                        type="text"
                        placeholder="Honda Fit / Bajaj"
                        required
                        value={kycModel}
                        onChange={(e) => setKycModel(e.target.value)}
                        className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-slate-100"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5">Vehicle Category Model</label>
                    <select
                      value={kycType}
                      onChange={(e: any) => setKycType(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-slate-100 focus:outline-none"
                    >
                      <option value="boda">Boda Boda (Motorcycle)</option>
                      <option value="standard">Standard Cabin</option>
                      <option value="comfort">Comfort AC Luxury</option>
                    </select>
                  </div>

                  <div className="bg-slate-950/40 p-3 rounded-lg border border-dashed border-white/10">
                    <span className="text-[10px] font-bold text-orange-400 flex items-center gap-1">
                      <FileText className="w-3.5 h-3.5" /> Custom SL ID & License Upload
                    </span>
                    <p className="text-[8px] text-slate-400 mt-1">Simulates file transport and uploads scanning. ID validation completes automatically inside review log.</p>
                  </div>

                  <button
                    type="submit"
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white font-bold py-2 rounded-xl text-xs transition-colors cursor-pointer"
                  >
                    Submit Files and Re-verify
                  </button>
                </form>
              </div>

              {/* Active incoming matching requests details */}
              {activeDriver.documents && !activeDriver.documents.approved && (
                <div className="bg-amber-400/10 border border-amber-400/20 p-3.5 rounded-xl">
                  <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1 uppercase">
                    <AlertTriangle className="w-3.5 h-3.5" /> Verification Pending Approval
                  </span>
                  <p className="text-[8.5px] text-slate-400 mt-1 lines-leading">
                    Your KYC document status is currently <strong>{activeDriver.documents.status.toUpperCase()}</strong>. Proceed to the <strong>Admin tab</strong> to review and instantly approve your papers.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* DISPATCHER MANUAL ASSIGNMENT & FLEET CONTROLLER */}
          {activeTab === 'dispatcher' && (
            <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
              <div>
                <h3 className="font-bold text-sm tracking-wide text-white">DISPATCHER CONSOLE</h3>
                <p className="text-[10px] text-slate-400">Manual ride-dispatching overrides and fleet control panel.</p>
              </div>

              <div className="border-t border-white/5 pt-3.5">
                <span className="text-[10px] font-bold text-orange-400 uppercase font-mono mb-2 block">Unassigned Trips Queue</span>

                {trips.filter((t) => t.status === 'searching' || t.status === 'matching').length === 0 ? (
                  <div className="bg-slate-950/20 p-4 border border-white/5 text-center text-[10px] text-slate-500 rounded-xl">
                    No active unallocated ride requests in Freetown central today.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {trips
                      .filter((t) => t.status === 'searching' || t.status === 'matching')
                      .map((trip) => (
                        <div key={trip.id} className="bg-slate-900/80 p-3 rounded-xl border border-white/5 flex flex-col gap-2">
                          <div className="flex justify-between text-[10px]">
                            <span className="font-mono text-blue-400 font-semibold">{trip.id.substring(5, 12)}</span>
                            <span className="text-orange-400 font-bold">SLE {trip.fare}</span>
                          </div>
                          <p className="text-[9px] text-slate-300">
                            <strong>Path:</strong> {trip.pickup.name.substring(0, 16)} → {trip.destination.name.substring(0, 16)}
                          </p>

                          {/* Quick assign buttons from online drivers group */}
                          <div className="mt-1">
                            <span className="text-[8px] uppercase tracking-wider text-slate-500 font-bold block mb-1">Assign Idle Driver</span>
                            <div className="flex flex-col gap-1.5">
                              {drivers
                                .filter((drv) => drv.status === 'online' && drv.documents.approved)
                                .map((drv) => (
                                  <button
                                    key={drv.id}
                                    onClick={() => dispatcherAssignRide(trip.id, drv.id)}
                                    className="bg-slate-800 hover:bg-blue-500 text-slate-200 hover:text-white border border-white/5 rounded px-2 py-1 text-[9px] font-semibold text-left transition-colors flex justify-between items-center"
                                  >
                                    <span>{drv.name} ({drv.vehiclePlate})</span>
                                    <span className="text-[8px] opacity-80 uppercase">{drv.vehicleType}</span>
                                  </button>
                                ))}
                              {drivers.filter((drv) => drv.status === 'online' && drv.documents.approved).length === 0 && (
                                <p className="text-[8px] text-slate-500">No approved drivers are online right now.</p>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ADMIN SETTINGS & PRICING ENGINE */}
          {activeTab === 'admin' && (
            <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
              <div>
                <h3 className="font-bold text-sm tracking-wide text-white">PLATFORM CONTROL SUITE</h3>
                <p className="text-[10px] text-slate-400">Configure core algorithms, view analytics and approve KYC forms.</p>
              </div>

              {/* Pricing Engine Variables controller */}
              <div className="border-t border-white/5 pt-3.5 space-y-3">
                <span className="text-[10px] font-bold text-orange-400 uppercase font-mono block mb-1">Pricing Engine Tariff Parameters</span>
                
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5">Base Fare (SLE)</label>
                    <input
                      type="number"
                      value={adminBaseFare}
                      onChange={(e) => setAdminBaseFare(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5">Per Km Rate (SLE)</label>
                    <input
                      type="number"
                      value={adminPerKm}
                      onChange={(e) => setAdminPerKm(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5">Surge Multiplier (x)</label>
                    <input
                      type="number"
                      step="0.1"
                      value={adminSurge}
                      onChange={(e) => setAdminSurge(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs font-mono text-slate-100"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-400 block mb-0.5">Bringo Commission (%)</label>
                    <input
                      type="number"
                      value={adminCommission}
                      onChange={(e) => setAdminCommission(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-lg p-2 text-xs font-mono text-slate-100"
                    />
                  </div>
                </div>

                <button
                  onClick={handleSavePricing}
                  className="w-full bg-blue-500 hover:bg-blue-600 font-bold py-2 px-4 rounded-xl text-xs transition-colors cursor-pointer"
                >
                  Save Algorithms Parameters
                </button>
              </div>

              {/* Dynamic demand Heatmap toggle */}
              <div className="bg-slate-950/60 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                <div>
                  <span className="text-[10px] font-bold text-slate-300 uppercase block">Map Surge Demand Overlay</span>
                  <p className="text-[8px] text-slate-500 mt-0.5">Visual representation of standard high-traffic zones</p>
                </div>
                <button
                  onClick={() => setShowHeatmap(!showHeatmap)}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-bold tracking-wide transition-all ${
                    showHeatmap ? 'bg-orange-500 text-white' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {showHeatmap ? 'Active' : 'Disabled'}
                </button>
              </div>

              {/* Driver KYC Verification Action block */}
              <div className="pt-2 border-t border-white/5">
                <span className="text-[10px] font-bold text-pink-400 uppercase font-mono block mb-2">KYC Document Approvals</span>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {drivers
                    .filter((drv) => drv.documents.status === 'pending')
                    .map((drv) => (
                      <div key={drv.id} className="bg-slate-900/60 border border-white/5 p-2 rounded-xl flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[10px] font-bold text-slate-100 truncate">{drv.name}</p>
                          <p className="text-[8px] text-slate-500 uppercase">{drv.vehicleModel} • {drv.vehiclePlate}</p>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <button
                            onClick={() => handleApproveKyc(drv.id, true)}
                            className="bg-emerald-500 hover:bg-emerald-600 text-white p-1 rounded text-[8px] font-bold cursor-pointer"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => handleApproveKyc(drv.id, false)}
                            className="bg-rose-500 hover:bg-rose-600 text-white p-1 rounded text-[8px] font-bold cursor-pointer"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  {drivers.filter((drv) => drv.documents.status === 'pending').length === 0 && (
                    <p className="text-[9px] text-slate-500 text-center py-2">No pending driver verifications in the queue.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Quick Wallet Direct Topups */}
          {activeRider && (
            <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 shadow-xl">
              <span className="text-[10px] uppercase font-mono tracking-wider font-bold text-slate-400 block mb-2">Recharge Wallet Mock Account</span>
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3 top-2.5 text-slate-500 text-xs font-mono">SLE</span>
                  <input
                    type="number"
                    placeholder="Deposit Amount"
                    value={topupAmount}
                    onChange={(e) => setTopupAmount(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl pl-10 pr-3 py-2 text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  onClick={executeWalletTopup}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-4 py-2 rounded-xl text-xs whitespace-nowrap cursor-pointer transition-colors"
                >
                  Top Up
                </button>
              </div>
              <p className="text-[8px] text-slate-400 mt-2">
                Simulates real-world Sierra Leone payments nodes including SMS callbacks and credit limits.
              </p>
            </div>
          )}
        </div>

        {/* Center Live Simulation details and Table Column */}
        <div className="col-span-1 lg:col-span-8 flex flex-col gap-6 min-w-0">
          
          {/* Freetown Map Canvas visualizer */}
          <div className="flex-1 min-h-[350px] relative rounded-3xl overflow-hidden glass-card flex flex-col">
            <CityMap
              drivers={mapAssociatedDrivers}
              activeTrip={activeRiderTrip}
              selectedPickup={selectedPickup}
              selectedDestination={selectedDestination}
              onSelectLocation={selectLocalLocation}
              heightClass="flex-1"
              showHeatmap={showHeatmap}
            />

            {/* Float emergency button */}
            <button
              onClick={triggerSos}
              className={`absolute bottom-4 left-4 z-20 px-3 py-2 rounded-xl font-bold text-[10px] flex items-center gap-1.5 tracking-wide shadow-2xl transition-all cursor-pointer ${
                sosActive
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/20'
              }`}
            >
              <Shield className="w-3.5 h-3.5 shrink-0" />
              {sosActive ? 'EMERGENCY ACTIVE (CALLING SL POLICE)' : 'EMERGENCY PANIC (SOS)'}
            </button>
          </div>

          {/* Core Interactive active trip simulation and Messaging Card */}
          {activeRiderTrip ? (
            <div className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 flex flex-col gap-4 shadow-xl animate-fade-in relative">
              <div className="flex justify-between items-center pb-2 border-b border-white/5">
                <div>
                  <span className="text-[8px] uppercase tracking-wider text-slate-400 font-bold block">ACTIVE TRIP ID: {activeRiderTrip.id.substring(5, 12).toUpperCase()}</span>
                  <p className="text-xs text-slate-200 mt-0.5">
                    Ride Status: <span className="text-blue-400 font-bold uppercase">{activeRiderTrip.status}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end">
                  <span className="text-xs font-mono font-bold text-orange-400">SLE {activeRiderTrip.fare.toFixed(2)}</span>
                  <p className="text-[8px] text-slate-500">Fare Amount</p>
                </div>
              </div>

              {/* Progress Slider simulation */}
              <div className="space-y-1">
                <div className="flex justify-between text-[9px] text-slate-400">
                  <span>Pickup: {activeRiderTrip.pickup.name}</span>
                  <span>Destination: {activeRiderTrip.destination.name}</span>
                </div>
                <div className="h-2 bg-slate-950/60 rounded-full overflow-hidden border border-white/5 relative">
                  <div
                    className="h-full bg-blue-500 transition-all duration-1000"
                    style={{ width: `${activeRiderTrip.progress * 100}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-[8px] text-slate-500 font-mono">
                  <span>Matched: {activeRiderTrip.driverName || 'Finding Driver...'}</span>
                  <span>Progress: {Math.round(activeRiderTrip.progress * 100)}%</span>
                </div>
              </div>

              {/* Live Chat & Smart Gemini Simulation Module */}
              <div className="bg-slate-950/60 border border-white/5 rounded-xl p-3 flex flex-col gap-3">
                <span className="text-[9px] font-bold text-orange-400 uppercase font-mono tracking-wider flex items-center justify-between">
                  <span>Bringo Chat Messaging Console</span>
                  <span className="text-[8px] text-blue-400 normal-case flex items-center gap-1">
                    <Sparkles className="w-3 h-3 text-emerald-400 animate-spin" /> Simulated driver responds to messages
                  </span>
                </span>

                {/* Messages stream channel */}
                <div className="space-y-2 max-h-[120px] overflow-y-auto pr-1">
                  {chats
                    .filter((msg) => msg.tripId === activeRiderTrip.id)
                    .map((msg) => {
                      const isSystem = msg.senderRole === 'system';
                      const isRider = msg.senderRole === 'rider';

                      return (
                        <div
                          key={msg.id}
                          className={`flex flex-col max-w-[85%] text-[10px] rounded-lg p-2 ${
                            isSystem
                              ? 'mx-auto bg-slate-800 text-slate-300 text-center border border-white/5'
                              : isRider
                                ? 'ml-auto bg-blue-600 text-white'
                                : 'mr-auto bg-slate-900 border border-white/5 text-slate-200'
                          }`}
                        >
                          <span className="text-[7px] uppercase font-bold text-slate-400 block tracking-wide mb-0.5">
                            {isSystem ? 'Bringo System Node' : isRider ? 'Rider Session' : 'Simulated Driver'}
                          </span>
                          <p>{msg.text}</p>
                        </div>
                      );
                    })}
                  {chats.filter((msg) => msg.tripId === activeRiderTrip.id).length === 0 && (
                    <p className="text-[9px] text-slate-500 text-center py-2">No messages sent yet. Ask the driver where they are in Freetown traffic!</p>
                  )}
                  <div ref={chatEndRef}></div>
                </div>

                {/* Chat send controllers */}
                <div className="flex gap-2">
                  <input
                    type="text"
                    placeholder="Type message to driver (e.g. 'Turn on AC, boss!')"
                    value={chatMessage}
                    onChange={(e) => setChatMessage(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && handleSendChat()}
                    className="flex-grow bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-white placeholder-slate-500 focus:outline-none"
                  />
                  <button
                    onClick={handleSendChat}
                    className="bg-blue-500 hover:bg-blue-600 text-white p-2.5 rounded-lg text-xs transition-colors cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Action responses trigger */}
              <div className="flex gap-2">
                {activeRiderTrip.status === 'searching' && (
                  <div className="w-full flex justify-between gap-3">
                    <div className="text-[10px] text-slate-400 flex items-center gap-1.5 animate-pulse">
                      <Compass className="w-4 h-4 text-orange-400" /> Auto-matching in progress... Please stand by.
                    </div>
                    {/* Simulated acceptance triggers */}
                    {drivers.filter(d => d.status === 'online').map((d) => (
                      <button
                        key={d.id}
                        onClick={() => driverRespondTrip(activeRiderTrip.id, 'accept')}
                        className="bg-slate-800 hover:bg-slate-700 text-white border border-white/15 px-2.5 py-1.5 rounded-lg text-[9px] font-bold cursor-pointer transition-transform"
                      >
                        Accept as {d.name}
                      </button>
                    ))}
                  </div>
                )}
                {activeRiderTrip.status !== 'completed' && activeRiderTrip.status !== 'cancelled' && (
                  <button
                    onClick={async () => {
                      const res = await fetch('/api/trips/cancel', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ tripId: activeRiderTrip.id }),
                      });
                      triggerToast("Trip request successfully cancelled.");
                      fetchState();
                    }}
                    className="ml-auto bg-slate-900 border border-rose-500/30 text-rose-300 hover:bg-rose-500 hover:text-white px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            </div>
          ) : (
            // Review rating pop up if most recent trip has concluded and remains unrated
            trips.filter(t => t.status === 'completed' && t.riderId === activeRider?.id && !t.ratingByRider).slice(-1).map((histTrip) => (
              <div key={histTrip.id} className="bg-white/5 border border-white/10 backdrop-blur-lg rounded-2xl p-5 shadow-xl animate-fade-in divide-y divide-white/5 space-y-3.5">
                <div>
                  <span className="text-[9px] font-bold text-emerald-400 uppercase font-mono tracking-wider">🌟 TRIP CONCLUDED - PLEASE PROVIDE RATING</span>
                  <h4 className="text-xs font-bold text-slate-100">Rate your standard trip with {histTrip.driverName || 'Bringo Partner'}</h4>
                  <p className="text-[10.5px] text-slate-400 mt-1">Help build a reliable community standard across Freetown central districts.</p>
                </div>

                <div className="pt-3.5 space-y-3">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-semibold text-slate-300">Stars rating:</span>
                    <div className="flex gap-1">
                      {[1, 2, 3, 4, 5].map((st) => (
                        <button
                          key={st}
                          onClick={() => setRatingInput(st)}
                          className={`p-1 scale-110 transition-transform hover:scale-125 ${st <= ratingInput ? 'text-amber-400' : 'text-slate-600'}`}
                        >
                          <Star className="w-5 h-5 fill-current" />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Comment on driver performance (e.g., 'Very quick driver, helpful with bags')"
                      value={reviewInput}
                      onChange={(e) => setReviewInput(e.target.value)}
                      className="flex-grow bg-slate-950 border border-white/10 rounded-lg p-2 text-xs text-white"
                    />
                    <button
                      onClick={() => handleRateTrip(histTrip.id)}
                      className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-2 px-4 rounded-lg text-xs transition-colors cursor-pointer"
                    >
                      Rate Trip
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}

          {/* Table representing standard Logs and System stream logs */}
          <div className="h-56 bg-white/5 border border-white/10 backdrop-blur-lg rounded-3xl overflow-hidden flex flex-col shadow-xl">
            <div className="px-6 py-4 border-b border-white/5 flex items-center justify-between">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-200">Live Sierra Leone Trip Stream</h4>
                <p className="text-[9px] text-slate-400">Continuous telemetry pipeline from Bringo cabs and boda networks</p>
              </div>
              <span className="px-2.5 py-1 bg-white/5 border border-white/10 text-slate-400 rounded-lg text-[9px] font-mono">
                {trips.length} Trips Registries
              </span>
            </div>

            <div className="flex-1 overflow-y-auto">
              <table className="w-full text-left">
                <thead className="text-[10px] text-slate-400 uppercase tracking-wider font-mono bg-white/[0.02]/30 border-b border-white/5">
                  <tr>
                    <th className="px-6 py-2.5">Trip ID</th>
                    <th className="px-6 py-2.5">Driver</th>
                    <th className="px-6 py-2.5">Rider</th>
                    <th className="px-6 py-2.5">Freetown Route</th>
                    <th className="px-6 py-2.5">Status</th>
                    <th className="px-6 py-2.5 text-right">Fare (SLE)</th>
                  </tr>
                </thead>
                <tbody className="text-xs text-slate-300 divide-y divide-white/5">
                  {trips.slice().reverse().map((trip) => {
                    const progressVal = Math.round(trip.progress * 100);
                    return (
                      <tr key={trip.id} className="hover:bg-white/[0.02] transition-colors">
                        <td className="px-6 py-3 font-mono text-[10px] text-blue-400 font-bold">{trip.id.substring(5, 12).toUpperCase()}</td>
                        <td className="px-6 py-3">
                          <span className="font-semibold text-slate-200">{trip.driverName || 'Allocating...'}</span>
                        </td>
                        <td className="px-6 py-3 text-slate-400">{trip.riderName}</td>
                        <td className="px-6 py-3 text-slate-300 text-[11px] truncate max-w-[140px]" title={`${trip.pickup.name} to ${trip.destination.name}`}>
                          {trip.pickup.name.split(' ')[0]} → {trip.destination.name.split(' ')[0]}
                        </td>
                        <td className="px-6 py-3">
                          <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${
                            trip.status === 'completed'
                              ? 'bg-emerald-400/10 text-emerald-400 border border-emerald-500/20'
                              : trip.status === 'cancelled'
                                ? 'bg-rose-400/10 text-rose-400 border border-rose-500/20'
                                : 'bg-blue-400/10 text-blue-400 border border-blue-500/20 animate-pulse'
                          }`}>
                            {trip.status.toUpperCase()} {trip.status === 'active' || trip.status === 'arriving' ? `(${progressVal}%)` : ''}
                          </span>
                        </td>
                        <td className="px-6 py-3 text-right font-mono font-bold text-slate-250">
                          SLE {trip.fare.toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                  {trips.length === 0 && (
                    <tr>
                      <td colSpan={6} className="text-center py-8 text-xs text-slate-500 font-mono">
                        Awaiting initial customer ride booking inside Aberdeen, Lumley or Central Cotton Tree.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </main>

      {/* Footer System Metrics Panel */}
      <footer className="h-12 relative z-10 border-t border-white/10 bg-black/40 backdrop-blur-md flex items-center px-6 gap-6 justify-between shrink-0">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2 text-[10px] text-slate-500">
            <span className="uppercase tracking-widest font-mono text-[9px] text-slate-400">Active Fleet Count:</span>
            <span className="text-emerald-400 font-bold font-mono">
              {systemStats ? systemStats.onlineDrivers : 0} Drivers
            </span>
          </div>
          <div className="hidden sm:flex items-center gap-2 text-[10px] text-slate-500">
            <span className="uppercase tracking-widest font-mono text-[9px] text-slate-400">Total volume processed:</span>
            <span className="text-blue-400 font-bold font-mono">
              SLE {systemStats ? systemStats.totalRevenue.toFixed(2) : '0.00'}
            </span>
          </div>
          <div className="hidden md:flex items-center gap-2 text-[10px] text-slate-500">
            <span className="uppercase tracking-widest font-mono text-[9px] text-slate-400">Bringo Commissions Collected:</span>
            <span className="text-orange-400 font-bold font-mono">
              SLE {systemStats ? systemStats.totalCommissionEarned.toFixed(2) : '0.00'}
            </span>
          </div>
        </div>
        <div className="text-[10px] text-slate-500 font-mono">
          BRINGO RIDE v3.5-PROD • West Africa Hub
        </div>
      </footer>

      {/* Auth Portal Modal Overlay */}
      {showAuthPortal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in">
          <div className="relative w-full max-w-md">
            <button
              onClick={() => setShowAuthPortal(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-800 border border-white/20 hover:border-white/40 text-slate-400 hover:text-white flex items-center justify-center font-bold text-sm shadow-xl transition-all cursor-pointer z-50"
              title="Close authentication"
            >
              ✕
            </button>
            <AuthPortal onAuthSuccess={handleAuthSuccess} onClose={() => setShowAuthPortal(false)} />
          </div>
        </div>
      )}

      {/* Dynamic User Profile Modal Overlay */}
      {showUserProfileModal && resolvedProfileUser && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 animate-fade-in overflow-y-auto">
          <div className="relative w-full max-w-3xl my-8">
            <button
              onClick={() => setShowUserProfileModal(false)}
              className="absolute -top-3 -right-3 w-8 h-8 rounded-full bg-slate-800 border border-white/20 hover:border-white/40 text-slate-400 hover:text-white flex items-center justify-center font-bold text-sm shadow-xl transition-all cursor-pointer z-50"
              title="Close Profile screen"
            >
              ✕
            </button>
            <UserProfile
              user={resolvedProfileUser}
              role={resolvedProfileRole}
              trips={trips}
              landmarks={landmarks}
              onUpdateSuccess={fetchState}
              triggerToast={triggerToast}
              onClose={() => setShowUserProfileModal(false)}
            />
          </div>
        </div>
      )}
    </div>
  );
}
