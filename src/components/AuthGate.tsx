import React, { useState } from 'react';
import { Eye, EyeOff, ArrowRight, Check } from 'lucide-react';
import {
  DEMO_USER_ACCOUNT,
  DGU_HOSTELS,
  HERO_IMAGE_PATH,
} from '../data/catalog';
import { UserAccount } from '../types/campus';
import { ProductImage } from './ProductImage';

interface AuthGateProps {
  existingUsers: UserAccount[];
  onSignUp: (newUser: Omit<UserAccount, 'id' | 'createdAt'>) => string | null;
  onLogin: (email: string, password: string) => string | null;
}

export function AuthGate({ existingUsers, onSignUp, onLogin }: AuthGateProps) {
  const [mode, setMode] = useState<'signup' | 'login'>('signup');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sign-Up state
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [hostel, setHostel] = useState(DGU_HOSTELS[0]);
  const [roomNumber, setRoomNumber] = useState('');
  const [password, setPassword] = useState('');

  // Login state
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');

  const switchMode = (nextMode: 'signup' | 'login') => {
    setMode(nextMode);
    setError(null);
  };

  const handleSignUpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedRoom = roomNumber.trim().toUpperCase();

    if (trimmedName.length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setError('Please enter a valid college email ID (e.g. name@dgu.ac.in).');
      return;
    }
    if (!trimmedEmail.endsWith('.ac.in') && !trimmedEmail.endsWith('.edu') && !trimmedEmail.endsWith('.edu.in')) {
      setError('Please use your college email ID ending in @dgu.ac.in (or .edu / .ac.in).');
      return;
    }
    if (!hostel.trim()) {
      setError('Please select your hostel name and block.');
      return;
    }
    if (trimmedRoom.length < 1) {
      setError('Please enter your hostel room number (e.g. A-314).');
      return;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long.');
      return;
    }

    const err = onSignUp({
      fullName: trimmedName,
      email: trimmedEmail,
      hostel: hostel.trim(),
      roomNumber: trimmedRoom,
      password,
    });
    if (err) {
      setError(err);
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedEmail = loginEmail.trim().toLowerCase();
    if (!trimmedEmail || !loginPassword) {
      setError('Please enter both your college email ID and password.');
      return;
    }

    const err = onLogin(trimmedEmail, loginPassword);
    if (err) {
      setError(err);
    }
  };

  const fillDemoCredentials = () => {
    setMode('login');
    setLoginEmail(DEMO_USER_ACCOUNT.email);
    setLoginPassword(DEMO_USER_ACCOUNT.password);
    setError(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Minimal clean top bar */}
      <header className="w-full border-b border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          <span className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0">
            CampusCart
          </span>
          <div className="hidden sm:flex items-center gap-6 text-sm text-slate-600">
            <span className="whitespace-nowrap shrink-0">DGU Venture Quest</span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span className="whitespace-nowrap shrink-0">Hostel Pilot Access</span>
          </div>
          <button
            type="button"
            onClick={() => switchMode(mode === 'signup' ? 'login' : 'signup')}
            className="min-h-[40px] px-4 py-2 text-sm font-medium text-slate-900 border border-slate-300 rounded-lg hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            {mode === 'signup' ? 'Log In' : 'Create Account'}
          </button>
        </div>
      </header>

      {/* Main split authentication & value-prop workspace */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 lg:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          {/* Left column: Value Proposition & Editorial Hero */}
          <section className="lg:col-span-7 flex flex-col justify-between gap-8">
            <div className="space-y-5">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-slate-500">
                <span>DGU Campus Delivery Pilot</span>
                <span aria-hidden="true">·</span>
                <span>Hostel Blocks A–E</span>
                <span aria-hidden="true">·</span>
                <span>Student-run Venture</span>
              </div>

              <h1
                className="font-display text-3xl sm:text-4xl lg:text-[44px] font-bold tracking-tight text-slate-900 leading-[1.12] max-w-2xl"
                style={{ textWrap: 'balance' }}
              >
                Hostel essentials and hot snacks, delivered between lectures.
              </h1>

              <p className="text-base text-slate-600 leading-relaxed max-w-xl">
                Built for DGU hostel residents who need snacks, hot food, stationery, and daily
                essentials during packed lecture blocks and late-night study hours—without paying
                high external delivery surcharges or losing 30 minutes walking off campus.
              </p>

              {/* Quantitative value proofs directly adjacent to claim */}
              <div className="grid grid-cols-3 gap-4 pt-2 border-t border-slate-200 max-w-xl">
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                    ₹12
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Flat campus delivery fee (₹10 on ₹150+)
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                    ~28 min
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Saved vs walking past main gate
                  </p>
                </div>
                <div>
                  <p className="font-mono text-xl sm:text-2xl font-semibold text-slate-900 tabular-nums">
                    3 slots
                  </p>
                  <p className="text-xs text-slate-600 mt-1">
                    Between classes to 11:30 PM study
                  </p>
                </div>
              </div>
            </div>

            {/* Hero editorial photograph */}
            <div className="relative rounded-2xl overflow-hidden border border-slate-200 bg-slate-200 aspect-[16/10] lg:aspect-[16/9]">
              <ProductImage
                src={HERO_IMAGE_PATH}
                alt="College hostel study desk at dusk with a brown paper campus delivery bag, coffee, snacks, and notebooks"
                title="CampusCart Hostel Delivery"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/40 to-transparent p-5 sm:p-6">
                <p className="text-sm font-medium text-white">
                  Snacks · Hot Food · Stationery · Daily Essentials
                </p>
                <p className="text-xs text-slate-200 mt-1">
                  Verified DGU student login required to browse today&apos;s campus catalogue and
                  schedule hostel drop-offs.
                </p>
              </div>
            </div>
          </section>

          {/* Right column: Strict Authentication Gate Form */}
          <section className="lg:col-span-5 flex flex-col">
            <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex-1 flex flex-col justify-between">
              <div>
                <div className="mb-6">
                  <h2 className="font-display text-xl font-bold text-slate-900">
                    {mode === 'signup' ? 'Student Sign-Up' : 'Student Log In'}
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    {mode === 'signup'
                      ? 'Register your DGU hostel room to unlock the campus catalogue.'
                      : 'Sign in with your college email to access the catalogue and orders.'}
                  </p>
                </div>

                {/* Segmented control switcher */}
                <div
                  className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-xl mb-6"
                  role="tablist"
                  aria-label="Authentication mode"
                >
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'signup'}
                    onClick={() => switchMode('signup')}
                    className={`min-h-[42px] py-2 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'signup'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Sign Up
                  </button>
                  <button
                    type="button"
                    role="tab"
                    aria-selected={mode === 'login'}
                    onClick={() => switchMode('login')}
                    className={`min-h-[42px] py-2 px-3 text-sm font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                      mode === 'login'
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    Log In
                  </button>
                </div>

                {error && (
                  <div
                    role="alert"
                    className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-sm text-red-800"
                  >
                    {error}
                  </div>
                )}

                {mode === 'signup' ? (
                  <form onSubmit={handleSignUpSubmit} className="space-y-4" noValidate>
                    <div>
                      <label
                        htmlFor="signup-name"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Full Name
                      </label>
                      <input
                        id="signup-name"
                        type="text"
                        required
                        autoComplete="name"
                        placeholder="e.g., Riya Deshmukh"
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="signup-email"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        College Email ID
                      </label>
                      <input
                        id="signup-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="riya.deshmukh@dgu.ac.in"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                      <div className="sm:col-span-3">
                        <label
                          htmlFor="signup-hostel"
                          className="block text-sm font-medium text-slate-800 mb-1.5"
                        >
                          Hostel Name / Block
                        </label>
                        <select
                          id="signup-hostel"
                          value={hostel}
                          onChange={(e) => setHostel(e.target.value)}
                          className="w-full min-h-[44px] px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                        >
                          {DGU_HOSTELS.map((h) => (
                            <option key={h} value={h}>
                              {h}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="signup-room"
                          className="block text-sm font-medium text-slate-800 mb-1.5"
                        >
                          Room Number
                        </label>
                        <input
                          id="signup-room"
                          type="text"
                          required
                          placeholder="e.g., B-204"
                          value={roomNumber}
                          onChange={(e) => setRoomNumber(e.target.value)}
                          className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                        />
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="signup-password"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="signup-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="new-password"
                          placeholder="Minimum 6 characters"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-[48px] mt-2 px-5 py-3 bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    >
                      <span>Create Account & Enter CampusCart</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleLoginSubmit} className="space-y-4" noValidate>
                    <div>
                      <label
                        htmlFor="login-email"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        College Email ID
                      </label>
                      <input
                        id="login-email"
                        type="email"
                        required
                        autoComplete="email"
                        placeholder="aarav.sharma@dgu.ac.in"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                      />
                    </div>

                    <div>
                      <label
                        htmlFor="login-password"
                        className="block text-sm font-medium text-slate-800 mb-1.5"
                      >
                        Password
                      </label>
                      <div className="relative">
                        <input
                          id="login-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          autoComplete="current-password"
                          placeholder="Enter your password"
                          value={loginPassword}
                          onChange={(e) => setLoginPassword(e.target.value)}
                          className="w-full min-h-[44px] pl-3.5 pr-11 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700 transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-1 top-1/2 -translate-y-1/2 min-w-[40px] min-h-[40px] flex items-center justify-center text-slate-500 hover:text-slate-800 cursor-pointer"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full min-h-[48px] mt-2 px-5 py-3 bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
                    >
                      <span>Log In to CampusCart</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <div className="pt-4 border-t border-slate-200">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-xs text-slate-600">
                          <p className="font-medium text-slate-800">Demo Pilot Account</p>
                          <p className="font-mono text-[11px] text-slate-500 mt-0.5">
                            {DEMO_USER_ACCOUNT.email} / {DEMO_USER_ACCOUNT.password}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={fillDemoCredentials}
                          className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-blue-700 border border-blue-200 bg-blue-50/70 hover:bg-blue-100 rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Fill Demo
                        </button>
                      </div>
                    </div>
                  </form>
                )}
              </div>

              {/* Quiet session assurance footer inside form column */}
              <div className="mt-6 pt-5 border-t border-slate-100 space-y-2">
                <div className="flex items-start gap-2 text-xs text-slate-500">
                  <Check className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  <span>
                    Session and hostel details stay saved locally across browser refreshes.
                  </span>
                </div>
                {mode === 'signup' && (
                  <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
                    <span>
                      {existingUsers.length} registered student{existingUsers.length === 1 ? '' : 's'} on this device
                    </span>
                    <button
                      type="button"
                      onClick={fillDemoCredentials}
                      className="text-blue-700 font-medium hover:underline cursor-pointer"
                    >
                      Try demo login
                    </button>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
