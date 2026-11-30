import { useEffect, useMemo, useState } from 'react';
import {
  ShoppingBag,
  Plus,
  Minus,
  Search,
  X,
  ClipboardList,
  BarChart3,
  User,
  Store,
  Check,
} from 'lucide-react';
import {
  DELIVERY_WINDOWS,
  ORDER_STATUS_FLOW,
  PRODUCT_CATEGORIES,
  PRODUCTS,
} from './data/catalog';
import {
  AppTab,
  CartItem,
  DeliveryWindowId,
  Order,
  ProductCategory,
  UserAccount,
  UserSession,
} from './types/campus';
import {
  calculateCartSummary,
  formatINR,
  generateOrderId,
  isWelcomeDismissed,
  loadCart,
  loadOrders,
  loadSession,
  loadUsers,
  saveCart,
  saveOrders,
  saveSession,
  saveUsers,
  setWelcomeDismissed,
} from './utils/storage';
import { AuthGate } from './components/AuthGate';
import { ProductImage } from './components/ProductImage';
import { CartDrawer } from './components/CartDrawer';
import { ReceiptModal } from './components/ReceiptModal';
import { OrdersView } from './components/OrdersView';
import { PilotMetricsView } from './components/PilotMetricsView';
import { AccountView } from './components/AccountView';

type CategoryFilter = 'All' | ProductCategory;

export default function App() {
  const [users, setUsers] = useState<UserAccount[]>(() => loadUsers());
  const [session, setSession] = useState<UserSession | null>(() => loadSession());
  const [orders, setOrders] = useState<Order[]>(() => loadOrders());

  const activeUser = useMemo(() => {
    if (!session) return null;
    return (
      users.find(
        (u) => u.id === session.userId || u.email.toLowerCase() === session.email.toLowerCase(),
      ) ?? null
    );
  }, [session, users]);

  const [activeTab, setActiveTab] = useState<AppTab>('catalogue');
  const [categoryFilter, setCategoryFilter] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [showWelcomeBanner, setShowWelcomeBanner] = useState(false);
  const [activeReceipt, setActiveReceipt] = useState<Order | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync user-specific cart & first-login welcome banner whenever activeUser changes
  useEffect(() => {
    if (!activeUser) {
      setCart([]);
      setIsCartOpen(false);
      setActiveReceipt(null);
      return;
    }
    setCart(loadCart(activeUser.email));
    setShowWelcomeBanner(!isWelcomeDismissed(activeUser.email));
  }, [activeUser]);

  // Persist cart changes
  useEffect(() => {
    if (!activeUser) return;
    saveCart(activeUser.email, cart);
  }, [activeUser, cart]);

  const showToast = (message: string) => {
    setToastMessage(message);
  };

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 2600);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const cartSummary = useMemo(() => calculateCartSummary(cart), [cart]);

  const userOrders = useMemo(() => {
    if (!activeUser) return [];
    return orders.filter(
      (o) => o.userEmail.toLowerCase() === activeUser.email.toLowerCase(),
    );
  }, [orders, activeUser]);

  const filteredProducts = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    return PRODUCTS.filter((product) => {
      const matchesCategory =
        categoryFilter === 'All' || product.category === categoryFilter;
      if (!matchesCategory) return false;
      if (!query) return true;
      return (
        product.name.toLowerCase().includes(query) ||
        product.category.toLowerCase().includes(query) ||
        product.description.toLowerCase().includes(query)
      );
    });
  }, [categoryFilter, searchQuery]);

  // Auth handlers
  const handleSignUp = (newUserData: Omit<UserAccount, 'id' | 'createdAt'>): string | null => {
    const exists = users.some(
      (u) => u.email.toLowerCase() === newUserData.email.toLowerCase(),
    );
    if (exists) {
      return 'An account with this college email ID already exists. Please log in instead.';
    }

    const createdUser: UserAccount = {
      ...newUserData,
      id: `usr-${Date.now()}`,
      createdAt: new Date().toISOString(),
    };

    const nextUsers = [...users, createdUser];
    setUsers(nextUsers);
    saveUsers(nextUsers);

    const nextSession: UserSession = {
      userId: createdUser.id,
      email: createdUser.email,
      loggedInAt: new Date().toISOString(),
    };
    setSession(nextSession);
    saveSession(nextSession);
    setActiveTab('catalogue');
    return null;
  };

  const handleLogin = (email: string, password: string): string | null => {
    const matched = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase(),
    );
    if (!matched) {
      return 'No student account found for that college email ID. Please sign up first.';
    }
    if (matched.password !== password) {
      return 'Incorrect password. Please try again.';
    }

    const nextSession: UserSession = {
      userId: matched.id,
      email: matched.email,
      loggedInAt: new Date().toISOString(),
    };
    setSession(nextSession);
    saveSession(nextSession);
    setActiveTab('catalogue');
    return null;
  };

  const handleLogout = () => {
    saveSession(null);
    setSession(null);
    setActiveTab('catalogue');
    setIsCartOpen(false);
    setActiveReceipt(null);
  };

  const handleUpdateHostelDetails = (hostel: string, roomNumber: string) => {
    if (!activeUser) return;
    const nextUsers = users.map((u) =>
      u.id === activeUser.id ? { ...u, hostel, roomNumber } : u,
    );
    setUsers(nextUsers);
    saveUsers(nextUsers);
    showToast(`Updated delivery room to ${hostel}, Room ${roomNumber}`);
  };

  // Cart handlers
  const handleAddToCart = (productId: string) => {
    const product = PRODUCTS.find((p) => p.id === productId);
    if (!product || product.availability === 'out_of_stock') return;

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId ? { ...i, quantity: i.quantity + 1 } : i,
        );
      }
      return [...prev, { productId, quantity: 1 }];
    });
    showToast(`Added ${product.name} to cart`);
  };

  const handleUpdateCartQuantity = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.productId === productId
            ? { ...item, quantity: item.quantity + delta }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.productId !== productId));
  };

  // Order placement & status progression
  const handlePlaceOrder = (windowId: DeliveryWindowId, deliveryNote: string) => {
    if (!activeUser || cartSummary.lineItems.length === 0) return;

    const selectedWindow =
      DELIVERY_WINDOWS.find((w) => w.id === windowId) ?? DELIVERY_WINDOWS[0];
    const nowIso = new Date().toISOString();

    const newOrder: Order = {
      id: generateOrderId(orders.length),
      userEmail: activeUser.email,
      customerName: activeUser.fullName,
      hostel: activeUser.hostel,
      roomNumber: activeUser.roomNumber,
      items: cartSummary.lineItems,
      subtotal: cartSummary.subtotal,
      convenienceFee: cartSummary.convenienceFee,
      totalPayable: cartSummary.totalPayable,
      estimatedMinutesSaved: cartSummary.estimatedMinutesSaved,
      rupeesSavedVsExternal: cartSummary.rupeesSavedVsExternal,
      deliveryWindowId: selectedWindow.id,
      deliveryWindowLabel: `${selectedWindow.label} (${selectedWindow.timeRange})`,
      deliveryNote: deliveryNote || undefined,
      status: 'Order Placed',
      paid: true,
      createdAt: nowIso,
      updatedAt: nowIso,
    };

    const nextOrders = [newOrder, ...orders];
    setOrders(nextOrders);
    saveOrders(nextOrders);

    setCart([]);
    setIsCartOpen(false);
    setActiveTab('orders');
    setActiveReceipt(newOrder);
    showToast(`Order ${newOrder.id} placed for ${selectedWindow.label}`);
  };

  const handleAdvanceOrderStatus = (orderId: string) => {
    const nextOrders = orders.map((order) => {
      if (order.id !== orderId) return order;
      const idx = ORDER_STATUS_FLOW.indexOf(order.status);
      if (idx < 0 || idx >= ORDER_STATUS_FLOW.length - 1) return order;
      const nextStatus = ORDER_STATUS_FLOW[idx + 1];
      return {
        ...order,
        status: nextStatus,
        updatedAt: new Date().toISOString(),
      };
    });
    setOrders(nextOrders);
    saveOrders(nextOrders);

    const updated = nextOrders.find((o) => o.id === orderId);
    if (updated) {
      showToast(`${updated.id} moved to ${updated.status}`);
    }
  };

  const handleDismissWelcome = () => {
    if (activeUser) {
      setWelcomeDismissed(activeUser.email);
    }
    setShowWelcomeBanner(false);
  };

  // STRICT ACCESS GATE: Unauthenticated users can only see the onboarding & AuthGate screen.
  if (!activeUser || !session) {
    return (
      <AuthGate
        existingUsers={users}
        onSignUp={handleSignUp}
        onLogin={handleLogin}
      />
    );
  }

  const getCartQuantity = (productId: string): number => {
    return cart.find((item) => item.productId === productId)?.quantity ?? 0;
  };

  const navItems: Array<{ id: AppTab; label: string; mobileLabel: string }> = [
    { id: 'catalogue', label: 'Catalogue', mobileLabel: 'Catalogue' },
    { id: 'orders', label: 'My Orders', mobileLabel: 'Orders' },
    { id: 'pilot', label: 'Venture Pilot Metrics', mobileLabel: 'Pilot' },
    { id: 'account', label: 'Account', mobileLabel: 'Account' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col pb-20 md:pb-0">
      {/* Top Bar Contract: Exactly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200">
        <div className="max-w-7xl mx-auto h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('catalogue')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            CampusCart
          </button>

          {/* Zone 2: Clean single-line text navigation links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium"
          >
            {navItems.map((item) => {
              const active = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveTab(item.id)}
                  className={`py-5 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'border-blue-700 text-slate-900 font-semibold'
                      : 'border-transparent text-slate-600 hover:text-slate-900 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Single Primary Action (Cart Trigger) */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="min-h-[40px] px-4 py-2 bg-blue-700 hover:bg-blue-800 active:scale-[0.98] text-white text-sm font-semibold rounded-xl transition-all inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="font-mono tabular-nums">
              Cart{cartSummary.totalQuantity > 0 ? ` (${cartSummary.totalQuantity}) · ${formatINR(cartSummary.totalPayable)}` : ''}
            </span>
          </button>
        </div>
      </header>

      {/* Main Content Container */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {activeTab === 'catalogue' && (
          <div className="space-y-8">
            {/* First-Login Onboarding & Problem Framing Banner */}
            {showWelcomeBanner && (
              <div className="bg-white border border-slate-200 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1.5 max-w-3xl">
                  <p className="text-xs font-medium text-blue-700">
                    Welcome to CampusCart, {activeUser.fullName.split(' ')[0]} · Delivering to{' '}
                    {activeUser.hostel}, Room {activeUser.roomNumber}
                  </p>
                  <h2 className="font-display text-lg font-bold text-slate-900">
                    Skip the 30-minute walk past main gate and high off-campus delivery fees.
                  </h2>
                  <p className="text-sm text-slate-600 leading-relaxed">
                    Order hostel snacks, hot food, stationery, and daily essentials with a flat{' '}
                    <strong className="font-mono text-slate-900">₹12</strong> campus convenience
                    fee (<strong className="font-mono text-slate-900">₹10</strong> on orders ₹150+).
                    Choose Between Classes or Late Evening drop-offs.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleDismissWelcome}
                  aria-label="Dismiss welcome banner"
                  className="self-start sm:self-center min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200/80 rounded-xl transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Got it</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Catalogue Header + Category Filters & Search */}
            <div className="space-y-5">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                    DGU Campus Catalogue
                  </h1>
                  <p className="text-sm text-slate-600 mt-1">
                    Delivering to {activeUser.hostel} · Room {activeUser.roomNumber} · Flat ₹12
                    convenience fee
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search snacks, noodles, pens..."
                    aria-label="Search campus products"
                    className="w-full min-h-[44px] pl-10 pr-4 py-2 text-sm bg-white border border-slate-300 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-700/20 focus:border-blue-700"
                  />
                </div>
              </div>

              {/* Clean Segmented Category Filter Buttons */}
              <div
                className="flex items-center gap-1.5 p-1 bg-slate-200/70 rounded-xl overflow-x-auto w-full sm:w-fit"
                role="tablist"
                aria-label="Filter products by category"
              >
                {(['All', ...PRODUCT_CATEGORIES] as CategoryFilter[]).map((category) => {
                  const active = categoryFilter === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setCategoryFilter(category)}
                      className={`min-h-[40px] px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-slate-900 shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {category}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Product Grid (4-col desktop, 2-col tablet, 1-col mobile) */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-2xl p-10 text-center">
                <p className="font-display text-base font-semibold text-slate-900">
                  No matching items found
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Try clearing your search or switching back to all categories.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setCategoryFilter('All');
                    setSearchQuery('');
                  }}
                  className="mt-4 min-h-[42px] px-4 py-2 text-sm font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors cursor-pointer"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {filteredProducts.map((product) => {
                  const qtyInCart = getCartQuantity(product.id);
                  const isOutOfStock = product.availability === 'out_of_stock';

                  return (
                    <article
                      key={product.id}
                      className="group bg-white border border-slate-200 rounded-2xl overflow-hidden flex flex-col transition-transform duration-150 hover:-translate-y-0.5"
                    >
                      {/* Uniform 4:3 Product Photo */}
                      <div className="aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                        <ProductImage
                          src={product.image}
                          alt={product.imageAlt}
                          title={product.name}
                          className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03] ${
                            isOutOfStock ? 'grayscale opacity-65' : ''
                          }`}
                        />
                      </div>

                      {/* Card Content */}
                      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-4">
                        <div className="space-y-1.5">
                          {/* Clean Unboxed Metadata (Zero-Pill Discipline) */}
                          <div className="flex items-center gap-1.5 text-xs text-slate-500">
                            <span>{product.category}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                product.availability === 'in_stock'
                                  ? 'text-emerald-700 font-medium'
                                  : product.availability === 'low_stock'
                                    ? 'text-amber-700 font-medium'
                                    : 'text-red-700 font-medium'
                              }
                            >
                              {product.availabilityLabel}
                            </span>
                          </div>

                          <h3 className="font-display text-base font-semibold text-slate-900 leading-snug">
                            {product.name}
                          </h3>

                          <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                            {product.description}
                          </p>
                        </div>

                        <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                          <div>
                            <p className="font-mono text-base font-bold text-slate-900 tabular-nums">
                              {formatINR(product.price)}
                            </p>
                            <p className="text-[11px] text-slate-500">{product.unit}</p>
                          </div>

                          {isOutOfStock ? (
                            <button
                              type="button"
                              disabled
                              className="min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-400 bg-slate-100 rounded-xl cursor-not-allowed whitespace-nowrap shrink-0"
                            >
                              Unavailable
                            </button>
                          ) : qtyInCart > 0 ? (
                            <div className="inline-flex items-center border border-blue-700 rounded-xl bg-blue-50/50">
                              <button
                                type="button"
                                onClick={() => handleUpdateCartQuantity(product.id, -1)}
                                aria-label={`Remove one ${product.name}`}
                                className="w-9 h-10 flex items-center justify-center text-blue-800 hover:bg-blue-100 rounded-l-xl transition-colors cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="w-7 text-center font-mono text-xs font-bold text-blue-900 tabular-nums">
                                {qtyInCart}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleUpdateCartQuantity(product.id, 1)}
                                aria-label={`Add one more ${product.name}`}
                                className="w-9 h-10 flex items-center justify-center text-blue-800 hover:bg-blue-100 rounded-r-xl transition-colors cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleAddToCart(product.id)}
                              className="min-h-[40px] px-3.5 py-2 bg-slate-900 hover:bg-blue-700 active:scale-[0.98] text-white text-xs font-semibold rounded-xl transition-all inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              <Plus className="w-3.5 h-3.5" />
                              <span>Add to Cart</span>
                            </button>
                          )}
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Quiet Campus Value Summary Strip below catalogue */}
            {cartSummary.totalQuantity > 0 && (
              <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-slate-700">
                  <span className="font-semibold text-slate-900">
                    {cartSummary.totalQuantity} item{cartSummary.totalQuantity === 1 ? '' : 's'} in
                    cart
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span>
                    Total:{' '}
                    <strong className="font-mono text-slate-900 tabular-nums">
                      {formatINR(cartSummary.totalPayable)}
                    </strong>{' '}
                    (incl. {formatINR(cartSummary.convenienceFee)} fee)
                  </span>
                  <span aria-hidden="true" className="text-slate-300">·</span>
                  <span className="text-emerald-800 font-medium">
                    Saves ~{cartSummary.estimatedMinutesSaved} mins vs walking off-campus
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsCartOpen(true)}
                  className="min-h-[44px] px-5 py-2.5 bg-blue-700 hover:bg-blue-800 text-white text-sm font-semibold rounded-xl transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Review Cart & Checkout
                </button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'orders' && (
          <OrdersView
            orders={userOrders}
            onAdvanceStatus={handleAdvanceOrderStatus}
            onViewReceipt={(order) => setActiveReceipt(order)}
            onGoToCatalogue={() => setActiveTab('catalogue')}
          />
        )}

        {activeTab === 'pilot' && (
          <PilotMetricsView
            orders={orders}
            onAdvanceStatus={handleAdvanceOrderStatus}
            onViewReceipt={(order) => setActiveReceipt(order)}
          />
        )}

        {activeTab === 'account' && (
          <AccountView
            user={activeUser}
            loggedInAt={session.loggedInAt}
            userOrderCount={userOrders.length}
            onUpdateHostelDetails={handleUpdateHostelDetails}
            onLogout={handleLogout}
          />
        )}
      </main>

      {/* Quiet Desktop Footer */}
      <footer className="hidden md:block border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-6 lg:px-8 py-5 flex items-center justify-between text-xs text-slate-500">
          <span>CampusCart · DGU Venture Quest Hostel Delivery Pilot</span>
          <span>Flat ₹12 campus delivery · Between Classes &amp; Late Evening slots</span>
        </div>
      </footer>

      {/* Mobile Fixed Bottom Tab Bar (Thumb-Zone Navigation, compact 56px height) */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-slate-200 grid grid-cols-4"
      >
        <button
          type="button"
          onClick={() => setActiveTab('catalogue')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeTab === 'catalogue' ? 'text-blue-700' : 'text-slate-500'
          }`}
        >
          <Store className="w-5 h-5" />
          <span>Catalogue</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('orders')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeTab === 'orders' ? 'text-blue-700' : 'text-slate-500'
          }`}
        >
          <ClipboardList className="w-5 h-5" />
          <span>Orders</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('pilot')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeTab === 'pilot' ? 'text-blue-700' : 'text-slate-500'
          }`}
        >
          <BarChart3 className="w-5 h-5" />
          <span>Pilot</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('account')}
          className={`flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium cursor-pointer ${
            activeTab === 'account' ? 'text-blue-700' : 'text-slate-500'
          }`}
        >
          <User className="w-5 h-5" />
          <span>Account</span>
        </button>
      </nav>

      {/* Slide-Over Cart & Checkout Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        user={activeUser}
        summary={cartSummary}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        onPlaceOrder={handlePlaceOrder}
      />

      {/* Printable & Downloadable Digital Receipt Modal */}
      <ReceiptModal
        order={activeReceipt}
        onClose={() => setActiveReceipt(null)}
      />

      {/* Subtle Action Feedback Toast */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-16 md:bottom-6 left-1/2 -translate-x-1/2 z-40 px-4 py-2.5 bg-slate-900 text-white text-xs font-medium rounded-xl shadow-lg flex items-center gap-2 whitespace-nowrap max-w-[92vw] truncate"
        >
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span className="truncate">{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
