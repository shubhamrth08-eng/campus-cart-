import { FileText, ArrowRight, PackageCheck, ShoppingBag } from 'lucide-react';
import { ORDER_STATUS_FLOW } from '../data/catalog';
import { Order, OrderStatus } from '../types/campus';
import { formatINR, formatTimestamp } from '../utils/storage';

interface OrdersViewProps {
  orders: Order[];
  onAdvanceStatus: (orderId: string) => void;
  onViewReceipt: (order: Order) => void;
  onGoToCatalogue: () => void;
}

const LIVE_STEPS: OrderStatus[] = [
  'Order Placed',
  'Packing',
  'Out for Hostel Delivery',
  'Delivered',
];

function getStatusTone(status: OrderStatus): string {
  switch (status) {
    case 'Order Placed':
      return 'text-blue-700';
    case 'Packing':
      return 'text-amber-700';
    case 'Out for Hostel Delivery':
      return 'text-indigo-700';
    case 'Delivered':
      return 'text-emerald-700';
  }
}

export function OrdersView({
  orders,
  onAdvanceStatus,
  onViewReceipt,
  onGoToCatalogue,
}: OrdersViewProps) {
  const totalTimeSaved = orders.reduce((sum, o) => sum + o.estimatedMinutesSaved, 0);
  const totalFeeSaved = orders.reduce((sum, o) => sum + o.rupeesSavedVsExternal, 0);

  return (
    <section className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
            My Orders
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Track live hostel delivery flags and download digital receipts.
          </p>
        </div>

        {orders.length > 0 && (
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600">
            <span>
              Orders placed:{' '}
              <strong className="font-mono text-slate-900 tabular-nums">{orders.length}</strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Time saved:{' '}
              <strong className="font-mono text-slate-900 tabular-nums">
                ~{totalTimeSaved} mins
              </strong>
            </span>
            <span aria-hidden="true" className="text-slate-300">·</span>
            <span>
              Fees saved:{' '}
              <strong className="font-mono text-slate-900 tabular-nums">
                {formatINR(totalFeeSaved)}
              </strong>
            </span>
          </div>
        )}
      </div>

      {orders.length === 0 ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-4">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <h2 className="font-display text-lg font-semibold text-slate-900">
            No orders placed yet
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Place your first campus delivery order to track live packing and hostel delivery status
            here.
          </p>
          <button
            type="button"
            onClick={onGoToCatalogue}
            className="mt-6 min-h-[44px] px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Explore Catalogue
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const currentStepIndex = ORDER_STATUS_FLOW.indexOf(order.status);
            const nextStatus =
              currentStepIndex >= 0 && currentStepIndex < ORDER_STATUS_FLOW.length - 1
                ? ORDER_STATUS_FLOW[currentStepIndex + 1]
                : null;

            return (
              <article
                key={order.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 space-y-5"
              >
                {/* Order Top Row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                      <span className="font-mono font-semibold text-slate-900 tabular-nums">
                        {order.id}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{formatTimestamp(order.createdAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className={`font-semibold ${getStatusTone(order.status)}`}>
                        {order.status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-700 mt-1">
                      {order.deliveryWindowLabel} — {order.hostel}, Room {order.roomNumber}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                      {formatINR(order.totalPayable)}
                    </p>
                    <p className="text-xs text-slate-500 font-mono tabular-nums">
                      Incl. {formatINR(order.convenienceFee)} fee · ~{order.estimatedMinutesSaved}m
                      saved
                    </p>
                  </div>
                </div>

                {/* Live Status Stepper */}
                <div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {LIVE_STEPS.map((step, idx) => {
                      const reached = idx <= currentStepIndex;
                      const isCurrent = idx === currentStepIndex;
                      return (
                        <div key={step} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              reached ? 'bg-blue-700' : 'bg-slate-200'
                            }`}
                          />
                          <p
                            className={`text-xs leading-snug ${
                              isCurrent
                                ? 'font-semibold text-slate-900'
                                : reached
                                  ? 'font-medium text-slate-700'
                                  : 'text-slate-400'
                            }`}
                          >
                            {step}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Ordered Items List */}
                <div className="bg-slate-50 rounded-xl px-4 py-3 space-y-1.5">
                  {order.items.map((item) => (
                    <div
                      key={item.productId}
                      className="flex items-center justify-between gap-4 text-sm"
                    >
                      <span className="text-slate-800">
                        <span className="font-mono text-xs text-slate-500 mr-2 tabular-nums">
                          {item.quantity}×
                        </span>
                        {item.name}
                      </span>
                      <span className="font-mono text-xs font-medium text-slate-700 tabular-nums shrink-0">
                        {formatINR(item.lineTotal)}
                      </span>
                    </div>
                  ))}
                </div>

                {/* Order Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => onViewReceipt(order)}
                    className="min-h-[42px] px-4 py-2 text-sm font-medium text-slate-900 bg-white border border-slate-300 hover:bg-slate-50 rounded-xl transition-colors inline-flex items-center gap-2 cursor-pointer"
                  >
                    <FileText className="w-4 h-4 text-slate-600" />
                    <span>View & Export Receipt</span>
                  </button>

                  {nextStatus ? (
                    <button
                      type="button"
                      onClick={() => onAdvanceStatus(order.id)}
                      className="min-h-[42px] px-4 py-2 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-xl transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Update Status: {nextStatus}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-800">
                      <PackageCheck className="w-4 h-4" />
                      <span>Delivered to Room {order.roomNumber}</span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
