import React, { useMemo, useReducer, useState } from "react";

// -----------------------------
// Minimal single-file e‑commerce app
// Tech: React + Tailwind classes (no external state libs)
// Features: product listing, search/filter, cart with qty, checkout form validation
// -----------------------------

// --- Mock product catalog ---
const CATALOG = [
  {
    id: "D001",
    name: "Floral Summer Dress",
    price: 1299,
    category: "Dresses",
    sizes: ["XS", "S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?q=80&w=1200&auto=format&fit=crop",
    rating: 4.6,
    colors: ["Pink", "White"],
  },
  {
    id: "T101",
    name: "Pastel Puff Sleeve Top",
    price: 699,
    category: "Tops",
    sizes: ["S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=1200&auto=format&fit=crop",
    rating: 4.3,
    colors: ["Lavender", "Mint"],
  },
  {
    id: "J201",
    name: "High-Waist Blue Jeans",
    price: 1499,
    category: "Jeans",
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1516822003754-cca485356ecb?q=80&w=1200&auto=format&fit=crop",
    rating: 4.5,
    colors: ["Blue"],
  },
  {
    id: "S301",
    name: "Pleated Tennis Skirt",
    price: 999,
    category: "Skirts",
    sizes: ["XS", "S", "M"],
    image:
      "https://images.unsplash.com/photo-1520975916102-6a5ae2fbd511?q=80&w=1200&auto=format&fit=crop",
    rating: 4.4,
    colors: ["White", "Black"],
  },
  {
    id: "E401",
    name: "Festive Anarkali Kurta",
    price: 1999,
    category: "Ethnic Wear",
    sizes: ["S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1585487000160-6ebcfceb0b07?q=80&w=1200&auto=format&fit=crop",
    rating: 4.7,
    colors: ["Maroon", "Teal"],
  },
  {
    id: "T102",
    name: "Graphic Tee – Girl Power",
    price: 599,
    category: "Tops",
    sizes: ["XS", "S", "M", "L", "XL"],
    image:
      "https://images.unsplash.com/photo-1512436991641-6745cdb1723f?q=80&w=1200&auto=format&fit=crop",
    rating: 4.2,
    colors: ["Black", "White"],
  },
  {
    id: "D002",
    name: "Polka Dot Midi Dress",
    price: 1399,
    category: "Dresses",
    sizes: ["S", "M", "L"],
    image:
      "https://images.unsplash.com/photo-1515378791036-0648a3ef77b2?q=80&w=1200&auto=format&fit=crop",
    rating: 4.5,
    colors: ["Navy", "Red"],
  },
];

// --- Cart state management ---
function cartReducer(state, action) {
  switch (action.type) {
    case "ADD": {
      const { product, size } = action;
      const key = `${product.id}-${size || "F"}`;
      const existing = state.items[key];
      const nextQty = (existing?.qty || 0) + 1;
      return {
        ...state,
        items: {
          ...state.items,
          [key]: {
            id: product.id,
            name: product.name,
            price: product.price,
            image: product.image,
            size: size || "Free",
            qty: nextQty,
          },
        },
      };
    }
    case "INC": {
      const { key } = action;
      const it = state.items[key];
      if (!it) return state;
      return { ...state, items: { ...state.items, [key]: { ...it, qty: it.qty + 1 } } };
    }
    case "DEC": {
      const { key } = action;
      const it = state.items[key];
      if (!it) return state;
      const q = Math.max(0, it.qty - 1);
      const copy = { ...state.items };
      if (q === 0) delete copy[key];
      else copy[key] = { ...it, qty: q };
      return { ...state, items: copy };
    }
    case "REMOVE": {
      const copy = { ...state.items };
      delete copy[action.key];
      return { ...state, items: copy };
    }
    case "CLEAR":
      return { items: {} };
    default:
      return state;
  }
}

const useCart = () => {
  const [state, dispatch] = useReducer(cartReducer, { items: {} });
  const summary = useMemo(() => {
    const entries = Object.entries(state.items);
    const subtotal = entries.reduce((s, [, v]) => s + v.price * v.qty, 0);
    const count = entries.reduce((s, [, v]) => s + v.qty, 0);
    const shipping = subtotal > 0 ? 79 : 0;
    const tax = Math.round(subtotal * 0.05);
    const total = subtotal + shipping + tax;
    return { entries, subtotal, shipping, tax, total, count };
  }, [state]);
  return { state, dispatch, summary };
};

// --- Utility ---
const currencies = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR" });

// --- Navbar ---
function Navbar({ onNav, cartCount }) {
  return (
    <div className="sticky top-0 z-40 bg-white/80 backdrop-blur border-b">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        <div
          onClick={() => onNav("home")}
          className="font-extrabold text-xl cursor-pointer select-none"
        >
          Glow Gurl✿
        </div>
        <div className="flex items-center gap-4 text-sm">
          <button onClick={() => onNav("home")} className="hover:underline">
            Shop
          </button>
          <button onClick={() => onNav("checkout")} className="hover:underline">
            Checkout
          </button>
          <button
            onClick={() => onNav("cart")}
            className="relative rounded-full px-3 py-1 border hover:shadow"
          >
            Cart
            <span className="ml-2 inline-flex items-center justify-center text-xs bg-pink-500 text-white rounded-full px-2 py-0.5">
              {cartCount}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Filters ---
function Filters({ filters, setFilters }) {
  const sizes = ["XS", "S", "M", "L", "XL"];
  const categories = ["All", "Dresses", "Tops", "Jeans", "Skirts", "Ethnic Wear"];

  return (
    <div className="bg-pink-50 border rounded-2xl p-4 flex flex-col gap-3">
      <div className="flex gap-3 flex-wrap">
        <input
          placeholder="Search outfits…"
          value={filters.q}
          onChange={(e) => setFilters({ ...filters, q: e.target.value })}
          className="flex-1 min-w-[200px] rounded-xl border px-3 py-2 focus:outline-none"
        />
        <select
          value={filters.category}
          onChange={(e) => setFilters({ ...filters, category: e.target.value })}
          className="rounded-xl border px-3 py-2"
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
        <input
          type="number"
          min={0}
          placeholder="Min ₹"
          value={filters.minPrice ?? ""}
          onChange={(e) =>
            setFilters({ ...filters, minPrice: e.target.value ? Number(e.target.value) : undefined })
          }
          className="w-28 rounded-xl border px-3 py-2"
        />
        <input
          type="number"
          min={0}
          placeholder="Max ₹"
          value={filters.maxPrice ?? ""}
          onChange={(e) =>
            setFilters({ ...filters, maxPrice: e.target.value ? Number(e.target.value) : undefined })
          }
          className="w-28 rounded-xl border px-3 py-2"
        />
      </div>
      <div className="flex flex-wrap gap-2 items-center">
        <span className="text-sm text-gray-600 mr-1">Sizes:</span>
        {sizes.map((s) => (
          <label key={s} className={`text-sm rounded-full border px-3 py-1 cursor-pointer ${
              filters.sizes.includes(s) ? "bg-pink-500 text-white border-pink-500" : "bg-white"
            }`}>
            <input
              type="checkbox"
              className="hidden"
              checked={filters.sizes.includes(s)}
              onChange={(e) => {
                const next = e.target.checked
                  ? [...filters.sizes, s]
                  : filters.sizes.filter((x) => x !== s);
                setFilters({ ...filters, sizes: next });
              }}
            />
            {s}
          </label>
        ))}
        <button
          onClick={() => setFilters({ q: "", category: "All", sizes: [], minPrice: undefined, maxPrice: undefined })}
          className="ml-auto text-sm underline"
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}

// --- Product card ---
function ProductCard({ p, onAdd }) {
  const [pick, setPick] = useState(p.sizes[0] || "Free");
  return (
    <div className="bg-white rounded-2xl shadow-sm border overflow-hidden hover:shadow-md transition">
      <div className="aspect-[4/3] overflow-hidden">
        <img src={p.image} alt={p.name} className="w-full h-full object-cover" />
      </div>
      <div className="p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="font-semibold leading-tight">{p.name}</h3>
          <span className="text-pink-600 font-bold">{currencies.format(p.price)}</span>
        </div>
        <p className="text-xs text-gray-500 mt-1">{p.category} • ⭐ {p.rating}</p>
        <div className="flex items-center gap-2 mt-3">
          <select
            className="rounded-xl border px-2 py-1 text-sm"
            value={pick}
            onChange={(e) => setPick(e.target.value)}
          >
            {p.sizes.map((s) => (
              <option key={s}>{s}</option>
            ))}
          </select>
          <button
            className="ml-auto bg-pink-600 text-white rounded-xl px-4 py-2 text-sm hover:bg-pink-700"
            onClick={() => onAdd(p, pick)}
          >
            Add to cart
          </button>
        </div>
      </div>
    </div>
  );
}

// --- Product grid + filters ---
function Shop({ addToCart }) {
  const [filters, setFilters] = useState({ q: "", category: "All", sizes: [], minPrice: undefined, maxPrice: undefined });

  const filtered = useMemo(() => {
    return CATALOG.filter((p) => {
      if (filters.category !== "All" && p.category !== filters.category) return false;
      if (filters.q && !p.name.toLowerCase().includes(filters.q.toLowerCase())) return false;
      if (filters.sizes.length && !filters.sizes.some((s) => p.sizes.includes(s))) return false;
      if (typeof filters.minPrice === "number" && p.price < filters.minPrice) return false;
      if (typeof filters.maxPrice === "number" && p.price > filters.maxPrice) return false;
      return true;
    });
  }, [filters]);

  return (
    <div className="max-w-6xl mx-auto px-4 py-6">
      <Filters filters={filters} setFilters={setFilters} />
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mt-6">
        {filtered.map((p) => (
          <ProductCard key={p.id} p={p} onAdd={addToCart} />
        ))}
        {filtered.length === 0 && (
          <div className="col-span-full text-center text-gray-500 py-20 border rounded-2xl">
            No products match your filters.
          </div>
        )}
      </div>
    </div>
  );
}

// --- Cart page ---
function CartPage({ entries, subtotal, shipping, tax, total, onInc, onDec, onRemove, onCheckout }) {
  return (
    <div className="max-w-6xl mx-auto px-4 py-6 grid md:grid-cols-3 gap-6">
      <div className="md:col-span-2 space-y-3">
        {entries.length === 0 ? (
          <div className="border rounded-2xl p-10 text-center text-gray-500">Your cart is empty.</div>
        ) : (
          entries.map(([key, it]) => (
            <div key={key} className="flex items-center gap-4 border rounded-2xl p-3">
              <img src={it.image} alt={it.name} className="w-24 h-20 object-cover rounded-xl" />
              <div className="flex-1">
                <div className="font-medium">{it.name}</div>
                <div className="text-xs text-gray-500">Size: {it.size}</div>
                <div className="text-sm text-gray-700 mt-1">{currencies.format(it.price)}</div>
              </div>
              <div className="flex items-center gap-2">
                <button className="px-3 py-1 border rounded-lg" onClick={() => onDec(key)}>-</button>
                <span className="w-8 text-center">{it.qty}</span>
                <button className="px-3 py-1 border rounded-lg" onClick={() => onInc(key)}>+</button>
              </div>
              <button className="text-sm underline ml-2" onClick={() => onRemove(key)}>Remove</button>
            </div>
          ))
        )}
      </div>

      <div className="md:col-span-1">
        <div className="border rounded-2xl p-4 bg-white">
          <h3 className="font-semibold mb-3">Order Summary</h3>
          <div className="text-sm space-y-1">
            <Row label="Subtotal" value={currencies.format(subtotal)} />
            <Row label="Shipping" value={currencies.format(shipping)} />
            <Row label="Tax (5%)" value={currencies.format(tax)} />
            <div className="h-px bg-gray-200 my-2" />
            <Row label="Total" value={currencies.format(total)} bold />
          </div>
          <button
            disabled={entries.length === 0}
            onClick={onCheckout}
            className="w-full mt-4 bg-pink-600 text-white rounded-xl px-4 py-2 disabled:opacity-50"
          >
            Proceed to Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

function Row({ label, value, bold }) {
  return (
    <div className={`flex justify-between ${bold ? "font-semibold" : ""}`}>
      <span>{label}</span>
      <span>{value}</span>
    </div>
  );
}

// --- Checkout page ---
function Checkout({ summary, onPlaceOrder, backToCart }) {
  const [form, setForm] = useState({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    pin: "",
    payment: "COD",
  });
  const [errors, setErrors] = useState({});

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = "Name is required";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) e.email = "Valid email required";
    if (!/^\d{10}$/.test(form.phone)) e.phone = "Enter 10‑digit phone";
    if (form.address.trim().length < 6) e.address = "Address too short";
    if (!form.city.trim()) e.city = "City is required";
    if (!/^\d{6}$/.test(form.pin)) e.pin = "6‑digit PIN required";
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onPlaceOrder({ ...form, amount: summary.total, date: new Date().toISOString() });
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-6 grid md:grid-cols-2 gap-6">
      <form onSubmit={submit} className="space-y-3 bg-white border rounded-2xl p-4">
        <h3 className="font-semibold text-lg">Shipping & Payment</h3>
        <Input label="Full Name" value={form.fullName} onChange={(v) => setForm({ ...form, fullName: v })} error={errors.fullName} />
        <Input label="Email" type="email" value={form.email} onChange={(v) => setForm({ ...form, email: v })} error={errors.email} />
        <Input label="Phone" value={form.phone} onChange={(v) => setForm({ ...form, phone: v })} error={errors.phone} />
        <Input label="Address" value={form.address} onChange={(v) => setForm({ ...form, address: v })} error={errors.address} />
        <div className="grid grid-cols-2 gap-3">
          <Input label="City" value={form.city} onChange={(v) => setForm({ ...form, city: v })} error={errors.city} />
          <Input label="PIN Code" value={form.pin} onChange={(v) => setForm({ ...form, pin: v })} error={errors.pin} />
        </div>
        <div>
          <label className="text-sm font-medium">Payment Method</label>
          <select
            value={form.payment}
            onChange={(e) => setForm({ ...form, payment: e.target.value })}
            className="mt-1 w-full rounded-xl border px-3 py-2"
          >
            <option>COD</option>
            <option>UPI</option>
            <option>Card</option>
          </select>
        </div>
        <div className="flex gap-3">
          <button type="button" onClick={backToCart} className="rounded-xl border px-4 py-2">Back to Cart</button>
          <button type="submit" className="rounded-xl bg-pink-600 text-white px-4 py-2">Place Order</button>
        </div>
      </form>

      <div className="bg-white border rounded-2xl p-4 h-max">
        <h3 className="font-semibold mb-2">Order Summary</h3>
        <Row label="Subtotal" value={currencies.format(summary.subtotal)} />
        <Row label="Shipping" value={currencies.format(summary.shipping)} />
        <Row label="Tax (5%)" value={currencies.format(summary.tax)} />
        <div className="h-px bg-gray-200 my-2" />
        <Row label="Total" value={currencies.format(summary.total)} bold />
        <p className="text-xs text-gray-500 mt-3">This is a simulation. No real payment is processed.</p>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, error, type = "text" }) {
  return (
    <div>
      <label className="text-sm font-medium">{label}</label>
      <input
        className={`mt-1 w-full rounded-xl border px-3 py-2 ${error ? "border-red-500" : ""}`}
        value={value}
        type={type}
        onChange={(e) => onChange(e.target.value)}
      />
      {error && <p className="text-xs text-red-600 mt-1">{error}</p>}
    </div>
  );
}

// --- Success screen ---
function Success({ order, backHome }) {
  return (
    <div className="max-w-xl mx-auto px-4 py-10 text-center">
      <div className="text-5xl">🎉</div>
      <h2 className="mt-3 text-2xl font-bold">Order placed successfully!</h2>
      <p className="text-gray-600 mt-2">Thank you, {order.fullName}. We sent a confirmation to {order.email}.</p>
      <div className="mt-6 bg-white border rounded-2xl p-4 text-left">
        <Row label="Amount" value={currencies.format(order.amount)} />
        <Row label="Payment" value={order.payment} />
        <Row label="City" value={order.city} />
        <Row label="PIN" value={order.pin} />
      </div>
      <button onClick={backHome} className="mt-6 rounded-xl bg-pink-600 text-white px-5 py-2">
        Continue Shopping
      </button>
    </div>
  );
}

// --- App (single-file) ---
export default function App() {
  const [route, setRoute] = useState("home");
  const { state, dispatch, summary } = useCart();
  const [order, setOrder] = useState(null);

  const addToCart = (product, size) => dispatch({ type: "ADD", product, size });

  const go = (r) => setRoute(r);

  return (
    <div className="min-h-screen bg-gradient-to-b from-white to-pink-50">
      <Navbar onNav={go} cartCount={summary.count} />

      {route === "home" && <Shop addToCart={addToCart} />}

      {route === "cart" && (
        <CartPage
          entries={summary.entries}
          subtotal={summary.subtotal}
          shipping={summary.shipping}
          tax={summary.tax}
          total={summary.total}
          onInc={(key) => dispatch({ type: "INC", key })}
          onDec={(key) => dispatch({ type: "DEC", key })}
          onRemove={(key) => dispatch({ type: "REMOVE", key })}
          onCheckout={() => setRoute("checkout")}
        />
      )}

      {route === "checkout" && !order && (
        <Checkout
          summary={summary}
          backToCart={() => setRoute("cart")}
          onPlaceOrder={(o) => {
            setOrder(o);
            dispatch({ type: "CLEAR" });
            setRoute("success");
          }}
        />
      )}

      {route === "success" && order && <Success order={order} backHome={() => setRoute("home")} />}

      <footer className="max-w-6xl mx-auto px-4 py-10 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} PinkPeony. For demo use only.
      </footer>
    </div>
  );
}
