import React, { useState } from 'react';
import { Minus, Plus, Trash2, X, ShoppingBag, Clock, ArrowRight } from 'lucide-react';
import { DELIVERY_WINDOWS } from '../data/catalog';
import { DeliveryWindowId, UserAccount } from '../types/campus';
import { CartSummary, formatINR } from '../utils/storage';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserAccount;
  summary: CartSummary;
  onUpdateQuantity: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onPlaceOrder: (windowId: DeliveryWindowId, deliveryNote: string) => void;
}

export function CartDrawer({
  isOpen,
  onClose,
  user,
  summary,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
}: CartDrawerProps) {
  const [selectedWindow, setSelectedWindow] = useState<DeliveryWindowId>('between_classes');
  const [deliveryNote, setDeliveryNote] = useState('');

  if (!isOpen) return null;

  const handleCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    if (summary.lineItems.length === 0) return;
    onPlaceOrder(selectedWindow, deliveryNote.trim());
    setDeliveryNote('');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/50 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label="CampusCart Checkout Drawer"
    >
      {/* Backdrop click target */}
      <button
        type="button"
        aria-label="Close cart drawer"
        onClick={onClose}
        className="flex-1 cursor-default"
      />

      {/* Drawer panel */}
      <div className="w-full max-w-md bg-white h-full flex flex-col border-l border-slate-200 shadow-2xl">
        {/* Drawer Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="font-display text-lg font-bold text-slate-900">Your Cart</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Delivering to {user.hostel} · Room {user.roomNumber}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close cart"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        {summary.lineItems.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center px-8 text-center">
            <div className="w-12 h-12 rounded-2xl bg-slate-100 flex items-center justify-center text-slate-500 mb-4">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <h3 className="font-display text-base font-semibold text-slate-900">
              Your cart is empty
            </h3>
            <p className="text-sm text-slate-500 mt-1.5 max-w-xs">
              Add snacks, hot food, stationery, or hostel essentials to calculate your delivery fee
              and time saved.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-6 min-h-[44px] px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-xl hover:bg-slate-800 transition-colors cursor-pointer"
            >
              Browse Catalogue
            </button>
          </div>
        ) : (
          <form onSubmit={handleCheckout} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
              {/* Itemized List */}
              <div className="divide-y divide-slate-100">
                {summary.lineItems.map((item) => (
                  <div key={item.productId} className="py-3.5 first:pt-0 flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-slate-900 leading-snug">
                        {item.name}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 font-mono tabular-nums">
                        {formatINR(item.unitPrice)} each · {item.category}
                      </p>

                      <div className="mt-2.5 flex items-center gap-2">
                        <div className="inline-flex items-center border border-slate-200 rounded-lg bg-slate-50">
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, -1)}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-l-lg transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-semibold text-slate-900 tabular-nums">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQuantity(item.productId, 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="w-8 h-8 flex items-center justify-center text-slate-700 hover:bg-slate-200/70 rounded-r-lg transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.productId)}
                          aria-label={`Remove ${item.name}`}
                          className="p-2 text-slate-400 hover:text-red-600 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                      {formatINR(item.lineTotal)}
                    </p>
                  </div>
                ))}
              </div>

              {/* Delivery Window Selection */}
              <div className="pt-4 border-t border-slate-200">
                <label className="block text-sm font-semibold text-slate-900 mb-3">
                  Select Delivery Window
                </label>
                <div className="space-y-2">
                  {DELIVERY_WINDOWS.map((win) => {
                    const active = selectedWindow === win.id;
                    return (
                      <button
                        key={win.id}
                        type="button"
                        onClick={() => setSelectedWindow(win.id)}
                        className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer ${
                          active
                            ? 'border-blue-700 bg-blue-50/50'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-semibold text-slate-900">
                            {win.label}
                          </span>
                          <span className="font-mono text-xs text-slate-600 tabular-nums">
                            {win.timeRange}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-1">{win.note}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Hostel Note */}
              <div>
                <label
                  htmlFor="delivery-note"
                  className="block text-xs font-medium text-slate-700 mb-1.5"
                >
                  Hostel Drop-off Note (Optional)
                </label>
                <input
                  id="delivery-note"
                  type="text"
                  maxLength={90}
                  placeholder="e.g., Call on arrival or leave at Block A guard desk"
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  className="w-full min-h-[42px] px-3.5 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                />
              </div>

              {/* Smart Value Breakdown */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>Item Subtotal ({summary.totalQuantity} items)</span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {formatINR(summary.subtotal)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm text-slate-600">
                  <span>
                    Campus Convenience Fee{' '}
                    <span className="text-xs text-slate-500">
                      ({summary.subtotal >= 150 ? '₹150+ rate' : 'flat rate'})
                    </span>
                  </span>
                  <span className="font-mono font-medium text-slate-900 tabular-nums">
                    {formatINR(summary.convenienceFee)}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-base font-bold text-slate-900">
                  <span>Total Payable</span>
                  <span className="font-mono tabular-nums">
                    {formatINR(summary.totalPayable)}
                  </span>
                </div>

                <div className="pt-2.5 border-t border-slate-200 flex flex-col gap-1.5 text-xs text-slate-600">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-medium text-emerald-800">
                      <Clock className="w-3.5 h-3.5" />
                      Estimated time saved vs off-campus walk
                    </span>
                    <span className="font-mono font-semibold text-emerald-800 tabular-nums">
                      ~{summary.estimatedMinutesSaved} mins
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Fee saved vs external apps (avg ₹{summary.externalFeeBenchmark})</span>
                    <span className="font-mono font-semibold text-slate-900 tabular-nums">
                      {formatINR(summary.rupeesSavedVsExternal)} saved
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Sticky Bottom Checkout CTA */}
            <div className="p-5 border-t border-slate-200 bg-white shrink-0 space-y-2">
              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Payment: Campus UPI or Cash at Hostel Gate</span>
                <span className="font-mono tabular-nums text-slate-700">
                  Room {user.roomNumber}
                </span>
              </div>
              <button
                type="submit"
                className="w-full min-h-[48px] px-5 py-3 bg-blue-700 hover:bg-blue-800 active:scale-[0.99] text-white text-sm font-semibold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
              >
                <span>Place Order · {formatINR(summary.totalPayable)}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
