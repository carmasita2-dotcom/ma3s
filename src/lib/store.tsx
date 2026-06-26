import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { Lang } from "./i18n";

export type User = { username: string; isAdmin: boolean };
export type Category = { id: string; name: string };
export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  categoryId: string;
  image?: string;
  isSpecial?: boolean;
  discountPrice?: number;
};
export type CartItem = { productId: string; quantity: number };
export type Order = {
  id: string;
  username: string;
  items: { name: string; quantity: number; price: number }[];
  total: number;
  customerName: string;
  phone: string;
  address: string;
  location?: { lat: number; lng: number };
  paymentMethod: "whatsapp" | "phone" | "instapay";
  paymentProof?: string;
  createdAt: number;
};

export type Settings = {
  whatsapp: string;
  phone: string;
  instapayLink: string;
  instapayQrUrl: string;
};

export type Theme = "light" | "dark";

type StoreState = {
  user: User | null;
  users: { username: string; password: string }[];
  categories: Category[];
  products: Product[];
  cart: CartItem[];
  orders: Order[];
  lang: Lang;
  theme: Theme;
  settings: Settings;
};

type StoreContextType = StoreState & {
  login: (u: string, p: string) => string | null;
  register: (u: string, p: string) => string | null;
  logout: () => void;
  addCategory: (name: string) => void;
  deleteCategory: (id: string) => void;
  addProduct: (p: Omit<Product, "id">) => void;
  updateProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  addToCart: (id: string) => void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, q: number) => void;
  clearCart: () => void;
  placeOrder: (o: Omit<Order, "id" | "createdAt" | "username">) => Order;
  setLang: (l: Lang) => void;
  setTheme: (t: Theme) => void;
  updateSettings: (s: Partial<Settings>) => void;
};

const KEY = "lilos-kitchen-v2";

const defaultSettings: Settings = {
  whatsapp: "01100070615",
  phone: "01100070615",
  instapayLink: "https://ipn.eg/S/maimradwan/instapay/48YQv2",
  instapayQrUrl: "",
};

const seed: StoreState = {
  user: null,
  users: [{ username: "Owner", password: "Owner123" }],
  categories: [
    { id: "c1", name: "محشي" },
    { id: "c2", name: "أكلات رئيسية" },
    { id: "c3", name: "حلويات" },
    { id: "c4", name: "مقبلات" },
  ],
  products: [
    {
      id: "p1",
      name: "محشي ورق عنب",
      description: "ورق عنب ملفوف باليد ومحشي أرز وخضرة طازة.",
      price: 180,
      categoryId: "c1",
      isSpecial: true,
      discountPrice: 150,
    },
    {
      id: "p2",
      name: "ملوخية بالفراخ",
      description: "ملوخية ناعمة بالثوم والكزبرة وقطع فراخ.",
      price: 140,
      categoryId: "c2",
    },
    {
      id: "p3",
      name: "أم علي",
      description: "أم علي ساخنة بالمكسرات والقشطة.",
      price: 90,
      categoryId: "c3",
    },
    {
      id: "p4",
      name: "محشي كرنب",
      description: "ورق كرنب طري في صلصة طماطم لذيذة.",
      price: 160,
      categoryId: "c1",
      isSpecial: true,
      discountPrice: 130,
    },
  ],
  cart: [],
  orders: [],
  lang: "ar",
  theme: "light",
  settings: defaultSettings,
};

function load(): StoreState {
  if (typeof window === "undefined") return seed;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return seed;
    const parsed = JSON.parse(raw);
    return {
      ...seed,
      ...parsed,
      user: parsed.user ?? null,
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
      lang: parsed.lang ?? "ar",
      theme: parsed.theme ?? "light",
    };
  } catch {
    return seed;
  }
}

const Ctx = createContext<StoreContextType | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<StoreState>(seed);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(load());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (hydrated) localStorage.setItem(KEY, JSON.stringify(state));
  }, [state, hydrated]);

  // Apply lang/dir/theme to <html>
  useEffect(() => {
    if (typeof document === "undefined") return;
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
    document.documentElement.classList.toggle("dark", state.theme === "dark");
  }, [state.lang, state.theme]);

  const uid = () => Math.random().toString(36).slice(2, 10);

  const value: StoreContextType = {
    ...state,
    login: (u, p) => {
      const found = state.users.find((x) => x.username === u && x.password === p);
      if (!found) return "Invalid credentials";
      setState((s) => ({ ...s, user: { username: u, isAdmin: u === "Owner" } }));
      return null;
    },
    register: (u, p) => {
      if (!u || p.length < 4) return "Username required, password min 4 chars";
      if (state.users.some((x) => x.username === u)) return "Username taken";
      setState((s) => ({
        ...s,
        users: [...s.users, { username: u, password: p }],
        user: { username: u, isAdmin: u === "Owner" },
      }));
      return null;
    },
    logout: () => setState((s) => ({ ...s, user: null })),
    addCategory: (name) =>
      setState((s) => ({ ...s, categories: [...s.categories, { id: uid(), name }] })),
    deleteCategory: (id) =>
      setState((s) => ({
        ...s,
        categories: s.categories.filter((c) => c.id !== id),
        products: s.products.filter((p) => p.categoryId !== id),
      })),
    addProduct: (p) =>
      setState((s) => ({ ...s, products: [...s.products, { ...p, id: uid() }] })),
    updateProduct: (p) =>
      setState((s) => ({ ...s, products: s.products.map((x) => (x.id === p.id ? p : x)) })),
    deleteProduct: (id) =>
      setState((s) => ({ ...s, products: s.products.filter((p) => p.id !== id) })),
    addToCart: (id) =>
      setState((s) => {
        const existing = s.cart.find((c) => c.productId === id);
        if (existing)
          return {
            ...s,
            cart: s.cart.map((c) =>
              c.productId === id ? { ...c, quantity: c.quantity + 1 } : c,
            ),
          };
        return { ...s, cart: [...s.cart, { productId: id, quantity: 1 }] };
      }),
    removeFromCart: (id) =>
      setState((s) => ({ ...s, cart: s.cart.filter((c) => c.productId !== id) })),
    updateQty: (id, q) =>
      setState((s) => ({
        ...s,
        cart:
          q <= 0
            ? s.cart.filter((c) => c.productId !== id)
            : s.cart.map((c) => (c.productId === id ? { ...c, quantity: q } : c)),
      })),
    clearCart: () => setState((s) => ({ ...s, cart: [] })),
    placeOrder: (o) => {
      const order: Order = {
        ...o,
        id: uid(),
        username: state.user?.username ?? "guest",
        createdAt: Date.now(),
      };
      setState((s) => ({ ...s, orders: [order, ...s.orders], cart: [] }));
      return order;
    },
    setLang: (l) => setState((s) => ({ ...s, lang: l })),
    setTheme: (t) => setState((s) => ({ ...s, theme: t })),
    updateSettings: (patch) =>
      setState((s) => ({ ...s, settings: { ...s.settings, ...patch } })),
  };

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useStore() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useStore must be inside StoreProvider");
  return v;
}

export function priceOf(p: Product) {
  return p.isSpecial && p.discountPrice ? p.discountPrice : p.price;
}
