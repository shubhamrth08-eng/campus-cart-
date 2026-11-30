import {
  DEMO_USER_ACCOUNT,
  INITIAL_PILOT_ORDERS,
  PRODUCTS,
} from '../data/catalog';
import {
  CartItem,
  Order,
  OrderLineItem,
  UserAccount,
  UserSession,
} from '../types/campus';

const STORAGE_KEYS = {
  USERS: 'campuscart_users_v1',
  SESSION: 'campuscart_session_v1',
  ORDERS: 'campuscart_orders_v1',
  CART_PREFIX: 'campuscart_cart_v1_',
  WELCOME_PREFIX: 'campuscart_welcome_dismissed_v1_',
} as const;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadUsers(): UserAccount[] {
  const stored = safeParse<UserAccount[] | null>(
    localStorage.getItem(STORAGE_KEYS.USERS),
    null,
  );
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    const initial = [DEMO_USER_ACCOUNT];
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(initial));
    return initial;
  }
  return stored;
}

export function saveUsers(users: UserAccount[]): void {
  localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
}

export function loadSession(): UserSession | null {
  return safeParse<UserSession | null>(
    localStorage.getItem(STORAGE_KEYS.SESSION),
    null,
  );
}

export function saveSession(session: UserSession | null): void {
  if (!session) {
    localStorage.removeItem(STORAGE_KEYS.SESSION);
    return;
  }
  localStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(session));
}

export function loadOrders(): Order[] {
  const stored = safeParse<Order[] | null>(
    localStorage.getItem(STORAGE_KEYS.ORDERS),
    null,
  );
  if (!stored || !Array.isArray(stored) || stored.length === 0) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(INITIAL_PILOT_ORDERS));
    return INITIAL_PILOT_ORDERS;
  }
  return stored;
}

export function saveOrders(orders: Order[]): void {
  localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
}

export function loadCart(userEmail: string): CartItem[] {
  return safeParse<CartItem[]>(
    localStorage.getItem(`${STORAGE_KEYS.CART_PREFIX}${userEmail.toLowerCase()}`),
    [],
  );
}

export function saveCart(userEmail: string, items: CartItem[]): void {
  localStorage.setItem(
    `${STORAGE_KEYS.CART_PREFIX}${userEmail.toLowerCase()}`,
    JSON.stringify(items),
  );
}

export function isWelcomeDismissed(userEmail: string): boolean {
  return (
    localStorage.getItem(
      `${STORAGE_KEYS.WELCOME_PREFIX}${userEmail.toLowerCase()}`,
    ) === 'true'
  );
}

export function setWelcomeDismissed(userEmail: string): void {
  localStorage.setItem(
    `${STORAGE_KEYS.WELCOME_PREFIX}${userEmail.toLowerCase()}`,
    'true',
  );
}

export interface CartSummary {
  lineItems: OrderLineItem[];
  totalQuantity: number;
  subtotal: number;
  convenienceFee: number;
  totalPayable: number;
  estimatedMinutesSaved: number;
  externalFeeBenchmark: number;
  rupeesSavedVsExternal: number;
}

export function calculateCartSummary(cart: CartItem[]): CartSummary {
  const lineItems: OrderLineItem[] = [];

  for (const item of cart) {
    if (item.quantity <= 0) continue;
    const product = PRODUCTS.find((p) => p.id === item.productId);
    if (!product) continue;
    lineItems.push({
      productId: product.id,
      name: product.name,
      category: product.category,
      unitPrice: product.price,
      quantity: item.quantity,
      lineTotal: product.price * item.quantity,
    });
  }

  const totalQuantity = lineItems.reduce((sum, i) => sum + i.quantity, 0);
  const subtotal = lineItems.reduce((sum, i) => sum + i.lineTotal, 0);

  if (lineItems.length === 0) {
    return {
      lineItems: [],
      totalQuantity: 0,
      subtotal: 0,
      convenienceFee: 0,
      totalPayable: 0,
      estimatedMinutesSaved: 0,
      externalFeeBenchmark: 48,
      rupeesSavedVsExternal: 0,
    };
  }

  // Flat student-friendly convenience fee: ₹12 standard, ₹10 on orders ₹150+
  const convenienceFee = subtotal >= 150 ? 10 : 12;
  const externalFeeBenchmark = 48; // Typical off-campus delivery + platform surcharge
  const rupeesSavedVsExternal = Math.max(0, externalFeeBenchmark - convenienceFee);

  // Off-campus walk + gate exit/entry + shop queue benchmark (~22 min base + 4 min per category)
  const distinctCategories = new Set(lineItems.map((i) => i.category)).size;
  const estimatedMinutesSaved = Math.min(38, 22 + distinctCategories * 4);

  return {
    lineItems,
    totalQuantity,
    subtotal,
    convenienceFee,
    totalPayable: subtotal + convenienceFee,
    estimatedMinutesSaved,
    externalFeeBenchmark,
    rupeesSavedVsExternal,
  };
}

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return isoString;
  return new Intl.DateTimeFormat('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
  }).format(date);
}

export function generateOrderId(existingCount: number): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const seq = 1001 + existingCount + Math.floor(Math.random() * 9);
  return `CC-${yy}${mm}-${seq}`;
}

export function downloadOrderReceipt(order: Order): void {
  const divider = '--------------------------------------------------';
  const itemLines = order.items
    .map(
      (item) =>
        `${item.quantity}x ${item.name} (${formatINR(item.unitPrice)})` +
        `  ->  ${formatINR(item.lineTotal)}`,
    )
    .join('\n');

  const receiptText = [
    'CAMPUSCART — DGU VENTURE QUEST',
    'Hyper-Local Hostel Delivery Digital Receipt',
    divider,
    `Order ID        : ${order.id}`,
    `Order Timestamp : ${formatTimestamp(order.createdAt)}`,
    `Order Status    : ${order.status}`,
    `Payment Status  : Paid (Campus UPI / Hostel Gate)`,
    divider,
    `Student Name    : ${order.customerName}`,
    `College Email   : ${order.userEmail}`,
    `Hostel & Room   : ${order.hostel}, Room ${order.roomNumber}`,
    `Delivery Window : ${order.deliveryWindowLabel}`,
    order.deliveryNote ? `Delivery Note   : ${order.deliveryNote}` : null,
    divider,
    'ITEMS ORDERED',
    itemLines,
    divider,
    `Item Subtotal          : ${formatINR(order.subtotal)}`,
    `Campus Convenience Fee : ${formatINR(order.convenienceFee)}`,
    `TOTAL PAYABLE          : ${formatINR(order.totalPayable)}`,
    divider,
    `Estimated Time Saved   : ~${order.estimatedMinutesSaved} mins (vs off-campus walk)`,
    `Estimated Fee Saved    : ${formatINR(order.rupeesSavedVsExternal)} (vs external delivery apps)`,
    divider,
    'Thank you for supporting the DGU Venture Quest CampusCart pilot.',
  ]
    .filter(Boolean)
    .join('\n');

  const blob = new Blob([receiptText], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `CampusCart-Receipt-${order.id}.txt`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
