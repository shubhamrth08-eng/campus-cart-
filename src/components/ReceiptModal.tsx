import { Download, Printer, X, CheckCircle2 } from 'lucide-react';
import { Order } from '../types/campus';
import { downloadOrderReceipt, formatINR, formatTimestamp } from '../utils/storage';

interface ReceiptModalProps {
  order: Order | null;
  onClose: () => void;
}

export function ReceiptModal({ order, onClose }: ReceiptModalProps) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    downloadOrderReceipt(order);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/55 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={`Digital receipt for order ${order.id}`}
    >
      <div className="w-full max-w-lg bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Action Header */}
        <div className="no-print px-6 py-4 border-b border-slate-200 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Digital Order Receipt</span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close receipt modal"
            className="min-w-[40px] min-h-[40px] flex items-center justify-center rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Printable Receipt Body */}
        <div id="printable-receipt" className="overflow-y-auto p-6 sm:p-8 space-y-6 bg-white">
          <div className="flex items-start justify-between gap-4 pb-5 border-b border-slate-200">
            <div>
              <h2 className="font-display text-xl font-bold text-slate-900 tracking-tight">
                CampusCart
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                DGU Venture Quest · Hyper-Local Hostel Delivery
              </p>
            </div>
            <div className="text-right">
              <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                {order.id}
              </p>
              <p className="text-xs text-slate-500 mt-0.5">
                {formatTimestamp(order.createdAt)}
              </p>
            </div>
          </div>

          {/* Student & Delivery Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm pb-5 border-b border-slate-200">
            <div>
              <p className="text-xs text-slate-500">Student</p>
              <p className="font-semibold text-slate-900 mt-0.5">{order.customerName}</p>
              <p className="text-xs text-slate-600">{order.userEmail}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Hostel Destination</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {order.hostel} · Room {order.roomNumber}
              </p>
              <p className="text-xs text-slate-600">{order.deliveryWindowLabel}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Current Order Status</p>
              <p className="font-semibold text-slate-900 mt-0.5">{order.status}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Payment</p>
              <p className="font-semibold text-emerald-800 mt-0.5">
                Confirmed (Campus UPI / Gate)
              </p>
            </div>
          </div>

          {order.deliveryNote && (
            <div className="text-xs text-slate-600 bg-slate-50 border border-slate-200 rounded-xl px-4 py-3">
              <span className="font-semibold text-slate-800">Drop-off Note:</span>{' '}
              {order.deliveryNote}
            </div>
          )}

          {/* Itemized Receipt Table */}
          <div>
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs text-slate-500 text-left">
                  <th className="pb-2 font-medium">Item</th>
                  <th className="pb-2 font-medium text-center">Qty</th>
                  <th className="pb-2 font-medium text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {order.items.map((item) => (
                  <tr key={item.productId}>
                    <td className="py-2.5 pr-3">
                      <p className="font-medium text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500 font-mono tabular-nums">
                        {formatINR(item.unitPrice)} each
                      </p>
                    </td>
                    <td className="py-2.5 text-center font-mono text-slate-700 tabular-nums">
                      {item.quantity}
                    </td>
                    <td className="py-2.5 text-right font-mono font-medium text-slate-900 tabular-nums">
                      {formatINR(item.lineTotal)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Totals & Student Value Summary */}
          <div className="pt-4 border-t border-slate-200 space-y-2 text-sm">
            <div className="flex items-center justify-between text-slate-600">
              <span>Item Subtotal</span>
              <span className="font-mono tabular-nums">{formatINR(order.subtotal)}</span>
            </div>
            <div className="flex items-center justify-between text-slate-600">
              <span>Campus Convenience Fee</span>
              <span className="font-mono tabular-nums">{formatINR(order.convenienceFee)}</span>
            </div>
            <div className="pt-2.5 border-t border-slate-200 flex items-center justify-between text-base font-bold text-slate-900">
              <span>Total Paid</span>
              <span className="font-mono tabular-nums">{formatINR(order.totalPayable)}</span>
            </div>
          </div>

          <div className="pt-4 border-t border-dashed border-slate-300 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
            <span>
              Estimated time saved:{' '}
              <strong className="text-slate-900 font-mono tabular-nums">
                ~{order.estimatedMinutesSaved} mins
              </strong>
            </span>
            <span>
              Fee saved vs external apps:{' '}
              <strong className="text-slate-900 font-mono tabular-nums">
                {formatINR(order.rupeesSavedVsExternal)}
              </strong>
            </span>
          </div>
        </div>

        {/* Footer Export Buttons */}
        <div className="no-print px-6 py-4 border-t border-slate-200 bg-slate-50 flex flex-col sm:flex-row items-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-900 text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download Receipt</span>
          </button>
          <button
            type="button"
            onClick={handlePrint}
            className="w-full sm:flex-1 min-h-[44px] px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-sm font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Print Receipt</span>
          </button>
        </div>
      </div>
    </div>
  );
}
