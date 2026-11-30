import React, { useState } from 'react';
import { LogOut, Check } from 'lucide-react';
import { DGU_HOSTELS } from '../data/catalog';
import { UserAccount } from '../types/campus';
import { formatTimestamp } from '../utils/storage';

interface AccountViewProps {
  user: UserAccount;
  loggedInAt: string;
  userOrderCount: number;
  onUpdateHostelDetails: (hostel: string, roomNumber: string) => void;
  onLogout: () => void;
}

export function AccountView({
  user,
  loggedInAt,
  userOrderCount,
  onUpdateHostelDetails,
  onLogout,
}: AccountViewProps) {
  const [hostel, setHostel] = useState(user.hostel);
  const [roomNumber, setRoomNumber] = useState(user.roomNumber);
  const [savedFeedback, setSavedFeedback] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedRoom = roomNumber.trim().toUpperCase();
    if (!cleanedRoom) return;
    onUpdateHostelDetails(hostel, cleanedRoom);
    setSavedFeedback(true);
    window.setTimeout(() => setSavedFeedback(false), 2400);
  };

  return (
    <section className="max-w-3xl space-y-6">
      <div className="pb-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            Student Account
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Manage your DGU hostel room details and local browser session.
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="min-h-[44px] px-4 py-2 text-sm font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-xl transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Log Out</span>
        </button>
      </div>

      {/* Verified Student Details */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
          <div>
            <p className="text-xs text-slate-500">Full Name</p>
            <p className="font-semibold text-slate-900 mt-1">{user.fullName}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">College Email ID</p>
            <p className="font-mono text-slate-900 mt-1">{user.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Current Session Active Since</p>
            <p className="font-mono text-xs text-slate-700 mt-1 tabular-nums">
              {formatTimestamp(loggedInAt)}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Pilot Customer Status</p>
            <p className="font-medium text-slate-900 mt-1">
              {userOrderCount} paid order{userOrderCount === 1 ? '' : 's'}
              {userOrderCount >= 2 ? ' · Repeat customer counted' : ' · Place 2 orders to count as repeat'}
            </p>
          </div>
        </div>
      </div>

      {/* Update Delivery Room Form */}
      <form
        onSubmit={handleSave}
        className="bg-white border border-slate-200 rounded-2xl p-6 space-y-5"
      >
        <div>
          <h2 className="font-display text-base font-bold text-slate-900">
            Hostel Delivery Destination
          </h2>
          <p className="text-xs text-slate-600 mt-0.5">
            Automatically pre-filled on every CampusCart order and digital receipt.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-5 gap-4">
          <div className="sm:col-span-3">
            <label
              htmlFor="account-hostel"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Hostel Name / Block
            </label>
            <select
              id="account-hostel"
              value={hostel}
              onChange={(e) => setHostel(e.target.value)}
              className="w-full min-h-[44px] px-3 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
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
              htmlFor="account-room"
              className="block text-sm font-medium text-slate-800 mb-1.5"
            >
              Room Number
            </label>
            <input
              id="account-room"
              type="text"
              required
              value={roomNumber}
              onChange={(e) => setRoomNumber(e.target.value)}
              className="w-full min-h-[44px] px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 pt-1">
          <button
            type="submit"
            className="min-h-[44px] px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Save Hostel Details
          </button>

          {savedFeedback && (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700">
              <Check className="w-4 h-4" />
              <span>Saved to browser storage</span>
            </span>
          )}
        </div>
      </form>
    </section>
  );
}
