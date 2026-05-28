import React, { useState } from 'react';
import { Send, Key, User, Mail, ShieldCheck, Car, Briefcase, RefreshCw, Smartphone, ClipboardCheck } from 'lucide-react';
import Logo from './Logo';

interface AuthPortalProps {
  onAuthSuccess: (token: string, userData: any) => void;
  onClose?: () => void;
}

export const AuthPortal: React.FC<AuthPortalProps> = ({ onAuthSuccess, onClose }) => {
  const [role, setRole] = useState<'rider' | 'driver'>('rider');
  const [phone, setPhone] = useState('+23277123456');
  const [otpCode, setOtpCode] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  // Driver specifics
  const [vehicleModel, setVehicleModel] = useState('Honda CG125');
  const [vehiclePlate, setVehiclePlate] = useState('SL-BODA-092');
  const [vehicleType, setVehicleType] = useState<'boda' | 'standard' | 'comfort'>('boda');

  // Flow State
  const [step, setStep] = useState<'phone' | 'otp' | 'register'>('phone');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [receivedMockOtp, setReceivedMockOtp] = useState<string | null>(null);

  // 1. Send OTP
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuccess(null);

    try {
      const res = await fetch('/api/v2/auth/otp/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, role }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Failed to dispatch verification code');
      }

      setReceivedMockOtp(data.mockOtp || null);
      setSuccess(`Secure One-Time Password sent to ${phone}`);
      setStep('otp');
    } catch (err: any) {
      setError(err.message || 'Connection to authentication service failed');
    } finally {
      setLoading(false);
    }
  };

  // 2. Verify OTP
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/v2/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, otpCode, role }),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Invalid or expired OTP code entered');
      }

      if (data.isNewUser) {
        setSuccess('OTP Code Verified! Complete registration in Freetown network');
        setStep('register');
      } else {
        setSuccess('Authentication complete! Verified via JWT secure payload.');
        onAuthSuccess(data.token, data.user);
      }
    } catch (err: any) {
      setError(err.message || 'OTP verification declined');
    } finally {
      setLoading(false);
    }
  };

  // 3. Complete Signup / Registration
  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    const payload: any = {
      phone,
      name,
      email,
      role,
    };

    if (role === 'driver') {
      payload.vehicleModel = vehicleModel;
      payload.vehiclePlate = vehiclePlate;
      payload.vehicleType = vehicleType;
    }

    try {
      const res = await fetch('/api/v2/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error(data.message || 'Registration rejected by Sierra Leone database rules');
      }

      setSuccess('Account registered successfully! Authentication JWT Token released.');
      onAuthSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-white/10 rounded-2xl p-6 shadow-2xl relative overflow-hidden flex flex-col gap-6" id="bringo-auth-portal">
      {/* Decorative ambient background */}
      <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-400/5 rounded-full blur-2xl pointer-events-none"></div>
      <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl pointer-events-none"></div>

      {/* Header and Branding */}
      <div className="flex flex-col items-center text-center gap-2 relative z-10 border-b border-white/5 pb-5">
        <Logo size="md" />
        <p className="text-slate-400 text-xs mt-2 max-w-sm">
          Secure identity verification matching the Freetown transportation grid
        </p>
      </div>

      {/* Error and Success Indicators */}
      {error && (
        <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs leading-5">
          ⚠️ <strong>Auth Failure:</strong> {error}
        </div>
      )}

      {success && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs leading-5">
          ✅ <strong>Status Update:</strong> {success}
        </div>
      )}

      {/* Step 1: Input Phone and Role Selection */}
      {step === 'phone' && (
        <form onSubmit={handleSendOtp} className="flex flex-col gap-5 relative z-10" id="send-otp-form">
          {/* Custom Dual-Tab Selector for Roles */}
          <div className="flex bg-slate-950/60 p-1.5 rounded-xl border border-white/5">
            <button
              type="button"
              onClick={() => {
                setRole('rider');
                setPhone('+23277123456');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                role === 'rider'
                  ? 'bg-blue-600 text-white shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              Rider Account
            </button>
            <button
              type="button"
              onClick={() => {
                setRole('driver');
                setPhone('+23277987654');
              }}
              className={`flex-1 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 ${
                role === 'driver'
                  ? 'bg-yellow-500 text-slate-950 shadow-lg'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              <Car className="w-3.5 h-3.5" />
              Driver Account
            </button>
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">Phone Number (E.164 code)</label>
            <div className="relative">
              <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="+23277123456"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono text-sm focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
            <p className="text-[10px] text-slate-500">
              For immediate sandbox preview, use standard Sierra Leone dials (+232)
            </p>
          </div>

          <button
            type="submit"
            disabled={loading}
            className={`w-full py-2.5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 transition-all cursor-pointer ${
              role === 'driver'
                ? 'bg-yellow-500 hover:bg-yellow-600 text-slate-950'
                : 'bg-blue-600 hover:bg-blue-700 text-white'
            } disabled:opacity-50`}
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <>
                <Send className="w-4 h-4" />
                Dispatch Secure OTP Code
              </>
            )}
          </button>
        </form>
      )}

      {/* Step 2: Input Verification Code */}
      {step === 'otp' && (
        <form onSubmit={handleVerifyOtp} className="flex flex-col gap-5 relative z-10" id="verify-otp-form">
          {/* Helper Mock OTP Reveal Alert */}
          {receivedMockOtp && (
            <div className="p-3 rounded-xl bg-yellow-400/10 border border-yellow-400/20 text-yellow-300 text-xs flex items-center justify-between">
              <div className="flex items-center gap-2 font-medium">
                <Key className="w-4 h-4 animate-pulse shrink-0" />
                <span>[Mock Gateway SMS]: Code is <strong>{receivedMockOtp}</strong></span>
              </div>
              <button
                type="button"
                onClick={() => setOtpCode(receivedMockOtp)}
                className="px-2 py-1 bg-yellow-400 text-slate-950 text-[10px] font-bold rounded hover:bg-yellow-500 transition-colors"
              >
                Auto Fill
              </button>
            </div>
          )}

          <div className="flex flex-col gap-1.5">
            <label className="text-[10px] text-slate-400 uppercase tracking-wider font-semibold">6-Digit Verification Code</label>
            <div className="relative">
              <Key className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                maxLength={6}
                required
                value={otpCode}
                onChange={(e) => setOtpCode(e.target.value)}
                placeholder="123456"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-950/80 border border-white/10 text-white font-mono text-sm tracking-widest text-center focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={() => {
                setStep('phone');
                setReceivedMockOtp(null);
                setSuccess(null);
              }}
              className="flex-1 py-2.5 rounded-xl border border-white/10 hover:bg-white/5 text-slate-400 hover:text-white transition-colors text-xs font-semibold"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={loading || otpCode.length !== 6}
              className="flex-1 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
            >
              {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Verify Code'}
            </button>
          </div>
        </form>
      )}

      {/* Step 3: Register New User Profile */}
      {step === 'register' && (
        <form onSubmit={handleRegister} className="flex flex-col gap-4 relative z-10" id="register-form">
          <div className="bg-slate-950/40 p-3 rounded-lg border border-white/5 text-[11px] text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
            <span>Account verified! Complete the profile fields to lock registration with database.</span>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase">Full Name</label>
            <div className="relative">
              <User className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="John Kamara"
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-[10px] text-slate-400 font-bold uppercase">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="john.kamara@gmail.com"
                className="w-full pl-10 pr-4 py-2 rounded-xl bg-slate-950/80 border border-white/10 text-white text-xs focus:outline-none focus:border-blue-500 transition-colors"
              />
            </div>
          </div>

          {/* Conditional Driver Registration Fields */}
          {role === 'driver' && (
            <div className="mt-2 p-3 bg-yellow-500/5 rounded-xl border border-yellow-500/10 flex flex-col gap-3">
              <span className="text-[10px] text-yellow-400 font-bold uppercase tracking-wide flex items-center gap-1.5 pb-1 border-b border-white/5">
                <Car className="w-3.5 h-3.5" />
                Vehicle Specifications
              </span>
              
              <div className="grid grid-cols-2 gap-2">
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-400 uppercase">Model / Brand</label>
                  <input
                    type="text"
                    required
                    value={vehicleModel}
                    onChange={(e) => setVehicleModel(e.target.value)}
                    placeholder="Honda CG125"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-white/5 text-white text-xs focus:outline-none focus:border-blue-500"
                  />
                </div>
                <div className="flex flex-col gap-1">
                  <label className="text-[9px] text-slate-400 uppercase">License Plate</label>
                  <input
                    type="text"
                    required
                    value={vehiclePlate}
                    onChange={(e) => setVehiclePlate(e.target.value)}
                    placeholder="SL-BODA-092"
                    className="w-full px-2.5 py-1.5 rounded-lg bg-slate-950/80 border border-white/5 text-white text-xs focus:outline-none focus:border-blue-500 font-mono"
                  />
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[9px] text-slate-400 uppercase">Vehicle Fleet Type</label>
                <select
                  value={vehicleType}
                  onChange={(e: any) => setVehicleType(e.target.value)}
                  className="w-full px-2 py-1.5 rounded-lg bg-slate-950/80 border border-white/5 text-white text-xs focus:outline-none focus:border-blue-500"
                >
                  <option value="boda">🏍️ Boda Bike Fleet</option>
                  <option value="standard">🚗 Standard Sedan Fleet</option>
                  <option value="comfort">💎 Premium Comfort Fleet</option>
                </select>
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-2 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer disabled:opacity-50"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : 'Confirm Profile Registration'}
          </button>
        </form>
      )}
    </div>
  );
};

export default AuthPortal;
