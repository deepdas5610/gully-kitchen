import React, { useReducer, useState, useEffect, useMemo } from 'react';
import {
  Search,
  ShoppingBag,
  Plus,
  Minus,
  Trash2,
  X,
  Check,
  Calendar,
  Clock,
  Users,
  Utensils,
  ChevronRight,
  MapPin,
  Phone,
  User,
  RotateCcw,
} from 'lucide-react';

/* ============================================================================
 * 1. CONSTANTS & SEED DATA
 * ============================================================================ */

const STORAGE_KEYS = {
  CART: 'gully_kitchen_cart_v1',
  ACTIVE_ORDER: 'gully_kitchen_order_v1',
  RESERVATIONS: 'gully_kitchen_reservations_v1',
};

const CATEGORIES = ['All', 'Starters', 'Mains', 'Breads & Rice', 'Chai & Drinks'];

const TIME_SLOTS = [
  '12:30 PM',
  '1:15 PM',
  '2:00 PM',
  '7:00 PM',
  '7:45 PM',
  '8:30 PM',
  '9:15 PM',
];

const SEATING_OPTIONS = ['Indoor', 'Window', 'Outdoor Courtyard'];

const ORDER_STEPS = [
  { id: 0, label: 'Order Placed', detail: 'Ticket received at counter' },
  { id: 1, label: 'Kitchen Preparing', detail: 'Freshly cooking your dishes' },
  { id: 2, label: 'Ready', detail: 'Ready for table service / pickup' },
];

const MENU_ITEMS = [
  {
    id: 'gk-01',
    name: 'Amritsari Paneer Tikka',
    category: 'Starters',
    price: 295,
    isVeg: true,
    spice: 2,
    code: 'ST',
    tint: '#F5ECE6',
    accent: '#9A3412',
    description: 'Char-grilled malai paneer, pickled shallots, mint chutney.',
  },
  {
    id: 'gk-02',
    name: 'Keema Pav Sliders',
    category: 'Starters',
    price: 345,
    isVeg: false,
    spice: 3,
    code: 'ST',
    tint: '#F3E9E7',
    accent: '#7C2D12',
    description: 'Slow-cooked spiced lamb mince, buttered ladi pav, lime.',
  },
  {
    id: 'gk-03',
    name: 'Crispy Bhindi Chaat',
    category: 'Starters',
    price: 225,
    isVeg: true,
    spice: 1,
    code: 'ST',
    tint: '#ECF3EC',
    accent: '#166534',
    description: 'Thin-sliced okra fries, pomegranate, sweet curd, chaat masala.',
  },
  {
    id: 'gk-04',
    name: 'Old Delhi Butter Chicken',
    category: 'Mains',
    price: 425,
    isVeg: false,
    spice: 1,
    code: 'MN',
    tint: '#F7EAE3',
    accent: '#9A3412',
    description: 'Tandoor chicken thigh in heirloom tomato, kasuri methi gravy.',
  },
  {
    id: 'gk-05',
    name: '24-Hour Dal Gully',
    category: 'Mains',
    price: 320,
    isVeg: true,
    spice: 1,
    code: 'MN',
    tint: '#F2EEE8',
    accent: '#57534E',
    description: 'Whole black urad simmered overnight with white butter & cream.',
  },
  {
    id: 'gk-06',
    name: 'Kadhai Subzi Handi',
    category: 'Mains',
    price: 285,
    isVeg: true,
    spice: 2,
    code: 'MN',
    tint: '#EDF3EC',
    accent: '#166534',
    description: 'Seasonal vegetables tossed in crushed coriander & red chilli.',
  },
  {
    id: 'gk-07',
    name: 'Mutton Rogan Josh',
    category: 'Mains',
    price: 495,
    isVeg: false,
    spice: 2,
    code: 'MN',
    tint: '#F4E6E4',
    accent: '#7F1D1D',
    description: 'Kashmiri-style braised lamb, ratan jot, fennel & dry ginger.',
  },
  {
    id: 'gk-08',
    name: 'Garlic Butter Naan',
    category: 'Breads & Rice',
    price: 85,
    isVeg: true,
    spice: 0,
    code: 'BR',
    tint: '#F6F2EA',
    accent: '#78716C',
    description: 'Blistered clay-oven flatbread brushed with roasted garlic ghee.',
  },
  {
    id: 'gk-09',
    name: 'Subz Dum Biryani',
    category: 'Breads & Rice',
    price: 340,
    isVeg: true,
    spice: 2,
    code: 'BR',
    tint: '#F4EFE4',
    accent: '#9A3412',
    description: 'Aged basmati layered with saffron, mint, fried onions & raita.',
  },
  {
    id: 'gk-10',
    name: 'Bombay Cutting Chai',
    category: 'Chai & Drinks',
    price: 95,
    isVeg: true,
    spice: 1,
    code: 'DR',
    tint: '#F3ECE4',
    accent: '#78350F',
    description: 'Strong Assam tea steeped with crushed ginger & green cardamom.',
  },
  {
    id: 'gk-11',
    name: 'Kokum Jeera Fizz',
    category: 'Chai & Drinks',
    price: 145,
    isVeg: true,
    spice: 0,
    code: 'DR',
    tint: '#F2E7EB',
    accent: '#881337',
    description: 'Konkan kokum reduction, roasted cumin salt, chilled soda.',
  },
  {
    id: 'gk-12',
    name: 'Kesar Badam Thandai',
    category: 'Chai & Drinks',
    price: 165,
    isVeg: true,
    spice: 0,
    code: 'DR',
    tint: '#F7F1E3',
    accent: '#92400E',
    description: 'Chilled almond milk with saffron strands, rose petals & fennel.',
  },
];

/* ============================================================================
 * 2. HELPER FUNCTIONS
 * ============================================================================ */

function formatINR(amount) {
  return `₹${Math.round(amount).toLocaleString('en-IN')}`;
}

function generateId(prefix) {
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function getTodayDateString() {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

/* ============================================================================
 * 3. CART REDUCER
 * ============================================================================ */

const initialCartState = {
  items: [],
  diningMode: 'Dine-In', // 'Dine-In' | 'Takeaway'
  note: '',
  promoCode: null,
};

function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existing = state.items.find((item) => item.id === action.payload.id);
      if (existing) {
        return {
          ...state,
          items: state.items.map((item) =>
            item.id === action.payload.id ? { ...item, qty: item.qty + 1 } : item
          ),
        };
      }
      return {
        ...state,
        items: [...state.items, { ...action.payload, qty: 1 }],
      };
    }

    case 'INCREMENT':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.payload ? { ...item, qty: item.qty + 1 } : item
        ),
      };

    case 'DECREMENT':
      return {
        ...state,
        items: state.items
          .map((item) =>
            item.id === action.payload ? { ...item, qty: item.qty - 1 } : item
          )
          .filter((item) => item.qty > 0),
      };

    case 'REMOVE':
      return {
        ...state,
        items: state.items.filter((item) => item.id !== action.payload),
      };

    case 'SET_DINING_MODE':
      return { ...state, diningMode: action.payload };

    case 'SET_NOTE':
      return { ...state, note: action.payload };

    case 'APPLY_PROMO':
      return { ...state, promoCode: action.payload };

    case 'CLEAR_PROMO':
      return { ...state, promoCode: null };

    case 'CLEAR_CART':
      return { ...initialCartState, diningMode: state.diningMode };

    default:
      return state;
  }
}

/* ============================================================================
 * 4. SMALL UI SUB-COMPONENTS
 * ============================================================================ */

function VegIndicator({ isVeg }) {
  return (
    <span
      title={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex items-center justify-center w-3.5 h-3.5 border rounded-[2px] shrink-0 ${
        isVeg ? 'border-[#166534]' : 'border-[#9A3412]'
      }`}
    >
      <span
        className={`w-1.5 h-1.5 rounded-full ${
          isVeg ? 'bg-[#166534]' : 'bg-[#9A3412]'
        }`}
      />
    </span>
  );
}

function SpiceDots({ level }) {
  if (!level) return <span className="text-[11px] text-[#78716C]">Mild</span>;
  return (
    <span className="inline-flex items-center gap-0.5" title={`Spice level ${level} of 3`}>
      {[1, 2, 3].map((dot) => (
        <span
          key={dot}
          className={`w-1.5 h-1.5 rounded-full ${
            dot <= level ? 'bg-[#9A3412]' : 'bg-[#E7E5E4]'
          }`}
        />
      ))}
    </span>
  );
}

function DishThumbnail({ code, tint, accent }) {
  return (
    <div
      style={{ backgroundColor: tint, color: accent }}
      className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 border border-[#E7E5E4] flex flex-col items-center justify-center select-none"
    >
      <span className="text-[11px] font-semibold tracking-widest uppercase opacity-75">
        {code}
      </span>
      <div
        className="w-5 h-[1px] mt-1 opacity-40"
        style={{ backgroundColor: accent }}
      />
    </div>
  );
}

/* ============================================================================
 * 5. FEATURE MODULES
 * ============================================================================ */

function Header({ activeTab, setActiveTab, searchQuery, setSearchQuery, itemCount, subtotal, onOpenCart }) {
  const tabs = [
    { id: 'menu', label: 'Menu' },
    { id: 'reserve', label: 'Reserve Table' },
    { id: 'track', label: 'Track Order' },
  ];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF8F5]/95 backdrop-blur-sm border-b border-[#E7E5E4]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <button
          onClick={() => setActiveTab('menu')}
          className="flex items-center gap-2.5 text-left shrink-0"
        >
          <span className="w-7 h-7 bg-[#1C1917] text-[#FAF8F5] flex items-center justify-center text-xs font-serif font-semibold tracking-wider">
            GK
          </span>
          <span className="font-serif text-lg sm:text-xl font-semibold tracking-tight text-[#1C1917]">
            Gully Kitchen
          </span>
        </button>

        {/* Center Navigation Tabs (Desktop) */}
        <nav className="hidden md:flex items-center gap-1 h-full">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative h-full px-4 text-sm transition-colors ${
                  isActive
                    ? 'text-[#1C1917] font-medium'
                    : 'text-[#57534E] hover:text-[#1C1917]'
                }`}
              >
                {tab.label}
                {isActive && (
                  <span className="absolute bottom-0 left-4 right-4 h-[2px] bg-[#9A3412]" />
                )}
              </button>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-3">
          {activeTab === 'menu' && (
            <div className="relative hidden sm:block">
              <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                className="w-40 lg:w-52 pl-8 pr-7 py-1.5 bg-white border border-[#E7E5E4] text-sm text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#9A3412] transition-colors"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery('')}
                  aria-label="Clear search"
                  className="absolute right-2 top-1/2 -translate-y-1/2 text-[#78716C] hover:text-[#1C1917]"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          <button
            onClick={onOpenCart}
            className="flex items-center gap-2 px-3 py-1.5 bg-[#1C1917] text-[#FAF8F5] hover:bg-[#9A3412] transition-colors text-sm font-medium shrink-0"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Bag ({itemCount})</span>
            {itemCount > 0 && (
              <>
                <span className="opacity-40">|</span>
                <span className="tabular-nums">{formatINR(subtotal)}</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Tabs */}
      <div className="md:hidden flex border-t border-[#E7E5E4] bg-white">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex-1 py-2.5 text-xs font-medium border-b-2 transition-colors ${
                isActive
                  ? 'border-[#9A3412] text-[#1C1917]'
                  : 'border-transparent text-[#78716C]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>
    </header>
  );
}

function MenuCard({ item, qty, onAdd, onIncrement, onDecrement }) {
  return (
    <article className="bg-white border border-[#E7E5E4] p-4 flex gap-4 hover:border-[#D6D3D1] transition-colors">
      <DishThumbnail code={item.code} tint={item.tint} accent={item.accent} />

      <div className="flex-1 min-w-0 flex flex-col justify-between">
        <div>
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <VegIndicator isVeg={item.isVeg} />
              <h3 className="text-[15px] font-semibold text-[#1C1917] truncate">
                {item.name}
              </h3>
            </div>
            <span className="text-sm font-semibold text-[#1C1917] tabular-nums shrink-0">
              {formatINR(item.price)}
            </span>
          </div>

          <p className="text-xs text-[#57534E] mt-1 leading-relaxed line-clamp-2">
            {item.description}
          </p>
        </div>

        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#F5F5F4]">
          <div className="flex items-center gap-2">
            <span className="text-[11px] uppercase tracking-wider text-[#78716C]">
              Spice
            </span>
            <SpiceDots level={item.spice} />
          </div>

          {qty === 0 ? (
            <button
              onClick={() => onAdd(item)}
              className="inline-flex items-center gap-1 px-3 py-1 text-xs font-medium border border-[#9A3412] text-[#9A3412] hover:bg-[#9A3412] hover:text-white transition-colors"
            >
              <Plus className="w-3.5 h-3.5" />
              Add
            </button>
          ) : (
            <div className="inline-flex items-center border border-[#1C1917] bg-[#FAF8F5]">
              <button
                onClick={() => onDecrement(item.id)}
                aria-label={`Remove one ${item.name}`}
                className="w-7 h-6 flex items-center justify-center text-[#1C1917] hover:bg-[#E7E5E4] transition-colors"
              >
                <Minus className="w-3 h-3" />
              </button>
              <span className="w-6 text-center text-xs font-semibold tabular-nums text-[#1C1917]">
                {qty}
              </span>
              <button
                onClick={() => onIncrement(item.id)}
                aria-label={`Add one more ${item.name}`}
                className="w-7 h-6 flex items-center justify-center text-[#1C1917] hover:bg-[#E7E5E4] transition-colors"
              >
                <Plus className="w-3 h-3" />
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
}

function CartDrawer({
  isOpen,
  onClose,
  cart,
  dispatch,
  pricing,
  onPlaceOrder,
}) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState('');

  if (!isOpen) return null;

  const handleApplyPromo = (e) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'FIRST10') {
      dispatch({ type: 'APPLY_PROMO', payload: 'FIRST10' });
      setPromoError('');
      setPromoInput('');
    } else {
      setPromoError('Invalid code. Try FIRST10 for 10% off.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-[#1C1917]/40 backdrop-blur-[1px]"
      />

      {/* Drawer */}
      <aside className="relative w-full max-w-md bg-white h-full border-l border-[#E7E5E4] flex flex-col shadow-xl">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#E7E5E4] flex items-center justify-between">
          <div>
            <h2 className="font-serif text-lg font-semibold text-[#1C1917]">
              Your Order
            </h2>
            <p className="text-xs text-[#78716C]">
              {cart.items.reduce((sum, i) => sum + i.qty, 0)} item(s) selected
            </p>
          </div>
          <button
            onClick={onClose}
            aria-label="Close bag"
            className="p-1.5 text-[#57534E] hover:text-[#1C1917] hover:bg-[#FAF8F5] transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Dining Mode Toggle */}
        <div className="px-5 py-3 bg-[#FAF8F5] border-b border-[#E7E5E4] flex gap-2">
          {['Dine-In', 'Takeaway'].map((mode) => (
            <button
              key={mode}
              onClick={() => dispatch({ type: 'SET_DINING_MODE', payload: mode })}
              className={`flex-1 py-1.5 text-xs font-medium border transition-colors ${
                cart.diningMode === mode
                  ? 'bg-[#1C1917] border-[#1C1917] text-[#FAF8F5]'
                  : 'bg-white border-[#E7E5E4] text-[#57534E] hover:border-[#1C1917]'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>

        {/* Items List */}
        <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4">
          {cart.items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-12">
              <Utensils className="w-8 h-8 text-[#D6D3D1] mb-3" />
              <p className="text-sm font-medium text-[#1C1917]">Your bag is empty</p>
              <p className="text-xs text-[#78716C] mt-1">
                Add dishes from the menu to place an order.
              </p>
            </div>
          ) : (
            <>
              <div className="divide-y divide-[#F5F5F4]">
                {cart.items.map((item) => (
                  <div key={item.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <VegIndicator isVeg={item.isVeg} />
                        <p className="text-sm font-medium text-[#1C1917] truncate">
                          {item.name}
                        </p>
                      </div>
                      <p className="text-xs text-[#78716C] mt-0.5 tabular-nums">
                        {formatINR(item.price)} × {item.qty}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <div className="inline-flex items-center border border-[#E7E5E4]">
                        <button
                          onClick={() => dispatch({ type: 'DECREMENT', payload: item.id })}
                          className="w-6 h-6 flex items-center justify-center text-[#57534E] hover:bg-[#FAF8F5]"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-6 text-center text-xs font-semibold tabular-nums">
                          {item.qty}
                        </span>
                        <button
                          onClick={() => dispatch({ type: 'INCREMENT', payload: item.id })}
                          className="w-6 h-6 flex items-center justify-center text-[#57534E] hover:bg-[#FAF8F5]"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <button
                        onClick={() => dispatch({ type: 'REMOVE', payload: item.id })}
                        aria-label="Remove item"
                        className="p-1 text-[#A8A29E] hover:text-[#9A3412]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Kitchen Note */}
              <div className="pt-2">
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Kitchen Note (optional)
                </label>
                <input
                  type="text"
                  value={cart.note}
                  onChange={(e) => dispatch({ type: 'SET_NOTE', payload: e.target.value })}
                  placeholder="Less spicy, extra mint chutney..."
                  className="w-full px-3 py-2 text-xs bg-[#FAF8F5] border border-[#E7E5E4] text-[#1C1917] placeholder-[#A8A29E] focus:outline-none focus:border-[#9A3412]"
                />
              </div>

              {/* Promo Code */}
              <div className="pt-1">
                <label className="block text-xs font-medium text-[#57534E] mb-1.5">
                  Promo Code
                </label>
                {cart.promoCode ? (
                  <div className="flex items-center justify-between px-3 py-2 bg-[#ECF3EC] border border-[#BBF7D0] text-xs text-[#166534]">
                    <span className="font-medium">
                      {cart.promoCode} applied (10% off)
                    </span>
                    <button
                      onClick={() => dispatch({ type: 'CLEAR_PROMO' })}
                      className="underline hover:opacity-75"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyPromo} className="flex gap-2">
                    <input
                      type="text"
                      value={promoInput}
                      onChange={(e) => setPromoInput(e.target.value)}
                      placeholder="Try FIRST10"
                      className="flex-1 px-3 py-1.5 text-xs uppercase bg-white border border-[#E7E5E4] focus:outline-none focus:border-[#9A3412]"
                    />
                    <button
                      type="submit"
                      className="px-3 py-1.5 text-xs font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}
                {promoError && (
                  <p className="text-[11px] text-[#9A3412] mt-1">{promoError}</p>
                )}
              </div>
            </>
          )}
        </div>

        {/* Summary Footer */}
        {cart.items.length > 0 && (
          <div className="p-5 bg-[#FAF8F5] border-t border-[#E7E5E4] space-y-2.5">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-[#57534E]">
                <span>Subtotal</span>
                <span className="tabular-nums">{formatINR(pricing.subtotal)}</span>
              </div>
              {pricing.discount > 0 && (
                <div className="flex justify-between text-[#166534]">
                  <span>Discount (FIRST10)</span>
                  <span className="tabular-nums">−{formatINR(pricing.discount)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#57534E]">
                <span>GST (5%)</span>
                <span className="tabular-nums">{formatINR(pricing.gst)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#1C1917] pt-2 border-t border-[#E7E5E4]">
                <span>Total Payable</span>
                <span className="tabular-nums">{formatINR(pricing.total)}</span>
              </div>
            </div>

            <button
              onClick={onPlaceOrder}
              className="w-full py-3 bg-[#9A3412] text-white text-sm font-medium hover:bg-[#7C2D12] transition-colors flex items-center justify-center gap-2"
            >
              Place {cart.diningMode} Order
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}

function ReservationView({ reservations, onAddReservation }) {
  const [form, setForm] = useState({
    name: '',
    phone: '',
    date: getTodayDateString(),
    time: '7:45 PM',
    guests: 2,
    seating: 'Indoor',
  });
  const [error, setError] = useState('');
  const [latestConfirmed, setLatestConfirmed] = useState(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError('Please enter a valid 10-digit phone number.');
      return;
    }
    setError('');
    const booking = {
      id: generateId('RES'),
      ...form,
      name: form.name.trim(),
      phone: form.phone.trim(),
      createdAt: new Date().toLocaleString('en-IN', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    onAddReservation(booking);
    setLatestConfirmed(booking);
    setForm((prev) => ({ ...prev, name: '', phone: '' }));
  };

  return (
    <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
      {/* Form */}
      <section className="lg:col-span-7 bg-white border border-[#E7E5E4] p-6">
        <div className="border-b border-[#E7E5E4] pb-4 mb-5">
          <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
            Reserve a Table
          </h2>
          <p className="text-xs text-[#78716C] mt-1">
            Walk-ins welcome. Book ahead for evening and weekend seating.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Full Name
              </label>
              <div className="relative">
                <User className="w-3.5 h-3.5 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Rohan Verma"
                  className="w-full pl-8 pr-3 py-2 text-sm border border-[#E7E5E4] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#9A3412]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Phone Number
              </label>
              <div className="relative">
                <Phone className="w-3.5 h-3.5 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="tel"
                  maxLength={10}
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value.replace(/\D/g, '') })
                  }
                  placeholder="9876543210"
                  className="w-full pl-8 pr-3 py-2 text-sm border border-[#E7E5E4] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#9A3412]"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Date
              </label>
              <div className="relative">
                <Calendar className="w-3.5 h-3.5 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  min={getTodayDateString()}
                  value={form.date}
                  onChange={(e) => setForm({ ...form, date: e.target.value })}
                  className="w-full pl-8 pr-3 py-2 text-sm border border-[#E7E5E4] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#9A3412]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-[#57534E] mb-1">
                Party Size
              </label>
              <div className="relative">
                <Users className="w-3.5 h-3.5 text-[#A8A29E] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <select
                  value={form.guests}
                  onChange={(e) => setForm({ ...form, guests: Number(e.target.value) })}
                  className="w-full pl-8 pr-3 py-2 text-sm border border-[#E7E5E4] bg-[#FAF8F5] focus:bg-white focus:outline-none focus:border-[#9A3412]"
                >
                  {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                    <option key={n} value={n}>
                      {n} {n === 1 ? 'Guest' : 'Guests'}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-2">
              Time Slot
            </label>
            <div className="flex flex-wrap gap-2">
              {TIME_SLOTS.map((slot) => (
                <button
                  key={slot}
                  type="button"
                  onClick={() => setForm({ ...form, time: slot })}
                  className={`px-3 py-1.5 text-xs font-medium border transition-colors ${
                    form.time === slot
                      ? 'bg-[#1C1917] border-[#1C1917] text-white'
                      : 'bg-white border-[#E7E5E4] text-[#57534E] hover:border-[#1C1917]'
                  }`}
                >
                  {slot}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#57534E] mb-2">
              Seating Preference
            </label>
            <div className="grid grid-cols-3 gap-2">
              {SEATING_OPTIONS.map((seat) => (
                <button
                  key={seat}
                  type="button"
                  onClick={() => setForm({ ...form, seating: seat })}
                  className={`py-2 px-2 text-xs font-medium border transition-colors ${
                    form.seating === seat
                      ? 'border-[#9A3412] bg-[#FAF0EB] text-[#9A3412]'
                      : 'border-[#E7E5E4] bg-white text-[#57534E] hover:border-[#1C1917]'
                  }`}
                >
                  {seat}
                </button>
              ))}
            </div>
          </div>

          {error && (
            <p className="text-xs text-[#9A3412] bg-[#FAF0EB] border border-[#FED7AA] px-3 py-2">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="w-full py-2.5 bg-[#9A3412] text-white text-sm font-medium hover:bg-[#7C2D12] transition-colors"
          >
            Confirm Reservation
          </button>
        </form>
      </section>

      {/* Confirmation & History */}
      <aside className="lg:col-span-5 space-y-5">
        {latestConfirmed && (
          <div className="bg-[#ECF3EC] border border-[#BBF7D0] p-5">
            <div className="flex items-center gap-2 text-[#166534] font-semibold text-sm mb-2">
              <Check className="w-4 h-4" />
              Booking Confirmed
            </div>
            <p className="text-xs text-[#14532D] mb-3">
              Reference ID: <span className="font-mono font-semibold">{latestConfirmed.id}</span>
            </p>
            <div className="text-xs text-[#1C1917] space-y-1 border-t border-[#BBF7D0] pt-2.5">
              <p>{latestConfirmed.name} · {latestConfirmed.guests} guests</p>
              <p>{latestConfirmed.date} at {latestConfirmed.time}</p>
              <p>Seating: {latestConfirmed.seating}</p>
            </div>
          </div>
        )}

        <div className="bg-white border border-[#E7E5E4] p-5">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-3">
            Saved Bookings ({reservations.length})
          </h3>
          {reservations.length === 0 ? (
            <p className="text-xs text-[#A8A29E] py-4">
              No reservations yet. Your confirmed bookings will appear here.
            </p>
          ) : (
            <div className="divide-y divide-[#F5F5F4]">
              {reservations.map((res) => (
                <div key={res.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-mono font-semibold text-[#9A3412]">
                      {res.id}
                    </span>
                    <span className="text-[11px] text-[#78716C]">{res.seating}</span>
                  </div>
                  <p className="text-sm font-medium text-[#1C1917]">{res.name}</p>
                  <div className="flex items-center gap-3 text-xs text-[#57534E] mt-1">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="w-3 h-3" /> {res.date}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {res.time}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="w-3 h-3" /> {res.guests}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </aside>
    </div>
  );
}

function OrderTrackerView({ order, onAdvanceStatus, onGoToMenu }) {
  if (!order) {
    return (
      <div className="max-w-lg mx-auto bg-white border border-[#E7E5E4] p-10 text-center">
        <Utensils className="w-8 h-8 text-[#D6D3D1] mx-auto mb-3" />
        <h2 className="font-serif text-xl font-semibold text-[#1C1917]">
          No Active Order
        </h2>
        <p className="text-sm text-[#78716C] mt-1.5 mb-5">
          Place an order from the menu to track its live kitchen progress here.
        </p>
        <button
          onClick={onGoToMenu}
          className="px-5 py-2 bg-[#1C1917] text-white text-sm font-medium hover:bg-[#9A3412] transition-colors"
        >
          Browse Menu
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white border border-[#E7E5E4] p-6 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E7E5E4] pb-5 mb-6">
        <div>
          <span className="text-xs font-mono font-semibold text-[#9A3412] uppercase tracking-wider">
            Order {order.id}
          </span>
          <h2 className="font-serif text-2xl font-semibold text-[#1C1917] mt-1">
            {ORDER_STEPS[order.step].label}
          </h2>
          <p className="text-xs text-[#78716C] mt-1">
            Placed at {order.timestamp} · {order.diningMode}
          </p>
        </div>

        <span className="px-2.5 py-1 text-xs font-medium bg-[#FAF8F5] border border-[#E7E5E4] text-[#1C1917]">
          {order.diningMode}
        </span>
      </div>

      {/* Horizontal Step Progress Bar */}
      <div className="mb-8">
        <div className="grid grid-cols-3 gap-2 relative">
          {ORDER_STEPS.map((step, index) => {
            const isCompleted = order.step >= index;
            const isCurrent = order.step === index;
            return (
              <div key={step.id} className="relative">
                <div
                  className={`h-1.5 mb-3 transition-colors ${
                    isCompleted ? 'bg-[#9A3412]' : 'bg-[#E7E5E4]'
                  }`}
                />
                <div className="flex items-center gap-1.5">
                  {isCompleted && (
                    <Check className="w-3.5 h-3.5 text-[#9A3412] shrink-0" />
                  )}
                  <p
                    className={`text-xs font-semibold ${
                      isCurrent
                        ? 'text-[#9A3412]'
                        : isCompleted
                        ? 'text-[#1C1917]'
                        : 'text-[#A8A29E]'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
                <p className="text-[11px] text-[#78716C] mt-0.5 hidden sm:block">
                  {step.detail}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Order Summary */}
      <div className="bg-[#FAF8F5] border border-[#E7E5E4] p-4 mb-6">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#78716C] mb-3">
          Order Summary
        </h3>
        <div className="space-y-2 text-sm">
          {order.items.map((item) => (
            <div key={item.id} className="flex justify-between">
              <span className="text-[#1C1917]">
                {item.qty} × {item.name}
              </span>
              <span className="tabular-nums text-[#57534E]">
                {formatINR(item.price * item.qty)}
              </span>
            </div>
          ))}
        </div>
        {order.note && (
          <p className="text-xs text-[#57534E] mt-3 pt-2.5 border-t border-[#E7E5E4]">
            Note: <span className="italic">{order.note}</span>
          </p>
        )}
        <div className="flex justify-between text-sm font-semibold text-[#1C1917] mt-3 pt-2.5 border-t border-[#E7E5E4]">
          <span>Total Paid (incl. 5% GST)</span>
          <span className="tabular-nums">{formatINR(order.total)}</span>
        </div>
      </div>

      {/* Demo Status Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <p className="text-xs text-[#78716C]">
          Demo control: simulate kitchen ticket progression.
        </p>
        <button
          onClick={onAdvanceStatus}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
        >
          {order.step < 2 ? (
            <>
              Advance Status <ChevronRight className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <RotateCcw className="w-3.5 h-3.5" /> Reset Tracker
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ============================================================================
 * 6. MAIN APP COMPONENT
 * ============================================================================ */

export default function App() {
  const [activeTab, setActiveTab] = useState('menu');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState('default');
  const [isCartOpen, setIsCartOpen] = useState(false);

  const [cart, dispatch] = useReducer(cartReducer, initialCartState, (init) =>
    loadFromStorage(STORAGE_KEYS.CART, init)
  );

  const [activeOrder, setActiveOrder] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ACTIVE_ORDER, null)
  );

  const [reservations, setReservations] = useState(() =>
    loadFromStorage(STORAGE_KEYS.RESERVATIONS, [])
  );

  // Persist state changes to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart));
    } catch {}
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_ORDER, JSON.stringify(activeOrder));
    } catch {}
  }, [activeOrder]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEYS.RESERVATIONS, JSON.stringify(reservations));
    } catch {}
  }, [reservations]);

  // Derived pricing & counts
  const itemCount = useMemo(
    () => cart.items.reduce((sum, item) => sum + item.qty, 0),
    [cart.items]
  );

  const pricing = useMemo(() => {
    const subtotal = cart.items.reduce((sum, item) => sum + item.price * item.qty, 0);
    const discount = cart.promoCode === 'FIRST10' ? Math.round(subtotal * 0.1) : 0;
    const taxable = Math.max(0, subtotal - discount);
    const gst = Math.round(taxable * 0.05);
    return { subtotal, discount, gst, total: taxable + gst };
  }, [cart.items, cart.promoCode]);

  // Filtered menu items
  const filteredMenu = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return MENU_ITEMS.filter((item) => {
      if (selectedCategory !== 'All' && item.category !== selectedCategory) return false;
      if (vegOnly && !item.isVeg) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    }).sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return 0;
    });
  }, [selectedCategory, vegOnly, searchQuery, sortBy]);

  const getItemQty = (id) => {
    const found = cart.items.find((i) => i.id === id);
    return found ? found.qty : 0;
  };

  const handlePlaceOrder = () => {
    if (cart.items.length === 0) return;
    const newOrder = {
      id: generateId('GK'),
      items: cart.items,
      diningMode: cart.diningMode,
      note: cart.note.trim(),
      total: pricing.total,
      step: 0,
      timestamp: new Date().toLocaleTimeString('en-IN', {
        hour: '2-digit',
        minute: '2-digit',
      }),
    };
    setActiveOrder(newOrder);
    dispatch({ type: 'CLEAR_CART' });
    setIsCartOpen(false);
    setActiveTab('track');
  };

  const handleAdvanceStatus = () => {
    setActiveOrder((prev) => {
      if (!prev) return null;
      return { ...prev, step: prev.step < 2 ? prev.step + 1 : 0 };
    });
  };

  const handleAddReservation = (booking) => {
    setReservations((prev) => [booking, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#FAF8F5] text-[#1C1917] font-sans antialiased flex flex-col">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        itemCount={itemCount}
        subtotal={pricing.subtotal}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeTab === 'menu' && (
          <>
            {/* Editorial Header */}
            <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-2 border-b border-[#E7E5E4] pb-5">
              <div>
                <p className="text-[11px] uppercase tracking-[0.15em] text-[#9A3412] font-semibold">
                  Modern Indian Casual Café
                </p>
                <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#1C1917] mt-1">
                  All-Day Kitchen Menu
                </h1>
              </div>
              <p className="text-xs text-[#78716C] flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5" />
                Open daily · 12:00 PM – 11:00 PM
              </p>
            </div>

            {/* Minimal Filter Strip */}
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                {CATEGORIES.map((category) => (
                  <button
                    key={category}
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap border transition-colors ${
                      selectedCategory === category
                        ? 'bg-[#1C1917] border-[#1C1917] text-[#FAF8F5]'
                        : 'bg-white border-[#E7E5E4] text-[#57534E] hover:border-[#1C1917]'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setVegOnly((prev) => !prev)}
                  className={`inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium border transition-colors ${
                    vegOnly
                      ? 'bg-[#ECF3EC] border-[#166534] text-[#166534]'
                      : 'bg-white border-[#E7E5E4] text-[#57534E] hover:border-[#1C1917]'
                  }`}
                >
                  <VegIndicator isVeg={true} />
                  Veg Only
                </button>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  aria-label="Sort dishes"
                  className="px-3 py-1.5 text-xs bg-white border border-[#E7E5E4] text-[#1C1917] focus:outline-none focus:border-[#9A3412]"
                >
                  <option value="default">Sort: Featured</option>
                  <option value="price-asc">Price: Low to High</option>
                  <option value="price-desc">Price: High to Low</option>
                </select>
              </div>
            </div>

            {/* Mobile Search */}
            <div className="relative sm:hidden mb-4">
              <Search className="w-3.5 h-3.5 text-[#78716C] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search dishes..."
                className="w-full pl-9 pr-3 py-2 bg-white border border-[#E7E5E4] text-sm focus:outline-none focus:border-[#9A3412]"
              />
            </div>

            {/* 2-Column Menu Grid */}
            {filteredMenu.length === 0 ? (
              <div className="bg-white border border-[#E7E5E4] p-12 text-center">
                <p className="text-sm font-medium text-[#1C1917]">No dishes found</p>
                <p className="text-xs text-[#78716C] mt-1 mb-4">
                  Try clearing your filters or searching for something else.
                </p>
                <button
                  onClick={() => {
                    setSelectedCategory('All');
                    setVegOnly(false);
                    setSearchQuery('');
                  }}
                  className="px-4 py-1.5 text-xs font-medium border border-[#1C1917] text-[#1C1917] hover:bg-[#1C1917] hover:text-white transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filteredMenu.map((item) => (
                  <MenuCard
                    key={item.id}
                    item={item}
                    qty={getItemQty(item.id)}
                    onAdd={(dish) => dispatch({ type: 'ADD_ITEM', payload: dish })}
                    onIncrement={(id) => dispatch({ type: 'INCREMENT', payload: id })}
                    onDecrement={(id) => dispatch({ type: 'DECREMENT', payload: id })}
                  />
                ))}
              </div>
            )}
          </>
        )}

        {activeTab === 'reserve' && (
          <ReservationView
            reservations={reservations}
            onAddReservation={handleAddReservation}
          />
        )}

        {activeTab === 'track' && (
          <OrderTrackerView
            order={activeOrder}
            onAdvanceStatus={handleAdvanceStatus}
            onGoToMenu={() => setActiveTab('menu')}
          />
        )}
      </main>

      <footer className="border-t border-[#E7E5E4] bg-white py-6 px-4 sm:px-6 text-center">
        <p className="text-xs text-[#78716C]">
          Gully Kitchen · Casual Indian Dining · Use code{' '}
          <span className="font-mono font-semibold text-[#1C1917]">FIRST10</span> for
          10% off your first order
        </p>
      </footer>

      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        cart={cart}
        dispatch={dispatch}
        pricing={pricing}
        onPlaceOrder={handlePlaceOrder}
      />
    </div>
  );
}