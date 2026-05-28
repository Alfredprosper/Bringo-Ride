import React, { useState } from 'react';
import {
  User as UserIcon,
  Mail,
  Phone,
  MapPin,
  Heart,
  Home,
  Briefcase,
  Star,
  Car,
  Plus,
  Trash2,
  Calendar,
  DollarSign,
  CreditCard,
  CheckCircle2,
  XCircle,
  RefreshCw,
  BadgeAlert,
  GraduationCap,
  Smile,
  ShieldAlert,
  ExternalLink
} from 'lucide-react';
import { Trip, Driver, Rider, SavedLocation, Location } from '../types';

interface UserProfileProps {
  user: any; // Can be Rider or Driver
  role: 'rider' | 'driver';
  trips: Trip[];
  landmarks?: Location[];
  onUpdateSuccess: () => void;
  triggerToast: (msg: string) => void;
  onClose?: () => void;
}

export const UserProfile: React.FC<UserProfileProps> = ({
  user,
  role,
  trips,
  landmarks = [],
  onUpdateSuccess,
  triggerToast,
  onClose
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'details' | 'locations' | 'history'>('details');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Edit fields state
  const [name, setName] = useState(user?.name || '');
  const [email, setEmail] = useState(user?.email || '');
  const [phone, setPhone] = useState(user?.phone || '');

  // Driver specifics state
  const [vehicleModel, setVehicleModel] = useState(role === 'driver' ? (user as Driver).vehicleModel || '' : '');
  const [vehiclePlate, setVehiclePlate] = useState(role === 'driver' ? (user as Driver).vehiclePlate || '' : '');
  const [vehicleType, setVehicleType] = useState<'comfort' | 'standard' | 'boda'>(
    role === 'driver' ? (user as Driver).vehicleType || 'boda' : 'boda'
  );

  // Add saved location form state
  const [showAddLocation, setShowAddLocation] = useState(false);
  const [newLocName, setNewLocName] = useState('');
  const [newLocAddress, setNewLocAddress] = useState('');
  const [newLocIcon, setNewLocIcon] = useState('home');
  const [selectedLandmark, setSelectedLandmark] = useState('');

  // Auto fill address when selecting a landmark preset
  const handleLandmarkSelect = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const val = e.target.value;
    setSelectedLandmark(val);
    if (val) {
      const match = landmarks.find(l => l.name === val);
      if (match) {
        setNewLocName(match.name);
        setNewLocAddress(match.address);
      }
    }
  };

  // 1. Submit Profile details update
  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload: any = {
      id: user.id,
      role,
      name,
      email,
      phone
    };

    if (role === 'driver') {
      payload.vehicleModel = vehicleModel;
      payload.vehiclePlate = vehiclePlate;
      payload.vehicleType = vehicleType;
    }

    try {
      const res = await fetch('/api/profile/update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to apply profile changes');
      }

      triggerToast('✨ Personal profile updated and synced successfully!');
      
      // Update local storage if signed in user matches
      const currentStoredUser = localStorage.getItem('bringo_user_info');
      if (currentStoredUser) {
        const parsed = JSON.parse(currentStoredUser);
        if (parsed.id === user.id) {
          const updatedUser = { ...parsed, name, email, phone, ...payload };
          localStorage.setItem('bringo_user_info', JSON.stringify(updatedUser));
        }
      }

      onUpdateSuccess();
    } catch (err: any) {
      setError(err.message || 'Connecting to server failed');
    } finally {
      setLoading(false);
    }
  };

  // 2. Add Saved Location
  const handleAddLocationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLocName || !newLocAddress) return;

    setLoading(true);
    setError(null);

    // Grab coordinates if matched to landmark, or fallback to default
    const match = landmarks.find(l => l.name === newLocName || l.address === newLocAddress);
    const lat = match ? match.lat : 8.484;
    const lng = match ? match.lng : -13.235;

    try {
      const res = await fetch('/api/profile/saved-locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          riderId: user.id,
          action: 'add',
          name: newLocName,
          address: newLocAddress,
          lat,
          lng,
          icon: newLocIcon
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to register location');
      }

      triggerToast(`📍 Location '${newLocName}' saved to quick select!`);
      setShowAddLocation(false);
      setNewLocName('');
      setNewLocAddress('');
      setSelectedLandmark('');
      onUpdateSuccess();
    } catch (err: any) {
      setError(err.message || 'Connecting to server failed');
    } finally {
      setLoading(false);
    }
  };

  // 3. Delete Saved Location
  const handleDeleteLocation = async (locId: string, locName: string) => {
    if (!confirm(`Are you sure you want to remove '${locName}' from your saved locations?`)) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/profile/saved-locations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          riderId: user.id,
          action: 'delete',
          locationId: locId
        }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to remove location');
      }

      triggerToast(`🗑️ Saved location '${locName}' deleted.`);
      onUpdateSuccess();
    } catch (err: any) {
      setError(err.message || 'Connecting to server failed');
    } finally {
      setLoading(false);
    }
  };

  // Filter and Sort Trips
  const filteredTrips = trips
    .filter(t => (role === 'rider' && t.riderId === user.id) || (role === 'driver' && t.driverId === user.id))
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  // Icon mapping for saved locations
  const renderLocationIcon = (iconName: string) => {
    switch (iconName) {
      case 'home':
        return <Home className="w-4 h-4 text-sky-400" />;
      case 'briefcase':
        return <Briefcase className="w-4 h-4 text-amber-400" />;
      case 'school':
        return <GraduationCap className="w-4 h-4 text-purple-400" />;
      case 'heart':
        return <Heart className="w-4 h-4 text-rose-400" />;
      default:
        return <MapPin className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="bg-slate-950 border border-white/10 rounded-2xl overflow-hidden shadow-2xl flex flex-col w-full text-slate-100" id="user-profile-component">
      {/* Visual Header Panel */}
      <div className="relative bg-gradient-to-r from-blue-900/40 to-slate-900 px-6 py-6 border-b border-white/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-500 to-indigo-600 flex items-center justify-center text-white text-2xl font-extrabold shadow-lg shadow-blue-500/20 select-none">
            {name ? name[0].toUpperCase() : 'U'}
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-xl font-bold tracking-tight text-white">{name || 'Freetown Resident'}</h2>
              <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border tracking-wide uppercase ${
                role === 'driver' 
                  ? 'bg-yellow-400/10 border-yellow-400/30 text-yellow-400 font-mono' 
                  : 'bg-blue-400/10 border-blue-400/30 text-blue-400 font-mono'
              }`}>
                {role === 'driver' ? '🇬🇧 Driver Partner' : '🇸🇱 Rider Participant'}
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
              <Phone className="w-3 h-3 text-slate-500" /> {phone || 'No phone registered'}
              <span className="text-slate-600 block px-1">•</span>
              <Mail className="w-3 h-3 text-slate-500" /> {email || 'No email registered'}
            </p>
          </div>
        </div>

        {/* Dynamic Rating Indicator */}
        <div className="flex items-center gap-2 bg-white/5 border border-white/10 rounded-xl px-4 py-2 self-start md:self-auto">
          <Star className="w-4 h-4 text-yellow-400 fill-yellow-400 animate-pulse" />
          <div>
            <div className="text-sm font-black text-white">{role === 'driver' ? (user as Driver).rating.toFixed(1) : (user as Rider).rating.toFixed(1)} / 5.0</div>
            <p className="text-[10px] text-slate-500 tracking-wider uppercase font-semibold">Reputation Rating</p>
          </div>
        </div>
      </div>

      {/* Primary Sub Tabs */}
      <div className="flex bg-slate-900/60 p-1 border-b border-white/5">
        <button
          onClick={() => {
            setActiveSubTab('details');
            setError(null);
          }}
          className={`flex-1 py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 border-b-2 ${
            activeSubTab === 'details'
              ? 'border-blue-500 text-white bg-white/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
          id="tab-profile-personal-details"
        >
          <UserIcon className="w-4 h-4 text-blue-400" />
          Personal Settings
        </button>

        {role === 'rider' && (
          <button
            onClick={() => {
              setActiveSubTab('locations');
              setError(null);
            }}
            className={`flex-1 py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 border-b-2 ${
              activeSubTab === 'locations'
                ? 'border-blue-500 text-white bg-white/5'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
            id="tab-profile-saved-locations"
          >
            <MapPin className="w-4 h-4 text-amber-500" />
            Saved Locations ({((user as Rider).savedLocations || []).length})
          </button>
        )}

        <button
          onClick={() => {
            setActiveSubTab('history');
            setError(null);
          }}
          className={`flex-1 py-3 text-xs font-bold transition-all flex items-center justify-center gap-2 border-b-2 ${
            activeSubTab === 'history'
              ? 'border-blue-500 text-white bg-white/5'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
          id="tab-profile-active-history"
        >
          <Calendar className="w-4 h-4 text-purple-400" />
          Trip History ({filteredTrips.length})
        </button>
      </div>

      {/* Error displays */}
      {error && (
        <div className="mx-6 mt-4 p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs flex items-center gap-2 leading-5">
          <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
          <span><strong>Profile Modification Refused:</strong> {error}</span>
        </div>
      )}

      {/* Main Content Areas */}
      <div className="p-6 overflow-y-auto max-h-[500px]">
        
        {/* TAB 1: SUBMIT EDIT DETAILS FORM */}
        {activeSubTab === 'details' && (
          <form onSubmit={handleUpdateProfile} className="flex flex-col gap-5" id="profile-edit-form">
            <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <Smile className="w-4 h-4 text-blue-400" /> Personal Transportation credentials
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Full Professional Name</label>
                <div className="relative">
                  <UserIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-medium"
                    placeholder="Enter your name"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Email Address</label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                    placeholder="name@bringo.sl"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Phone Dials (SMS OTP verified)</label>
                <div className="relative">
                  <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all font-mono"
                    placeholder="+232 77 123456"
                  />
                </div>
              </div>

              {/* Driver Specializations Form Section */}
              {role === 'driver' && (
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wide">Vehicle Fleet Category</label>
                  <div className="relative">
                    <Car className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-amber-500" />
                    <select
                      value={vehicleType}
                      onChange={(e: any) => setVehicleType(e.target.value)}
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer"
                    >
                      <option value="boda">🏍️ Boda Bike Fleet (Motorcycle)</option>
                      <option value="standard">🚗 Standard Sedan Fleet (Taxi)</option>
                      <option value="comfort">💎 Premium Comfort Fleet (A/C Car)</option>
                    </select>
                  </div>
                </div>
              )}
            </div>

            {role === 'driver' && (
              <div className="p-4 bg-slate-900/60 border border-white/5 rounded-xl flex flex-col gap-4 mt-2">
                <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Car className="w-4 h-4" /> Vehicle Identification Numbers
                </span>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Vehicle Maker / Model Name</label>
                    <input
                      type="text"
                      required
                      value={vehicleModel}
                      onChange={(e) => setVehicleModel(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500"
                      placeholder="e.g. Honda CG125 or Toyota Corolla"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Sierra Leone Licensing Plate</label>
                    <input
                      type="text"
                      required
                      value={vehiclePlate}
                      onChange={(e) => setVehiclePlate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-lg bg-slate-950 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                      placeholder="e.g. SL-BODA-092"
                    />
                  </div>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-all mt-4 ${
                role === 'driver' 
                  ? 'bg-yellow-500 hover:bg-yellow-600 text-slate-950 shadow-lg shadow-yellow-500/10' 
                  : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg shadow-blue-500/10'
              }`}
            >
              {loading ? (
                <RefreshCw className="w-4 h-4 animate-spin" />
              ) : (
                'Save Profile & Sync Hub Registry'
              )}
            </button>
          </form>
        )}

        {/* TAB 2: SAVED LOCATIONS CONTROL */}
        {activeSubTab === 'locations' && role === 'rider' && (
          <div className="flex flex-col gap-6" id="locations-profile-section">
            <div className="flex justify-between items-center pb-2 border-b border-white/5">
              <div>
                <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Quick Select Coordinates</h3>
                <p className="text-[10px] text-slate-500 mt-0.5">Define pins for instantaneous dispatch suggestions</p>
              </div>
              <button
                onClick={() => setShowAddLocation(!showAddLocation)}
                className="bg-blue-600/20 hover:bg-blue-600 border border-blue-500/30 hover:border-blue-500 text-blue-400 hover:text-white px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                {showAddLocation ? 'Hide Panel' : 'Save New Pin'}
              </button>
            </div>

            {/* Save New Location Overlay Panel */}
            {showAddLocation && (
              <form onSubmit={handleAddLocationSubmit} className="p-4 bg-slate-900 border border-white/10 rounded-xl flex flex-col gap-4 animate-fade-in" id="add-saved-location-form">
                <span className="text-[10px] text-blue-400 font-extrabold uppercase tracking-widest block">📍 Save a New Destination Pin</span>
                
                {/* Seed Landmarks Select helper */}
                {landmarks.length > 0 && (
                  <div className="flex flex-col gap-1.5 bg-slate-950/40 p-2.5 rounded-lg border border-white/5">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Preset Landmark Autofill</label>
                    <select
                      value={selectedLandmark}
                      onChange={handleLandmarkSelect}
                      className="w-full px-2 py-1.5 bg-slate-900 border border-white/10 text-white text-xs rounded focus:outline-none"
                    >
                      <option value="">-- Choose a standard coordinate in Freetown --</option>
                      {landmarks.map((l) => (
                        <option key={l.name} value={l.name}>
                          🏢 {l.name} ({l.address})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Label Name</label>
                    <input
                      type="text"
                      required
                      value={newLocName}
                      onChange={(e) => setNewLocName(e.target.value)}
                      className="px-3 py-2 bg-slate-950 border border-white/10 text-white text-xs rounded-lg focus:outline-none focus:border-blue-500"
                      placeholder="e.g. My Favorite Restaurant"
                    />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[9px] text-slate-400 font-bold uppercase">Detailed Address</label>
                    <input
                      type="text"
                      required
                      value={newLocAddress}
                      onChange={(e) => setNewLocAddress(e.target.value)}
                      className="px-3 py-2 bg-slate-950 border border-white/10 text-white text-xs rounded-lg focus:outline-none focus:border-blue-500"
                      placeholder="e.g. Aberdeen Beach Rd, Freetown"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[9px] text-slate-400 font-bold uppercase">Associated Icon Badge</label>
                  <div className="flex gap-2">
                    {['home', 'briefcase', 'school', 'heart', 'pin'].map((icName) => (
                      <button
                        key={icName}
                        type="button"
                        onClick={() => setNewLocIcon(icName)}
                        className={`flex-1 py-1.5 border rounded-lg text-xs font-bold capitalize flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                          newLocIcon === icName
                            ? 'bg-blue-600/20 border-blue-500 text-white'
                            : 'bg-slate-950 border-white/5 text-slate-400 hover:text-white hover:bg-slate-900'
                        }`}
                      >
                        {renderLocationIcon(icName)}
                        <span className="hidden sm:inline">{icName}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 justify-end mt-2">
                  <button
                    type="button"
                    onClick={() => setShowAddLocation(false)}
                    className="px-4 py-2 border border-white/10 text-slate-400 text-xs rounded-lg hover:bg-white/5 transition-colors cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={loading || !newLocName || !newLocAddress}
                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    {loading ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : 'Store Location Pin'}
                  </button>
                </div>
              </form>
            )}

            {/* List of Locations */}
            {((user as Rider).savedLocations || []).length === 0 ? (
              <div className="p-8 text-center rounded-2xl bg-slate-900/30 border border-white/5 flex flex-col items-center gap-2">
                <MapPin className="w-10 h-10 text-slate-600" />
                <span className="text-slate-400 text-xs font-bold uppercase">No quick destinations stored yet</span>
                <p className="text-[10px] text-slate-500 max-w-xs mt-0.5 leading-4">
                  Define your regular pickup points like your apartment, job, university, or marina for extremely quick booking workflows.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3" id="saved-locations-grid">
                {((user as Rider).savedLocations || []).map((loc: SavedLocation) => (
                  <div
                    key={loc.id}
                    className="p-3.5 bg-slate-900 border border-white/10 hover:border-white/20 rounded-xl flex items-center justify-between gap-4 transition-all"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center">
                        {renderLocationIcon(loc.icon)}
                      </div>
                      <div>
                        <span className="text-xs font-bold text-white block">{loc.name}</span>
                        <span className="text-[10px] text-slate-400 truncate max-w-[180px] block mt-0.5" title={loc.address}>{loc.address}</span>
                      </div>
                    </div>

                    <button
                      onClick={() => handleDeleteLocation(loc.id, loc.name)}
                      disabled={loading}
                      className="w-7 h-7 bg-red-500/15 hover:bg-red-500 border border-red-500/20 hover:border-red-500 text-red-400 hover:text-white flex items-center justify-center rounded-lg transition-colors cursor-pointer disabled:opacity-50"
                      title="Delete saved address"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 3: TRIPS HISTORY LISTING */}
        {activeSubTab === 'history' && (
          <div className="flex flex-col gap-4" id="trips-history-section">
            <div className="pb-2 border-b border-white/5">
              <h3 className="text-sm font-bold text-slate-300 uppercase tracking-wider">Transportation Activity Logs</h3>
              <p className="text-[11px] text-slate-500 mt-0.5">Chronological index of recent Freetown network rides</p>
            </div>

            {filteredTrips.length === 0 ? (
              <div className="p-10 text-center rounded-2xl bg-slate-900/30 border border-white/5 flex flex-col items-center gap-2.5">
                <BadgeAlert className="w-10 h-10 text-slate-600" />
                <span className="text-slate-400 text-xs font-bold uppercase">No local trip logs retrieved</span>
                <p className="text-[10px] text-slate-500 max-w-xs mt-0.5">
                  Request a live ride and complete it with driver response simulated blocks to generate record logs.
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-3.5" id="history-trips-list">
                {filteredTrips.map((trip: Trip) => {
                  const isCompleted = trip.status === 'completed';
                  const isCancelled = trip.status === 'cancelled';
                  
                  return (
                    <div
                      key={trip.id}
                      className="bg-slate-900 border border-white/10 hover:border-white/20 rounded-xl p-4 flex flex-col gap-3 transition-colors text-left"
                    >
                      {/* Segment 1: Header metadata */}
                      <div className="flex items-center justify-between gap-4 pb-2 border-b border-white/5 text-[10px] font-mono font-medium">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-500">TRIP ID:</span>
                          <span className="text-slate-300 font-bold">{trip.id.toUpperCase().substring(0, 10)}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-500">DATE:</span>
                          <span className="text-slate-300 font-bold">
                            {new Date(trip.createdAt).toLocaleDateString()} at{' '}
                            {new Date(trip.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </div>

                        {/* Status Label Badges */}
                        <div className="flex items-center">
                          {isCompleted ? (
                            <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-bold text-[9px] px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wide">
                              <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                              Completed
                            </span>
                          ) : isCancelled ? (
                            <span className="bg-red-500/10 border border-red-500/30 text-red-400 font-bold text-[9px] px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wide">
                              <XCircle className="w-3 h-3 text-red-500" />
                              Cancelled
                            </span>
                          ) : (
                            <span className="bg-blue-500/10 border border-blue-500/30 text-blue-400 font-bold text-[9px] px-2 py-0.5 rounded-full flex items-center gap-1 uppercase tracking-wide animate-pulse">
                              Active
                            </span>
                          )}
                        </div>
                      </div>

                      {/* Segment 2: Travel Details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pb-2 border-b border-white/5">
                        <div className="flex flex-col gap-1.5 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-blue-500"></span>
                            <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">PICKUP LOCATION</span>
                          </div>
                          <span className="text-slate-200 font-bold pl-4">{trip.pickup.name}</span>
                          <span className="text-[10px] text-slate-400 pl-4">{trip.pickup.address}</span>
                        </div>

                        <div className="flex flex-col gap-1.5 text-xs">
                          <div className="flex items-center gap-2">
                            <span className="w-2 h-2 rounded-full bg-yellow-400"></span>
                            <span className="text-[9px] text-slate-500 uppercase tracking-wider font-semibold">DESTINATION TERMINAL</span>
                          </div>
                          <span className="text-slate-200 font-bold pl-4">{trip.destination.name}</span>
                          <span className="text-[10px] text-slate-400 pl-4">{trip.destination.address}</span>
                        </div>
                      </div>

                      {/* Segment 3: Matched Partner and Payment */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                        <div className="flex items-center gap-3">
                          {role === 'rider' ? (
                            // Showing driver info to rider
                            <div className="flex items-center gap-2 text-xs">
                              <div className="w-7 h-7 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-slate-400 uppercase">
                                {trip.driverName ? trip.driverName[0] : '?'}
                              </div>
                              <div>
                                <p className="text-slate-400 text-[10px] font-semibold">REPUTED PARTNER</p>
                                <p className="font-bold text-slate-200">{trip.driverName || 'No driver assigned'}</p>
                                {trip.driverVehicle && (
                                  <p className="text-[9px] text-slate-500">{trip.driverVehicle} ({trip.driverPlate})</p>
                                )}
                              </div>
                            </div>
                          ) : (
                            // Showing rider info to driver
                            <div className="flex items-center gap-2 text-xs">
                              <div className="w-7 h-7 rounded-sm bg-slate-800 border border-white/10 flex items-center justify-center font-bold text-slate-400 uppercase">
                                {trip.riderName ? trip.riderName[0] : '?'}
                              </div>
                              <div>
                                <p className="text-slate-400 text-[10px] font-semibold">RIDER PARTICIPANT</p>
                                <p className="font-bold text-slate-200">{trip.riderName}</p>
                                <p className="text-[9px] text-slate-500">Phone: {trip.riderPhone}</p>
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Cost & Rating Info */}
                        <div className="flex items-center gap-4 text-right">
                          <div className="flex flex-col items-end">
                            <span className="text-[10px] text-slate-500 uppercase font-semibold">FARE CHARGE</span>
                            <span className="text-sm font-black text-emerald-400 font-mono flex items-center">
                              <DollarSign className="w-3.5 h-3.5 shrink-0" /> {trip.fare.toFixed(2)} {trip.currency || 'SLE'}
                            </span>
                            <span className="text-[8px] text-slate-500 uppercase tracking-widest leading-none mt-1 flex items-center gap-0.5">
                              <CreditCard className="w-2.5 h-2.5" /> {trip.paymentMethod.replace(/_/g, ' ')}
                            </span>
                          </div>

                          {/* Render Stars Rating representation */}
                          {isCompleted && (
                            <div className="border-l border-white/5 pl-4 flex flex-col items-end">
                              <span className="text-[10px] text-slate-500 uppercase font-semibold">FEEDBACK</span>
                              <div className="flex items-center gap-0.5 mt-0.5">
                                {[1, 2, 3, 4, 5].map((st) => (
                                  <Star
                                    key={st}
                                    className={`w-3 h-3 ${
                                      st <= (trip.ratingByRider || 5)
                                        ? 'text-yellow-400 fill-yellow-400'
                                        : 'text-slate-700'
                                    }`}
                                  />
                                ))}
                              </div>
                              {trip.reviewByRider && (
                                <p className="text-[10px] text-slate-400 italic max-w-[200px] truncate mt-1 break-all" title={trip.reviewByRider}>
                                  "{trip.reviewByRider}"
                                </p>
                              )}
                            </div>
                          )}
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </div>

      {onClose && (
        <div className="p-4 bg-slate-900 border-t border-white/5 flex justify-end">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            Close Profile Window
          </button>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
