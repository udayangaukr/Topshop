import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  Search, MapPin, Star, ShieldCheck, ChevronDown, ChevronRight, ChevronLeft,
  Sun, Moon, Menu, X, SlidersHorizontal, Phone, MessageCircle, Globe, Clock,
  TrendingUp, Sparkles, Store, Tag, ArrowUpRight, Check, BadgeCheck, Navigation,
  Heart, EyeOff, Package, Award
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  MOCK DATA                                                           */
/* ------------------------------------------------------------------ */

const PROVINCES = {
  "Western": ["Colombo", "Gampaha", "Kalutara"],
  "Central": ["Kandy", "Matale", "Nuwara Eliya"],
  "Southern": ["Galle", "Matara", "Hambantota"],
};

const CATEGORIES = [
  { name: "Mobile Phones", icon: "📱" },
  { name: "Laptops", icon: "💻" },
  { name: "Audio", icon: "🎧" },
  { name: "Accessories", icon: "🔌" },
  { name: "TVs", icon: "📺" },
  { name: "Home Appliances", icon: "🧺" },
  { name: "Gaming", icon: "🎮" },
  { name: "Cameras", icon: "📷" },
];

const BRANDS = ["Baseus", "Apple", "Samsung", "Xiaomi", "Anker", "Sony", "JBL", "HP", "Dell", "Logitech"];

const SHOP_NAMES = [
  "Mega Mobile Colombo", "TechZone Kandy", "Digital Hub Galle", "SmartBuy Gampaha",
  "CityTronics Matara", "PhoneWorld Kalutara", "GadgetPoint Nuwara Eliya", "ByteStore Matale",
  "ElectroMart Hambantota", "PrimeTech Colombo",
];

function makeShops() {
  const provinces = Object.keys(PROVINCES);
  return SHOP_NAMES.map((name, i) => {
    const province = provinces[i % provinces.length];
    const district = PROVINCES[province][i % PROVINCES[province].length];
    return {
      id: `TOP${String(i + 1).padStart(6, "0")}`,
      name,
      province,
      district,
      city: district,
      rating: (3.8 + ((i * 0.17) % 1.2)).toFixed(1),
      reviews: 40 + i * 23,
      verified: i % 3 !== 2,
      featured: i % 4 === 0,
      phone: `077 ${100 + i}0 000`,
      whatsapp: `077 ${100 + i}0 000`,
      website: `${name.toLowerCase().replace(/\s+/g, "")}.lk`,
      hours: "9:00 AM – 8:00 PM",
      color: ["#1877F2", "#0B5FCC", "#3B82F6", "#2563EB", "#1D4ED8"][i % 5],
      description: "A trusted electronics retailer offering genuine products with warranty across mobile accessories, audio, and computing.",
    };
  });
}
const SHOPS = makeShops();

const PRODUCT_SEEDS = [
  { name: "USB-C Cable 1m", brand: "Baseus", cat: "Accessories", base: 1450 },
  { name: "iPhone 15 128GB", brand: "Apple", cat: "Mobile Phones", base: 289000 },
  { name: "Galaxy Buds FE", brand: "Samsung", cat: "Audio", base: 12900 },
  { name: "Redmi Note 13 Pro", brand: "Xiaomi", cat: "Mobile Phones", base: 68500 },
  { name: "PowerCore 10000mAh", brand: "Anker", cat: "Accessories", base: 6900 },
  { name: "WH-1000XM5 Headphones", brand: "Sony", cat: "Audio", base: 98000 },
  { name: "Flip 6 Bluetooth Speaker", brand: "JBL", cat: "Audio", base: 34900 },
  { name: "Pavilion 15 Laptop", brand: "HP", cat: "Laptops", base: 215000 },
  { name: "Inspiron 15 Laptop", brand: "Dell", cat: "Laptops", base: 198000 },
  { name: "MX Master 3S Mouse", brand: "Logitech", cat: "Accessories", base: 19500 },
  { name: "45W GaN Charger", brand: "Baseus", cat: "Accessories", base: 4200 },
  { name: "Galaxy Watch 6", brand: "Samsung", cat: "Accessories", base: 74500 },
];

function feeFor(price) {
  if (price <= 999) return 0.1;
  if (price <= 2499) return 0.5;
  if (price <= 4999) return 1.0;
  if (price <= 20000) return 2.5;
  return 5.0;
}

function makeProducts() {
  return PRODUCT_SEEDS.map((p, i) => {
    const listingCount = 3 + (i % 4);
    const shopIdxs = Array.from({ length: listingCount }, (_, k) => (i * 3 + k * 2) % SHOPS.length);
    const uniqueShopIdxs = [...new Set(shopIdxs)];
    const listings = uniqueShopIdxs.map((si, k) => {
      const variance = 1 + (((i + k) % 7) - 3) * 0.03;
      const price = Math.round((p.base * variance) / 10) * 10;
      return {
        shop: SHOPS[si],
        price,
        priceHidden: (i + k) % 9 === 0,
        available: (i + k) % 6 !== 5,
        updated: ["Today", "Yesterday", "2 days ago", "5 days ago"][(i + k) % 4],
      };
    }).sort((a, b) => (a.priceHidden ? 1 : 0) - (b.priceHidden ? 1 : 0) || a.price - b.price);
    return {
      id: i + 1,
      name: p.name,
      brand: p.brand,
      category: p.cat,
      color: ["#EFF6FF", "#E0E7FF", "#DBEAFE", "#F0F9FF"][i % 4],
      accent: SHOPS[i % SHOPS.length].color,
      lowPrice: listings.find((l) => !l.priceHidden)?.price ?? listings[0].price,
      listings,
      fee: feeFor(p.base),
      warranty: ["1 Year", "6 Months", "2 Years", "No Warranty"][i % 4],
      condition: "Brand New",
    };
  });
}
const PRODUCTS = makeProducts();

const nf = (n) => new Intl.NumberFormat("en-LK").format(n);

/* ------------------------------------------------------------------ */
/*  THEME                                                               */
/* ------------------------------------------------------------------ */

function useTheme(dark) {
  return useMemo(() => ({
    bg: dark ? "bg-[#0E1113]" : "bg-white",
    bgSoft: dark ? "bg-[#16191C]" : "bg-[#F0F2F5]",
    card: dark ? "bg-[#18191A] border-white/10" : "bg-white border-slate-200",
    cardHover: dark ? "hover:border-blue-500/40" : "hover:border-blue-300 hover:shadow-md",
    text: dark ? "text-slate-100" : "text-[#1c1e21]",
    textMuted: dark ? "text-slate-400" : "text-[#65676B]",
    border: dark ? "border-white/10" : "border-slate-200",
    nav: dark ? "bg-[#0E1113]/85 border-white/10" : "bg-white/85 border-slate-200",
    input: dark ? "bg-white/5 border-white/10 text-slate-100 placeholder:text-slate-500" : "bg-[#F0F2F5] border-transparent text-[#1c1e21] placeholder:text-[#65676B]",
    pill: dark ? "bg-white/5 border-white/10 text-slate-300" : "bg-blue-50 border-blue-100 text-[#1877F2]",
  }), [dark]);
}

const BLUE = "#1877F2";

/* ------------------------------------------------------------------ */
/*  SHARED                                                              */
/* ------------------------------------------------------------------ */

function Logo({ t }) {
  return (
    <div className="flex items-center gap-2 select-none">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center font-extrabold text-white text-base" style={{ background: BLUE }}>T</div>
      <span className={`text-xl font-extrabold tracking-tight ${t.text}`}>TOP<span style={{ color: BLUE }}>SHOP</span></span>
    </div>
  );
}

/* Signature device: every shop carries its TOP###### ID rendered in a
   monospace "tracking code" chip — the same visual grammar as a
   verified courier or boarding pass, reinforcing that this is a
   directory of real, trackable shops rather than a storefront. */
function ShopIdChip({ id, verified, t }) {
  return (
    <span className={`inline-flex items-center gap-1 font-mono text-[10px] px-2 py-0.5 rounded border ${verified ? "border-blue-300 text-blue-700 bg-blue-50" : `${t.border} ${t.textMuted}`}`}>
      {verified && <BadgeCheck size={10} />} {id}
    </span>
  );
}

function StarRow({ rating, size = 12 }) {
  const r = parseFloat(rating);
  return (
    <span className="flex items-center gap-0.5">
      <Star size={size} className="text-amber-400 fill-amber-400" />
      <span className="text-xs font-semibold">{rating}</span>
    </span>
  );
}

function CategoryTile({ c, t, onClick }) {
  return (
    <button onClick={onClick} className={`flex flex-col items-center gap-2 p-4 rounded-2xl border ${t.card} ${t.cardHover} transition-all duration-200 hover:-translate-y-0.5`}>
      <span className="text-2xl">{c.icon}</span>
      <span className={`text-xs font-medium ${t.text}`}>{c.name}</span>
    </button>
  );
}

function ProductCard({ p, t, onOpen }) {
  const cheapest = p.listings[0];
  return (
    <button onClick={() => onOpen(p)} className={`text-left rounded-2xl border ${t.card} ${t.cardHover} overflow-hidden transition-all duration-200 hover:-translate-y-0.5 w-full`}>
      <div className="h-32 flex items-center justify-center relative" style={{ background: p.color }}>
        <Package size={34} style={{ color: p.accent }} strokeWidth={1.5} />
        <span className="absolute top-2 left-2 text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/90 text-slate-700">{p.category}</span>
      </div>
      <div className="p-3.5">
        <p className={`text-xs ${t.textMuted}`}>{p.brand}</p>
        <p className={`text-sm font-semibold ${t.text} line-clamp-1 mt-0.5`}>{p.name}</p>
        {cheapest.priceHidden ? (
          <p className="text-sm font-bold mt-1.5" style={{ color: BLUE }}>View Shop Details</p>
        ) : (
          <p className={`text-base font-extrabold mt-1.5 ${t.text}`}>Rs. {nf(cheapest.price)}</p>
        )}
        <div className={`flex items-center justify-between mt-2 text-[11px] ${t.textMuted}`}>
          <span>{p.listings.length} shop{p.listings.length > 1 ? "s" : ""} compared</span>
          <span className="flex items-center gap-1 font-medium" style={{ color: BLUE }}>Compare <ArrowUpRight size={11} /></span>
        </div>
      </div>
    </button>
  );
}

function Rail({ title, icon, t, children }) {
  const ref = useRef(null);
  return (
    <section className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          {icon}
          <h2 className={`text-lg sm:text-xl font-bold ${t.text}`}>{title}</h2>
        </div>
        <div className="hidden sm:flex gap-2">
          <button onClick={() => ref.current?.scrollBy({ left: -640, behavior: "smooth" })} className={`p-2 rounded-full border ${t.border} ${t.text}`}><ChevronLeft size={15} /></button>
          <button onClick={() => ref.current?.scrollBy({ left: 640, behavior: "smooth" })} className={`p-2 rounded-full border ${t.border} ${t.text}`}><ChevronRight size={15} /></button>
        </div>
      </div>
      <div ref={ref} className="flex gap-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/*  LOGIN MENU (UI-only demo)                                          */
/* ------------------------------------------------------------------ */

function LoginMenu({ t, open, setOpen }) {
  const [tab, setTab] = useState("customer");
  const tabs = [
    { id: "customer", label: "Customer" },
    { id: "shop", label: "Shop Owner" },
    { id: "admin", label: "Super Admin" },
  ];
  if (!open) return null;
  return (
    <div className="absolute inset-0 z-50 flex items-start sm:items-center justify-center bg-black/40 px-4 pt-20 sm:pt-0" onClick={() => setOpen(false)}>
      <div onClick={(e) => e.stopPropagation()} className={`w-full max-w-sm rounded-2xl border ${t.card} p-5 shadow-2xl`}>
        <div className="flex items-center justify-between mb-4">
          <p className={`font-bold ${t.text}`}>Log in to TOP SHOP</p>
          <button onClick={() => setOpen(false)}><X size={18} className={t.text} /></button>
        </div>
        <div className={`flex rounded-full p-1 ${t.bgSoft} mb-4`}>
          {tabs.map((tb) => (
            <button key={tb.id} onClick={() => setTab(tb.id)} className={`flex-1 text-xs font-medium py-2 rounded-full transition-colors ${tab === tb.id ? "text-white" : t.textMuted}`} style={tab === tb.id ? { background: BLUE } : {}}>
              {tb.label}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          <input placeholder="Email address" className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none ${t.input}`} />
          <input placeholder="Password" type="password" className={`w-full px-4 py-2.5 rounded-lg border text-sm outline-none ${t.input}`} />
          <button className="w-full text-white py-2.5 rounded-lg font-medium text-sm" style={{ background: BLUE }}>
            {tab === "customer" ? "Log In" : tab === "shop" ? "Log In to Shop Dashboard" : "Log In to Admin Panel"}
          </button>
          {tab === "customer" && <p className={`text-center text-xs ${t.textMuted}`}>New here? <span style={{ color: BLUE }} className="font-medium">Register</span></p>}
          {tab === "shop" && <p className={`text-center text-xs ${t.textMuted}`}>Own a shop? <span style={{ color: BLUE }} className="font-medium">Register your shop</span></p>}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  NAV + SEARCH                                                       */
/* ------------------------------------------------------------------ */

function NavBar({ t, dark, setDark, query, setQuery, onSearch, onHome, mobileOpen, setMobileOpen, setLoginOpen }) {
  const [suggest, setSuggest] = useState([]);
  const suggestions = useMemo(() => {
    if (!query.trim()) return [];
    const q = query.toLowerCase();
    return PRODUCTS.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q)).slice(0, 6);
  }, [query]);

  return (
    <header className={`sticky top-0 z-40 backdrop-blur-md border-b ${t.nav}`}>
      <div className="max-w-7xl mx-auto px-4 sm:px-8 h-16 flex items-center gap-3">
        <button onClick={onHome}><Logo t={t} /></button>

        <div className="flex-1 relative max-w-xl mx-2 sm:mx-6">
          <div className={`flex items-center gap-2 px-4 py-2.5 rounded-full ${t.input}`}>
            <Search size={16} className={t.textMuted} />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && onSearch(query)}
              placeholder="Search for a product, e.g. iPhone charger"
              className="bg-transparent outline-none text-sm w-full"
            />
          </div>
          {suggestions.length > 0 && (
            <div className={`absolute top-full mt-2 left-0 right-0 rounded-xl border ${t.card} shadow-xl overflow-hidden`}>
              {suggestions.map((s) => (
                <button key={s.id} onClick={() => onSearch(s.name)} className={`w-full text-left px-4 py-2.5 text-sm flex items-center gap-2 hover:bg-blue-50 ${t.text}`}>
                  <Search size={13} className={t.textMuted} />
                  <span>{s.name}</span>
                  <span className={`ml-auto text-xs ${t.textMuted}`}>{s.brand}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <button onClick={() => setDark(!dark)} className={`hidden sm:flex p-2 rounded-full border ${t.border} ${t.text}`}>
          {dark ? <Sun size={16} /> : <Moon size={16} />}
        </button>
        <button onClick={() => setLoginOpen(true)} className={`hidden sm:block text-sm px-3.5 py-2 rounded-full font-medium ${t.text} border ${t.border}`}>Log In</button>
        <button onClick={() => setLoginOpen(true)} className="hidden sm:block text-sm px-4 py-2 rounded-full text-white font-medium" style={{ background: BLUE }}>Register</button>

        <button className={`sm:hidden p-2 ${t.text}`} onClick={() => setMobileOpen(!mobileOpen)}>{mobileOpen ? <X size={20} /> : <Menu size={20} />}</button>
      </div>
      {mobileOpen && (
        <div className={`sm:hidden border-t ${t.border} px-4 py-3 flex gap-2`}>
          <button onClick={() => setDark(!dark)} className={`flex-1 py-2 rounded-full border ${t.border} ${t.text} text-sm`}>{dark ? "Light Mode" : "Dark Mode"}</button>
          <button onClick={() => setLoginOpen(true)} className="flex-1 py-2 rounded-full text-white text-sm font-medium" style={{ background: BLUE }}>Log In</button>
        </div>
      )}
    </header>
  );
}

/* ------------------------------------------------------------------ */
/*  HOME PAGE                                                           */
/* ------------------------------------------------------------------ */

function Hero({ t, dark, onSearch }) {
  const slides = [
    { title: "Compare prices across 1,200+ shops island-wide", tag: "Find the best deal, instantly" },
    { title: "Genuine products, verified sellers", tag: "Look for the verified badge" },
    { title: "New listings added every day", tag: "Never overpay again" },
  ];
  const [idx, setIdx] = useState(0);
  useEffect(() => { const id = setInterval(() => setIdx((i) => (i + 1) % slides.length), 4500); return () => clearInterval(id); }, []);
  const [local, setLocal] = useState("");

  return (
    <section className="relative overflow-hidden" style={{ background: dark ? "linear-gradient(180deg,#0E1113,#0E1113)" : "linear-gradient(180deg,#EAF2FF,#F0F2F5)" }}>
      <div className="max-w-7xl mx-auto px-5 sm:px-8 pt-12 pb-10 text-center">
        <div className={`inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-full ${t.pill} mb-5`}>
          <Sparkles size={13} /> Sri Lanka's largest product discovery platform
        </div>
        <h1 className={`text-3xl sm:text-5xl font-extrabold leading-tight ${t.text} max-w-3xl mx-auto transition-all duration-500`}>
          {slides[idx].title}
        </h1>
        <p className={`mt-3 text-sm sm:text-base ${t.textMuted}`}>{slides[idx].tag} — search, compare, then choose where to buy.</p>

        <div className={`mt-8 max-w-2xl mx-auto rounded-2xl border ${t.card} p-2 flex flex-col sm:flex-row gap-2 shadow-lg`}>
          <div className={`flex items-center gap-2 px-4 py-3 rounded-xl flex-1 ${t.input}`}>
            <Search size={16} className={t.textMuted} />
            <input value={local} onChange={(e) => setLocal(e.target.value)} onKeyDown={(e) => e.key === "Enter" && onSearch(local)} placeholder="What are you looking for?" className="bg-transparent outline-none text-sm w-full" />
          </div>
          <button onClick={() => onSearch(local)} className="text-white font-medium px-6 py-3 rounded-xl" style={{ background: BLUE }}>Search</button>
        </div>

        <div className="flex flex-wrap justify-center gap-2 mt-4">
          {["iPhone Charger", "Baseus Cable", "Bluetooth Speaker", "Laptop", "Galaxy Watch"].map((s) => (
            <button key={s} onClick={() => onSearch(s)} className={`text-xs px-3 py-1.5 rounded-full border ${t.border} ${t.textMuted} hover:border-blue-400`}>{s}</button>
          ))}
        </div>

        <div className="flex justify-center gap-2 mt-6">
          {slides.map((_, i) => <button key={i} onClick={() => setIdx(i)} className={`h-1.5 rounded-full transition-all ${i === idx ? "w-7" : "w-2"}`} style={{ background: i === idx ? BLUE : `${BLUE}33` }} />)}
        </div>
      </div>
    </section>
  );
}

function FeaturedShops({ t, onOpenShop }) {
  const shops = SHOPS.filter((s) => s.featured);
  return (
    <Rail title="Featured Shops" icon={<Award size={18} style={{ color: BLUE }} />} t={t}>
      {shops.map((s) => (
        <button key={s.id} onClick={() => onOpenShop(s)} className={`text-left shrink-0 w-64 rounded-2xl border ${t.card} ${t.cardHover} p-4 transition-all duration-200 hover:-translate-y-0.5`}>
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl flex items-center justify-center text-white font-bold" style={{ background: s.color }}>{s.name[0]}</div>
            <div className="min-w-0">
              <p className={`text-sm font-semibold ${t.text} truncate`}>{s.name}</p>
              <p className={`text-xs ${t.textMuted}`}>{s.city}, {s.province}</p>
            </div>
          </div>
          <div className="flex items-center justify-between mt-3">
            <StarRow rating={s.rating} />
            <ShopIdChip id={s.id} verified={s.verified} t={t} />
          </div>
        </button>
      ))}
    </Rail>
  );
}

function HomePage({ t, dark, onSearch, onOpenProduct, onOpenShop }) {
  return (
    <>
      <Hero t={t} dark={dark} onSearch={onSearch} />

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
        <h2 className={`text-lg sm:text-xl font-bold ${t.text} mb-4`}>Popular Categories</h2>
        <div className="grid grid-cols-4 sm:grid-cols-8 gap-3">
          {CATEGORIES.map((c) => <CategoryTile key={c.name} c={c} t={t} onClick={() => onSearch(c.name)} />)}
        </div>
      </section>

      <Rail title="Trending Products" icon={<TrendingUp size={18} style={{ color: BLUE }} />} t={t}>
        {PRODUCTS.slice().sort((a, b) => b.listings.length - a.listings.length).map((p) => (
          <div key={p.id} className="w-52 shrink-0"><ProductCard p={p} t={t} onOpen={onOpenProduct} /></div>
        ))}
      </Rail>

      <div className={`${t.bgSoft} border-y ${t.border}`}>
        <Rail title="Popular Brands" icon={<Tag size={18} style={{ color: BLUE }} />} t={t}>
          {BRANDS.map((b) => (
            <button key={b} onClick={() => onSearch(b)} className={`shrink-0 w-36 h-20 rounded-2xl border ${t.card} ${t.cardHover} flex items-center justify-center font-bold ${t.text}`}>{b}</button>
          ))}
        </Rail>
      </div>

      <FeaturedShops t={t} onOpenShop={onOpenShop} />

      <Rail title="Latest Products" icon={<Sparkles size={18} style={{ color: BLUE }} />} t={t}>
        {[...PRODUCTS].reverse().map((p) => (
          <div key={p.id} className="w-52 shrink-0"><ProductCard p={p} t={t} onOpen={onOpenProduct} /></div>
        ))}
      </Rail>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10">
        <div className="rounded-3xl p-8 sm:p-12 text-center text-white relative overflow-hidden" style={{ background: `linear-gradient(120deg, ${BLUE}, #0B5FCC)` }}>
          <div className="absolute -top-10 -right-10 w-56 h-56 rounded-full bg-white/10 blur-3xl" />
          <Store className="mx-auto mb-3" size={26} />
          <h2 className="text-2xl font-extrabold">Own a shop? Get discovered.</h2>
          <p className="text-blue-100 text-sm mt-2 max-w-md mx-auto">List your products, get a verified Shop ID, and reach thousands of customers comparing prices right now.</p>
          <button className="mt-5 bg-white font-semibold px-6 py-2.5 rounded-full text-sm" style={{ color: BLUE }}>Register Your Shop</button>
        </div>
      </section>
    </>
  );
}

/* ------------------------------------------------------------------ */
/*  SEARCH RESULTS + FILTERS                                            */
/* ------------------------------------------------------------------ */

function FilterSection({ title, t, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className={`border-b ${t.border} py-4`}>
      <button onClick={() => setOpen(!open)} className={`flex items-center justify-between w-full text-sm font-semibold ${t.text}`}>
        {title} <ChevronDown size={15} className={`transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

function Checkbox({ label, checked, onChange, t, count }) {
  return (
    <label className="flex items-center gap-2 text-sm cursor-pointer">
      <input type="checkbox" checked={checked} onChange={onChange} className="accent-blue-600 w-3.5 h-3.5" />
      <span className={t.text}>{label}</span>
      {count != null && <span className={`ml-auto text-xs ${t.textMuted}`}>{count}</span>}
    </label>
  );
}

function FilterPanel({ t, filters, setFilters }) {
  const toggle = (key, val) => setFilters((f) => ({ ...f, [key]: f[key].includes(val) ? f[key].filter((v) => v !== val) : [...f[key], val] }));
  return (
    <div className={`rounded-2xl border ${t.card} p-4`}>
      <div className="flex items-center gap-2 mb-1">
        <SlidersHorizontal size={15} style={{ color: BLUE }} />
        <p className={`text-sm font-bold ${t.text}`}>Filters</p>
      </div>
      <FilterSection title="Brand" t={t}>
        {BRANDS.slice(0, 6).map((b) => <Checkbox key={b} label={b} t={t} checked={filters.brand.includes(b)} onChange={() => toggle("brand", b)} />)}
      </FilterSection>
      <FilterSection title="Category" t={t}>
        {CATEGORIES.slice(0, 6).map((c) => <Checkbox key={c.name} label={c.name} t={t} checked={filters.category.includes(c.name)} onChange={() => toggle("category", c.name)} />)}
      </FilterSection>
      <FilterSection title="Availability" t={t}>
        <Checkbox label="In Stock Only" t={t} checked={filters.inStock} onChange={() => setFilters((f) => ({ ...f, inStock: !f.inStock }))} />
      </FilterSection>
      <FilterSection title="Shop Rating" t={t} defaultOpen={false}>
        {[4.5, 4.0, 3.5].map((r) => (
          <label key={r} className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="radio" name="rating" checked={filters.minRating === r} onChange={() => setFilters((f) => ({ ...f, minRating: r }))} className="accent-blue-600" />
            <StarRow rating={r.toFixed(1)} /> <span className={t.textMuted}>& up</span>
          </label>
        ))}
      </FilterSection>
      <FilterSection title="Location" t={t} defaultOpen={false}>
        <select className={`w-full text-sm px-3 py-2 rounded-lg border ${t.input}`} value={filters.province} onChange={(e) => setFilters((f) => ({ ...f, province: e.target.value, district: "" }))}>
          <option value="">All Provinces</option>
          {Object.keys(PROVINCES).map((p) => <option key={p} value={p}>{p}</option>)}
        </select>
        {filters.province && (
          <select className={`w-full text-sm px-3 py-2 rounded-lg border ${t.input} mt-2`} value={filters.district} onChange={(e) => setFilters((f) => ({ ...f, district: e.target.value }))}>
            <option value="">All Districts</option>
            {PROVINCES[filters.province].map((d) => <option key={d} value={d}>{d}</option>)}
          </select>
        )}
      </FilterSection>
      <FilterSection title="Condition" t={t} defaultOpen={false}>
        {["Brand New", "Used", "Refurbished"].map((c) => <Checkbox key={c} label={c} t={t} checked={filters.condition.includes(c)} onChange={() => toggle("condition", c)} />)}
      </FilterSection>
    </div>
  );
}

function PriceLadder({ p, t, onOpenShop }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? p.listings : p.listings.slice(0, 3);
  const min = p.listings.filter((l) => !l.priceHidden)[0]?.price ?? p.lowPrice;
  const max = Math.max(...p.listings.filter((l) => !l.priceHidden).map((l) => l.price), min);
  return (
    <div className={`mt-3 pt-3 border-t ${t.border} space-y-2`}>
      {visible.map((l, i) => {
        const pct = l.priceHidden ? 100 : max === min ? 0 : ((l.price - min) / (max - min)) * 100;
        return (
          <button key={i} onClick={() => onOpenShop(l.shop)} className="w-full flex items-center gap-3 group">
            <span className={`text-xs w-5 shrink-0 font-semibold ${i === 0 ? "" : t.textMuted}`} style={i === 0 ? { color: BLUE } : {}}>#{i + 1}</span>
            <div className="flex-1 min-w-0 text-left">
              <div className="flex items-center gap-1.5">
                <span className={`text-xs font-medium truncate ${t.text} group-hover:underline`}>{l.shop.name}</span>
                {l.shop.verified && <BadgeCheck size={11} className="text-blue-500 shrink-0" />}
              </div>
              <div className={`h-1.5 rounded-full ${t.bgSoft} mt-1 overflow-hidden`}>
                <div className="h-full rounded-full" style={{ width: `${100 - pct * 0.7}%`, background: i === 0 ? BLUE : `${BLUE}55` }} />
              </div>
            </div>
            <div className="text-right shrink-0">
              {l.priceHidden ? (
                <span className="text-xs font-semibold flex items-center gap-1" style={{ color: BLUE }}><EyeOff size={11} /> Hidden</span>
              ) : (
                <span className={`text-sm font-bold ${t.text}`}>Rs. {nf(l.price)}</span>
              )}
              <p className={`text-[10px] ${l.available ? "text-emerald-500" : "text-red-400"}`}>{l.available ? "In Stock" : "Out of Stock"}</p>
            </div>
          </button>
        );
      })}
      {p.listings.length > 3 && (
        <button onClick={() => setShowAll(!showAll)} className="text-xs font-medium" style={{ color: BLUE }}>
          {showAll ? "Show less" : `+${p.listings.length - 3} more shops`}
        </button>
      )}
    </div>
  );
}

function SearchResults({ t, query, onOpenShop }) {
  const [filters, setFilters] = useState({ brand: [], category: [], condition: [], inStock: false, minRating: null, province: "", district: "" });
  const results = useMemo(() => {
    let list = PRODUCTS;
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter((p) => p.name.toLowerCase().includes(q) || p.brand.toLowerCase().includes(q) || p.category.toLowerCase().includes(q));
    }
    if (filters.brand.length) list = list.filter((p) => filters.brand.includes(p.brand));
    if (filters.category.length) list = list.filter((p) => filters.category.includes(p.category));
    if (filters.condition.length) list = list.filter((p) => filters.condition.includes(p.condition));
    list = list.map((p) => {
      let listings = p.listings;
      if (filters.inStock) listings = listings.filter((l) => l.available);
      if (filters.minRating) listings = listings.filter((l) => parseFloat(l.shop.rating) >= filters.minRating);
      if (filters.province) listings = listings.filter((l) => l.shop.province === filters.province);
      if (filters.district) listings = listings.filter((l) => l.shop.district === filters.district);
      return { ...p, listings };
    }).filter((p) => p.listings.length > 0);
    return list.sort((a, b) => a.lowPrice - b.lowPrice);
  }, [query, filters]);

  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
      <p className={`text-sm ${t.textMuted} mb-1`}>{results.length} result{results.length !== 1 ? "s" : ""} for</p>
      <h1 className={`text-2xl font-extrabold ${t.text} mb-6`}>"{query || "All Products"}"</h1>

      <div className="grid lg:grid-cols-[260px_1fr] gap-6">
        <div className="hidden lg:block"><FilterPanel t={t} filters={filters} setFilters={setFilters} /></div>

        <div className="space-y-4">
          {results.length === 0 && <p className={t.textMuted}>No products matched your filters. Try clearing some.</p>}
          {results.map((p) => (
            <div key={p.id} className={`rounded-2xl border ${t.card} ${t.cardHover} p-4 transition-colors`}>
              <div className="flex gap-4">
                <div className="w-20 h-20 rounded-xl flex items-center justify-center shrink-0" style={{ background: p.color }}>
                  <Package size={26} style={{ color: p.accent }} strokeWidth={1.5} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className={`text-xs ${t.textMuted}`}>{p.brand} · {p.category}</p>
                      <p className={`font-semibold ${t.text}`}>{p.name}</p>
                    </div>
                    <button className={`p-1.5 rounded-full border ${t.border} ${t.textMuted} hover:text-red-500 hover:border-red-300 shrink-0`}><Heart size={14} /></button>
                  </div>
                  <div className={`flex items-center gap-3 mt-1 text-xs ${t.textMuted}`}>
                    <span>Warranty: {p.warranty}</span>
                    <span>·</span>
                    <span>{p.condition}</span>
                    <span>·</span>
                    <span>Listing fee Rs. {p.fee.toFixed(2)}/yr</span>
                  </div>
                  <p className={`text-lg font-extrabold mt-1`} style={{ color: BLUE }}>
                    {p.listings[0].priceHidden ? "View Shop for Price" : `From Rs. ${nf(p.listings[0].price)}`}
                  </p>
                </div>
              </div>
              <PriceLadder p={p} t={t} onOpenShop={onOpenShop} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  SHOP DETAIL                                                        */
/* ------------------------------------------------------------------ */

function ShopPage({ shop, t, onBack, onOpenProduct }) {
  const shopProducts = PRODUCTS.filter((p) => p.listings.some((l) => l.shop.id === shop.id));
  return (
    <div className="max-w-7xl mx-auto px-5 sm:px-8 py-8">
      <button onClick={onBack} className={`flex items-center gap-1.5 text-sm ${t.textMuted} hover:text-blue-600 mb-6`}><ChevronLeft size={15} /> Back to results</button>

      <div className={`rounded-2xl border ${t.card} p-6`}>
        <div className="flex flex-col sm:flex-row gap-5">
          <div className="w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-extrabold shrink-0" style={{ background: shop.color }}>{shop.name[0]}</div>
          <div className="flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className={`text-xl font-extrabold ${t.text}`}>{shop.name}</h1>
              {shop.verified && <span className="flex items-center gap-1 text-xs font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full"><ShieldCheck size={12} /> Verified</span>}
              {shop.featured && <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full">Featured</span>}
            </div>
            <div className="flex items-center gap-3 mt-1.5">
              <StarRow rating={shop.rating} size={14} />
              <span className={`text-xs ${t.textMuted}`}>({shop.reviews} reviews)</span>
              <ShopIdChip id={shop.id} verified={shop.verified} t={t} />
            </div>
            <p className={`text-sm ${t.textMuted} mt-3 max-w-xl`}>{shop.description}</p>

            <div className={`grid sm:grid-cols-2 gap-3 mt-4 text-sm ${t.text}`}>
              <div className="flex items-center gap-2"><MapPin size={14} style={{ color: BLUE }} /> {shop.city}, {shop.district}, {shop.province}</div>
              <div className="flex items-center gap-2"><Clock size={14} style={{ color: BLUE }} /> {shop.hours}</div>
              <div className="flex items-center gap-2"><Phone size={14} style={{ color: BLUE }} /> {shop.phone}</div>
              <div className="flex items-center gap-2"><MessageCircle size={14} style={{ color: BLUE }} /> WhatsApp: {shop.whatsapp}</div>
              <div className="flex items-center gap-2"><Globe size={14} style={{ color: BLUE }} /> {shop.website}</div>
              <div className="flex items-center gap-2"><Navigation size={14} style={{ color: BLUE }} /> View on Google Maps</div>
            </div>

            <div className="flex gap-2 mt-5">
              <button className="flex items-center gap-2 text-white text-sm font-medium px-4 py-2.5 rounded-full" style={{ background: BLUE }}><Phone size={14} /> Call Shop</button>
              <button className={`flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-full border ${t.border} ${t.text}`}><MessageCircle size={14} /> WhatsApp</button>
              <button className={`flex items-center gap-2 text-sm font-medium px-4 py-2.5 rounded-full border ${t.border} ${t.text}`}><Star size={14} /> Rate Shop</button>
            </div>
          </div>
        </div>
      </div>

      <h2 className={`text-lg font-bold ${t.text} mt-8 mb-4`}>Products from {shop.name} <span className={`text-sm font-normal ${t.textMuted}`}>({shopProducts.length})</span></h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {shopProducts.map((p) => <ProductCard key={p.id} p={p} t={t} onOpen={onOpenProduct} />)}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  PRODUCT DETAIL (compare view)                                      */
/* ------------------------------------------------------------------ */

function ProductPage({ product, t, onBack, onOpenShop }) {
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-8 py-8">
      <button onClick={onBack} className={`flex items-center gap-1.5 text-sm ${t.textMuted} hover:text-blue-600 mb-6`}><ChevronLeft size={15} /> Back</button>
      <div className="grid sm:grid-cols-[220px_1fr] gap-6">
        <div className="h-52 rounded-2xl flex items-center justify-center" style={{ background: product.color }}>
          <Package size={54} style={{ color: product.accent }} strokeWidth={1.3} />
        </div>
        <div>
          <p className={`text-sm ${t.textMuted}`}>{product.brand} · {product.category}</p>
          <h1 className={`text-2xl font-extrabold ${t.text}`}>{product.name}</h1>
          <div className={`flex flex-wrap gap-3 mt-2 text-xs ${t.textMuted}`}>
            <span>Warranty: {product.warranty}</span><span>·</span><span>{product.condition}</span>
          </div>
          <p className={`text-sm font-semibold mt-3 ${t.text}`}>Comparing {product.listings.length} shops — sorted by lowest price</p>
        </div>
      </div>

      <div className={`mt-6 rounded-2xl border ${t.card} divide-y ${t.border}`}>
        {product.listings.map((l, i) => (
          <button key={i} onClick={() => onOpenShop(l.shop)} className="w-full flex items-center gap-4 p-4 text-left hover:bg-blue-50/40 transition-colors">
            <span className={`text-sm font-bold w-6 ${i === 0 ? "" : t.textMuted}`} style={i === 0 ? { color: BLUE } : {}}>#{i + 1}</span>
            <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold shrink-0" style={{ background: l.shop.color }}>{l.shop.name[0]}</div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <p className={`text-sm font-semibold ${t.text} truncate`}>{l.shop.name}</p>
                {l.shop.verified && <BadgeCheck size={13} className="text-blue-500 shrink-0" />}
                {i === 0 && !l.priceHidden && <span className="text-[10px] font-semibold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded-full">Best Price</span>}
              </div>
              <p className={`text-xs ${t.textMuted}`}>{l.shop.city}, {l.shop.district} · updated {l.updated}</p>
            </div>
            <div className="text-right shrink-0">
              {l.priceHidden ? (
                <span className="text-sm font-semibold flex items-center gap-1" style={{ color: BLUE }}><EyeOff size={12} /> View Shop Details</span>
              ) : (
                <span className={`text-base font-extrabold ${t.text}`}>Rs. {nf(l.price)}</span>
              )}
              <p className={`text-[11px] ${l.available ? "text-emerald-500" : "text-red-400"}`}>{l.available ? "In Stock" : "Out of Stock"}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  APP                                                                 */
/* ------------------------------------------------------------------ */

export default function TopShop() {
  const [dark, setDark] = useState(false);
  const [view, setView] = useState("home");
  const [query, setQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [selectedShop, setSelectedShop] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  const t = useTheme(dark);

  const search = (q) => { setQuery(q); setActiveQuery(q); setView("search"); window.scrollTo(0, 0); };
  const openShop = (shop) => { setSelectedShop(shop); setView("shop"); window.scrollTo(0, 0); };
  const openProduct = (p) => { setSelectedProduct(p); setView("product"); window.scrollTo(0, 0); };
  const goHome = () => { setView("home"); setQuery(""); window.scrollTo(0, 0); };

  return (
    <div className={`min-h-screen relative ${t.bg} ${t.text} transition-colors duration-300`} style={{ fontFamily: "'Segoe UI', Inter, system-ui, sans-serif" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&display=swap');
        * { font-family: Inter, system-ui, sans-serif; }
        ::-webkit-scrollbar { width: 8px; height: 8px; }
        ::-webkit-scrollbar-thumb { background: rgba(24,119,242,0.25); border-radius: 8px; }
        .line-clamp-1 { display: -webkit-box; -webkit-line-clamp: 1; -webkit-box-orient: vertical; overflow: hidden; }
      `}</style>

      <LoginMenu t={t} open={loginOpen} setOpen={setLoginOpen} />

      <NavBar t={t} dark={dark} setDark={setDark} query={query} setQuery={setQuery} onSearch={search} onHome={goHome} mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} setLoginOpen={setLoginOpen} />

      {view === "home" && <HomePage t={t} dark={dark} onSearch={search} onOpenProduct={openProduct} onOpenShop={openShop} />}
      {view === "search" && <SearchResults t={t} query={activeQuery} onOpenShop={openShop} />}
      {view === "shop" && selectedShop && <ShopPage shop={selectedShop} t={t} onBack={() => setView("search")} onOpenProduct={openProduct} />}
      {view === "product" && selectedProduct && <ProductPage product={selectedProduct} t={t} onBack={() => setView("search")} onOpenShop={openShop} />}

      <footer className={`border-t ${t.border} ${t.bgSoft} mt-6`}>
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-10 grid sm:grid-cols-4 gap-8">
          <div className="sm:col-span-2"><Logo t={t} /><p className={`text-sm ${t.textMuted} mt-3 max-w-xs`}>Sri Lanka's largest product discovery platform. Compare prices, find shops, buy with confidence.</p></div>
          <div><p className={`text-sm font-bold ${t.text} mb-2`}>For Customers</p><ul className={`space-y-1.5 text-sm ${t.textMuted}`}><li>Search Products</li><li>Compare Prices</li><li>Rate Shops</li></ul></div>
          <div><p className={`text-sm font-bold ${t.text} mb-2`}>For Businesses</p><ul className={`space-y-1.5 text-sm ${t.textMuted}`}><li>Register Your Shop</li><li>Shop Dashboard</li><li>Pricing</li></ul></div>
        </div>
        <div className={`border-t ${t.border} py-4 text-center text-xs ${t.textMuted}`}>© 2026 TOP SHOP. Not an e-commerce platform — a product discovery service.</div>
      </footer>
    </div>
  );
}
