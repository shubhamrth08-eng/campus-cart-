import { useMemo, useState } from 'react';
import { ArrowRight, FileText } from 'lucide-react';
import {
  ORDER_STATUS_FLOW,
  PILOT_REPEAT_CUSTOMER_TARGET,
} from '../data/catalog';
import { Order, OrderStatus } from '../types/campus';
import { formatINR, formatTimestamp } from '../utils/storage';

interface PilotMetricsViewProps {
  orders: Order[];
  onAdvanceStatus: (orderId: string) => void;
  onViewReceipt: (order: Order) => void;
}

type StatusFilter = 'All' | OrderStatus;

function getStatusTextColor(status: OrderStatus): string {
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

export function PilotMetricsView({
  orders,
  onAdvanceStatus,
  onViewReceipt,
}: PilotMetricsViewProps) {
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');

  const metrics = useMemo(() => {
    const paidOrders = orders.filter((o) => o.paid);
    const totalPaidOrders = paidOrders.length;
    const totalRevenue = paidOrders.reduce((sum, o) => sum + o.totalPayable, 0);
    const totalMinutesSaved = paidOrders.reduce(
      (sum, o) => sum + o.estimatedMinutesSaved,
      0,
    );

    const ordersByEmail = new Map<string, number>();
    const ordersByHostel = new Map<string, number>();
    const ordersByWindow = new Map<string, number>();

    for (const order of paidOrders) {
      const emailKey = order.userEmail.toLowerCase();
      ordersByEmail.set(emailKey, (ordersByEmail.get(emailKey) ?? 0) + 1);
      ordersByHostel.set(
        order.hostel,
        (ordersByHostel.get(order.hostel) ?? 0) + 1,
      );
      const shortWindow = order.deliveryWindowLabel.split(' (')[0];
      ordersByWindow.set(shortWindow, (ordersByWindow.get(shortWindow) ?? 0) + 1);
    }

    const uniqueCustomers = ordersByEmail.size;
    let repeatCustomerCount = 0;
    for (const count of ordersByEmail.values()) {
      if (count >= 2) repeatCustomerCount += 1;
    }

    const repeatRatePercent =
      uniqueCustomers > 0
        ? Math.round((repeatCustomerCount / uniqueCustomers) * 100)
        : 0;
    const targetProgressPercent = Math.min(
      100,
      Math.round((repeatCustomerCount / PILOT_REPEAT_CUSTOMER_TARGET) * 100),
    );
    const remainingToTarget = Math.max(
      0,
      PILOT_REPEAT_CUSTOMER_TARGET - repeatCustomerCount,
    );
    const averageOrderValue =
      totalPaidOrders > 0 ? Math.round(totalRevenue / totalPaidOrders) : 0;

    const hostelBreakdown = Array.from(ordersByHostel.entries())
      .map(([hostel, count]) => ({
        hostel,
        count,
        share: totalPaidOrders > 0 ? Math.round((count / totalPaidOrders) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    const windowBreakdown = Array.from(ordersByWindow.entries())
      .map(([label, count]) => ({
        label,
        count,
        share: totalPaidOrders > 0 ? Math.round((count / totalPaidOrders) * 100) : 0,
      }))
      .sort((a, b) => b.count - a.count);

    return {
      totalPaidOrders,
      totalRevenue,
      averageOrderValue,
      totalHoursSaved: (totalMinutesSaved / 60).toFixed(1),
      uniqueCustomers,
      repeatCustomerCount,
      repeatRatePercent,
      targetProgressPercent,
      remainingToTarget,
      hostelBreakdown,
      windowBreakdown,
      ordersByEmail,
    };
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'All') return orders;
    return orders.filter((o) => o.status === statusFilter);
  }, [orders, statusFilter]);

  const filterOptions: StatusFilter[] = ['All', ...ORDER_STATUS_FLOW];

  return (
    <section className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <p className="text-xs font-medium text-slate-500">
            Admin & Founder View · DGU Venture Quest 30-Day Pilot
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mt-1">
            Venture Pilot Metrics
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Live demand validation tracking paid hostel orders, repeat student retention, and order
            timestamps.
          </p>
        </div>

        <div className="text-xs text-slate-500">
          Updates immediately on every new student order placed in this session.
        </div>
      </div>

      {/* 4-Column KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Total Paid Orders</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
            {metrics.totalPaidOrders}
          </p>
          <p className="text-xs text-slate-600 mt-2 font-mono tabular-nums">
            {formatINR(metrics.totalRevenue)} pilot GMV
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">
            Repeat Customers (30-Day Target)
          </p>
          <div className="flex items-baseline gap-1.5 mt-2">
            <p className="font-mono text-3xl font-bold text-blue-700 tabular-nums">
              {metrics.repeatCustomerCount}
            </p>
            <span className="font-mono text-base font-medium text-slate-400 tabular-nums">
              / {PILOT_REPEAT_CUSTOMER_TARGET}
            </span>
          </div>
          <p className="text-xs text-slate-600 mt-2">
            {metrics.repeatRatePercent}% of {metrics.uniqueCustomers} active students ordered 2+
            times
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Average Order Value</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
            {formatINR(metrics.averageOrderValue)}
          </p>
          <p className="text-xs text-slate-600 mt-2">
            Includes ₹10–₹12 flat campus fee
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-5">
          <p className="text-xs font-medium text-slate-500">Student Time Saved</p>
          <p className="font-mono text-3xl font-bold text-slate-900 tabular-nums mt-2">
            {metrics.totalHoursSaved} hrs
          </p>
          <p className="text-xs text-slate-600 mt-2">
            Cumulative vs off-campus walks
          </p>
        </div>
      </div>

      {/* 30-Day Repeat Target Tracker + Hostel/Window Demand Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-2xl p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-slate-900">
                30-Day Repeat Customer Validation Goal
              </h2>
              <p className="text-xs text-slate-600 mt-0.5">
                Target: {PILOT_REPEAT_CUSTOMER_TARGET} hostel students placing at least 2 paid
                orders within 30 days.
              </p>
            </div>
            <span className="font-mono text-sm font-semibold text-blue-700 tabular-nums">
              {metrics.targetProgressPercent}% reached
            </span>
          </div>

          <div
            className="w-full h-3 bg-slate-100 rounded-full overflow-hidden"
            role="progressbar"
            aria-valuenow={metrics.repeatCustomerCount}
            aria-valuemin={0}
            aria-valuemax={PILOT_REPEAT_CUSTOMER_TARGET}
            aria-label="Repeat customer 30-day pilot progress"
          >
            <div
              className="h-full bg-blue-700 rounded-full transition-all duration-300"
              style={{ width: `${metrics.targetProgressPercent}%` }}
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600 pt-1">
            <span>
              <strong className="font-mono text-slate-900 tabular-nums">
                {metrics.repeatCustomerCount}
              </strong>{' '}
              repeat customers confirmed
            </span>
            <span>
              {metrics.remainingToTarget === 0
                ? '30-day validation goal achieved'
                : `${metrics.remainingToTarget} more repeat customers to reach target`}
            </span>
          </div>

          {/* Delivery Window Demand Split */}
          <div className="pt-4 border-t border-slate-100">
            <h3 className="text-xs font-semibold text-slate-700 mb-3">
              Demand by Delivery Window
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {metrics.windowBreakdown.map((item) => (
                <div
                  key={item.label}
                  className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5"
                >
                  <p className="text-xs font-medium text-slate-700">{item.label}</p>
                  <p className="font-mono text-lg font-bold text-slate-900 tabular-nums mt-1">
                    {item.count} orders
                  </p>
                  <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                    {item.share}% of total
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 bg-white border border-slate-200 rounded-2xl p-6 space-y-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Orders by Hostel Block
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Pinpoints highest-density hostel clusters for runner dispatch.
            </p>
          </div>

          <div className="space-y-3.5 pt-1">
            {metrics.hostelBreakdown.map((entry) => (
              <div key={entry.hostel} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 truncate pr-2">
                    {entry.hostel}
                  </span>
                  <span className="font-mono text-slate-600 tabular-nums shrink-0">
                    {entry.count} ({entry.share}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-slate-800 rounded-full"
                    style={{ width: `${Math.max(6, entry.share)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Pilot Order Timestamps & Live Status Log */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden">
        <div className="p-5 sm:p-6 border-b border-slate-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-base font-bold text-slate-900">
              Order Timestamps & Fulfillment Log
            </h2>
            <p className="text-xs text-slate-600 mt-0.5">
              Audit individual pilot orders, repeat-customer flags, and advance fulfillment stages.
            </p>
          </div>

          <div
            className="flex items-center gap-1 p-1 bg-slate-100 rounded-xl overflow-x-auto"
            role="tablist"
            aria-label="Filter pilot orders by status"
          >
            {filterOptions.map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  statusFilter === status
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {status}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/70 text-xs font-medium text-slate-500">
                <th className="py-3 px-5 whitespace-nowrap">Order ID & Timestamp</th>
                <th className="py-3 px-4 whitespace-nowrap">Student & Hostel</th>
                <th className="py-3 px-4 whitespace-nowrap">Window</th>
                <th className="py-3 px-4 text-right whitespace-nowrap">Paid Total</th>
                <th className="py-3 px-4 whitespace-nowrap">Live Status</th>
                <th className="py-3 px-5 text-right whitespace-nowrap">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-10 px-6 text-center text-sm text-slate-500">
                    No orders currently match the &ldquo;{statusFilter}&rdquo; status filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const customerOrderCount =
                    metrics.ordersByEmail.get(order.userEmail.toLowerCase()) ?? 1;
                  const idx = ORDER_STATUS_FLOW.indexOf(order.status);
                  const canAdvance = idx >= 0 && idx < ORDER_STATUS_FLOW.length - 1;

                  return (
                    <tr key={order.id} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3.5 px-5 align-top whitespace-nowrap">
                        <p className="font-mono text-xs font-semibold text-slate-900 tabular-nums">
                          {order.id}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums mt-0.5">
                          {formatTimestamp(order.createdAt)}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top">
                        <p className="font-medium text-slate-900 leading-snug">
                          {order.customerName}
                        </p>
                        <p className="text-xs text-slate-500 mt-0.5">
                          {order.hostel} · Room {order.roomNumber}
                          {customerOrderCount >= 2 && (
                            <>
                              {' '}
                              <span aria-hidden="true">·</span>{' '}
                              <span className="font-medium text-blue-700">
                                Repeat ({customerOrderCount}×)
                              </span>
                            </>
                          )}
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap text-xs text-slate-700">
                        {order.deliveryWindowLabel.split(' (')[0]}
                      </td>

                      <td className="py-3.5 px-4 align-top text-right whitespace-nowrap">
                        <p className="font-mono text-sm font-semibold text-slate-900 tabular-nums">
                          {formatINR(order.totalPayable)}
                        </p>
                        <p className="font-mono text-[11px] text-slate-500 tabular-nums">
                          {order.items.reduce((s, i) => s + i.quantity, 0)} items
                        </p>
                      </td>

                      <td className="py-3.5 px-4 align-top whitespace-nowrap">
                        <span className={`text-xs font-semibold ${getStatusTextColor(order.status)}`}>
                          {order.status}
                        </span>
                      </td>

                      <td className="py-3.5 px-5 align-top text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-2">
                          {canAdvance && (
                            <button
                              type="button"
                              onClick={() => onAdvanceStatus(order.id)}
                              className="min-h-[34px] px-2.5 py-1 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                            >
                              <span>Next stage</span>
                              <ArrowRight className="w-3 h-3" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onViewReceipt(order)}
                            aria-label={`View receipt for ${order.id}`}
                            className="min-h-[34px] px-2.5 py-1 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                          >
                            <FileText className="w-3.5 h-3.5" />
                            <span>Receipt</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
