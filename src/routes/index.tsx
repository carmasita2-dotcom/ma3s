import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useRef, useState } from "react";
import {
  ShoppingBag,
  ShoppingCart,
  Phone,
  MessageCircle,
  CreditCard,
  MapPin,
  Plus,
  Minus,
  Trash2,
  LogIn,
  LogOut,
  Settings,
  Sparkles,
  ChefHat,
  X,
  Upload,
  Pencil,
  Languages,
  Tag,
  Save,
  ArrowLeft,
  Moon,
  Sun,
} from "lucide-react";
import { toast } from "sonner";
import { useStore, priceOf, type Product } from "@/lib/store";
import { t as tr, type Lang } from "@/lib/i18n";
import heroAsset from "@/assets/lilos-logo.jpg.asset.json";
import instapayQrAsset from "@/assets/instapay-qr.asset.json";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectItem,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Checkbox } from "@/components/ui/checkbox";
import { LocationPicker } from "@/components/LocationPicker";

export const Route = createFileRoute("/")({
  component: HomePage,
});

function useT() {
  const { lang } = useStore();
  return (k: Parameters<typeof tr>[0]) => tr(k, lang);
}

function HomePage() {
  const s = useStore();
  const t = useT();
  const [authOpen, setAuthOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [detail, setDetail] = useState<Product | null>(null);
  const [activeCat, setActiveCat] = useState<string>("all");

  const specials = s.products.filter((p) => p.isSpecial);
  const visible = useMemo(
    () => (activeCat === "all" ? s.products : s.products.filter((p) => p.categoryId === activeCat)),
    [activeCat, s.products],
  );
  const cartCount = s.cart.reduce((n, c) => n + c.quantity, 0);

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-border/60 backdrop-blur-md bg-background/80">
        <div className="container mx-auto flex items-center justify-between gap-3 px-4 py-3">
          <div className="flex items-center gap-2">
            <div className="grid h-10 w-10 place-items-center rounded-full gradient-hero text-primary-foreground shadow-warm">
              <ChefHat className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold leading-none">Lilo's Kitchen</h1>
              <p className="text-[11px] text-muted-foreground">{t("brand_tag")}</p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <LangToggle />
            <ThemeToggle />
            {s.user?.isAdmin && (
              <Button variant="outline" size="sm" onClick={() => setAdminOpen(true)}>
                <Settings className="h-4 w-4" /> {t("admin")}
              </Button>
            )}
            <Button variant="ghost" size="icon" className="relative" onClick={() => setCartOpen(true)} aria-label={t("cart")}>
              <ShoppingCart className="h-5 w-5" />
              {cartCount > 0 && (
                <span className="absolute -end-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">
                  {cartCount}
                </span>
              )}
            </Button>
            {s.user ? (
              <Button variant="ghost" size="sm" onClick={s.logout}>
                <LogOut className="h-4 w-4" /> {s.user.username}
              </Button>
            ) : (
              <Button size="sm" onClick={() => setAuthOpen(true)}>
                <LogIn className="h-4 w-4" /> {t("signin")}
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="container mx-auto grid items-center gap-10 px-4 py-16 md:grid-cols-2 md:py-24">
          <div className="space-y-6">
            <Badge className="gradient-hero text-primary-foreground border-0 px-3 py-1">
              <Sparkles className="h-3 w-3" /> {t("fresh_badge")}
            </Badge>
            <h2 className="text-5xl font-bold leading-[1.1] md:text-6xl">
              {t("hero_title_1")}
              <br />
              <span className="italic text-primary">{t("hero_title_em")}</span>
            </h2>
            <p className="max-w-md text-lg text-muted-foreground">{t("hero_desc")}</p>
            <div className="flex flex-wrap gap-3">
              <Button
                size="lg"
                onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
              >
                <ShoppingBag /> {t("browse_menu")}
              </Button>
              <Button size="lg" variant="outline" asChild>
                <a href={`https://wa.me/2${s.settings.whatsapp}`} target="_blank" rel="noreferrer">
                  <MessageCircle /> {t("whatsapp_us")}
                </a>
              </Button>
            </div>
          </div>
          <div className="relative">
            <div className="absolute -inset-6 rounded-3xl gradient-hero opacity-20 blur-3xl" />
            <img
              src={heroAsset.url}
              alt="Lilo's Kitchen"
              width={1600}
              height={1024}
              className="relative rounded-3xl bg-cream object-contain p-6 shadow-warm"
            />
          </div>
        </div>
      </section>

      {/* Specials */}
      {specials.length > 0 && (
        <section className="border-y border-border/60 gradient-warm py-14">
          <div className="container mx-auto px-4">
            <div className="mb-8 flex items-end justify-between">
              <div>
                <Badge variant="secondary" className="mb-2">
                  <Sparkles className="h-3 w-3" /> {t("specials_tag")}
                </Badge>
                <h3 className="text-3xl font-bold md:text-4xl">{t("specials_title")}</h3>
              </div>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {specials.map((p) => (
                <ProductCard key={p.id} product={p} highlight onOpen={() => setDetail(p)} />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Menu */}
      <section id="menu" className="container mx-auto px-4 py-16">
        <div className="mb-8">
          <h3 className="text-3xl font-bold md:text-4xl">{t("menu_title")}</h3>
          <p className="mt-2 text-muted-foreground">{t("menu_sub")}</p>
        </div>
        <div className="mb-6 flex flex-wrap gap-2">
          <CatChip active={activeCat === "all"} onClick={() => setActiveCat("all")}>
            {t("all")}
          </CatChip>
          {s.categories.map((c) => (
            <CatChip key={c.id} active={activeCat === c.id} onClick={() => setActiveCat(c.id)}>
              {c.name}
            </CatChip>
          ))}
        </div>
        {visible.length === 0 ? (
          <p className="rounded-xl border border-dashed border-border p-12 text-center text-muted-foreground">
            {t("no_dishes")}
          </p>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((p) => (
              <ProductCard key={p.id} product={p} onOpen={() => setDetail(p)} />
            ))}
          </div>
        )}
      </section>

      {/* Contact strip */}
      <section className="border-t border-border/60 bg-card py-10">
        <div className="container mx-auto grid gap-4 px-4 sm:grid-cols-3">
          <ContactTile icon={<MessageCircle />} label={t("whatsapp")} value={s.settings.whatsapp}
            href={`https://wa.me/2${s.settings.whatsapp}`} />
          <ContactTile icon={<Phone />} label={t("call_us")} value={s.settings.phone}
            href={`tel:${s.settings.phone}`} />
          <ContactTile icon={<CreditCard />} label={t("pay_instapay")} value="Instapay"
            href={s.settings.instapayLink} />
        </div>
      </section>

      <footer className="border-t border-border/60 py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Lilo's Kitchen
      </footer>

      <AuthDialog open={authOpen} onOpenChange={setAuthOpen} />
      <CartSheet open={cartOpen} onOpenChange={setCartOpen} onCheckout={() => {
        if (s.cart.length === 0) { toast.error(tr("cart_empty", s.lang)); return; }
        setCartOpen(false);
        setCheckoutOpen(true);
      }} />
      <CheckoutDialog open={checkoutOpen} onOpenChange={setCheckoutOpen} />
      <AdminPanel open={adminOpen} onOpenChange={setAdminOpen} />
      <ProductDetailDialog product={detail} onClose={() => setDetail(null)} />

      {/* Bottom nav (mobile-first, visible on all sizes) */}
      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-primary/20 bg-primary text-primary-foreground shadow-[0_-10px_30px_-15px_rgba(0,0,0,0.4)]">
        <div className="mx-auto grid max-w-2xl grid-cols-5">
          <BottomTab
            icon={<ChefHat className="h-5 w-5" />}
            label={t("nav_home")}
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          />
          <BottomTab
            icon={<Tag className="h-5 w-5" />}
            label={t("nav_categories")}
            onClick={() => document.getElementById("menu")?.scrollIntoView({ behavior: "smooth" })}
          />
          <BottomTab
            icon={<MessageCircle className="h-5 w-5" />}
            label={t("nav_call")}
            onClick={() => window.open(`https://wa.me/2${s.settings.whatsapp}`, "_blank")}
          />
          <BottomTab
            icon={
              <span className="relative">
                <ShoppingCart className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -end-2 -top-2 grid h-4 w-4 place-items-center rounded-full bg-background text-[10px] font-bold text-primary">
                    {cartCount}
                  </span>
                )}
              </span>
            }
            label={t("nav_cart")}
            onClick={() => setCartOpen(true)}
          />
          <BottomTab
            icon={s.user ? <LogOut className="h-5 w-5" /> : <LogIn className="h-5 w-5" />}
            label={s.user ? s.user.username : t("nav_signin")}
            onClick={() => (s.user ? s.logout() : setAuthOpen(true))}
          />
        </div>
      </nav>
    </div>
  );
}

function LangToggle() {
  const { lang, setLang } = useStore();
  const next: Lang = lang === "ar" ? "en" : "ar";
  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => setLang(next)}
      aria-label="Change language"
    >
      <Languages className="h-4 w-4" />
      {lang === "ar" ? "EN" : "عربي"}
    </Button>
  );
}

function ThemeToggle() {
  const { theme, setTheme } = useStore();
  const isDark = theme === "dark";
  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
    </Button>
  );
}


function CatChip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full px-4 py-2 text-sm font-medium transition-all ${
        active
          ? "gradient-hero text-primary-foreground shadow-warm"
          : "bg-secondary text-secondary-foreground hover:bg-accent"
      }`}
    >
      {children}
    </button>
  );
}

function ProductCard({ product, highlight, onOpen }: { product: Product; highlight?: boolean; onOpen: () => void }) {
  const s = useStore();
  const t = useT();
  const price = priceOf(product);
  return (
    <div
      onClick={onOpen}
      className={`group relative flex cursor-pointer flex-col overflow-hidden rounded-2xl border bg-card transition-all hover:-translate-y-1 hover:shadow-warm ${highlight ? "border-primary/40" : "border-border"}`}
    >
      {product.isSpecial && (
        <Badge className="absolute end-3 top-3 z-10 gradient-hero border-0 text-primary-foreground">
          <Sparkles className="h-3 w-3" /> {t("special")}
        </Badge>
      )}
      <div className="aspect-[4/3] overflow-hidden bg-muted">
        {product.image ? (
          <img src={product.image} alt={product.name} className="h-full w-full object-cover transition-transform group-hover:scale-105" />
        ) : (
          <div className="grid h-full w-full place-items-center gradient-warm">
            <ChefHat className="h-12 w-12 text-primary/40" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div>
          <h4 className="text-lg font-bold">{product.name}</h4>
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">{product.description}</p>
        </div>
        <div className="mt-auto flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            {product.isSpecial && product.discountPrice ? (
              <>
                <span className="text-xl font-bold text-primary">{price} EGP</span>
                <span className="text-sm text-muted-foreground line-through">{product.price}</span>
              </>
            ) : (
              <span className="text-xl font-bold">{price} EGP</span>
            )}
          </div>
          <Button
            size="sm"
            onClick={(e) => { e.stopPropagation(); s.addToCart(product.id); toast.success(`${tr("added", s.lang)}: ${product.name}`); }}
          >
            <Plus /> {t("add")}
          </Button>
        </div>
      </div>
    </div>
  );
}

function ProductDetailDialog({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const s = useStore();
  const t = useT();
  if (!product) return null;
  const price = priceOf(product);
  const cat = s.categories.find((c) => c.id === product.categoryId);
  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto p-0">
        <div className="aspect-[16/10] w-full overflow-hidden bg-muted">
          {product.image ? (
            <img src={product.image} alt={product.name} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center gradient-warm">
              <ChefHat className="h-20 w-20 text-primary/40" />
            </div>
          )}
        </div>
        <div className="space-y-4 p-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <DialogTitle className="text-3xl font-bold">{product.name}</DialogTitle>
              {cat && <p className="mt-1 text-sm text-muted-foreground">{cat.name}</p>}
            </div>
            {product.isSpecial && (
              <Badge className="gradient-hero border-0 text-primary-foreground">
                <Sparkles className="h-3 w-3" /> {t("special")}
              </Badge>
            )}
          </div>
          <DialogDescription className="text-base leading-relaxed text-foreground/80">
            {product.description || "—"}
          </DialogDescription>
          <div className="flex items-baseline gap-3">
            {product.isSpecial && product.discountPrice ? (
              <>
                <span className="text-3xl font-bold text-primary">{price} EGP</span>
                <span className="text-lg text-muted-foreground line-through">{product.price} EGP</span>
              </>
            ) : (
              <span className="text-3xl font-bold">{price} EGP</span>
            )}
          </div>
          <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="outline" onClick={onClose}>
              <ArrowLeft className="h-4 w-4" /> {t("back_to_menu")}
            </Button>
            <Button
              size="lg"
              onClick={() => { s.addToCart(product.id); toast.success(`${tr("added", s.lang)}: ${product.name}`); onClose(); }}
            >
              <Plus /> {t("add")} — {price} EGP
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

function ContactTile({ icon, label, value, href }: { icon: React.ReactNode; label: string; value: string; href: string }) {
  return (
    <a href={href} target="_blank" rel="noreferrer" className="flex items-center gap-4 rounded-2xl border border-border bg-background p-5 transition-all hover:border-primary/40 hover:shadow-warm">
      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl gradient-hero text-primary-foreground">{icon}</div>
      <div className="min-w-0">
        <p className="text-xs uppercase tracking-wider text-muted-foreground">{label}</p>
        <p className="truncate font-semibold">{value}</p>
      </div>
    </a>
  );
}

function AuthDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const s = useStore();
  const t = useT();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [u, setU] = useState("");
  const [p, setP] = useState("");

  const submit = () => {
    const err = mode === "login" ? s.login(u, p) : s.register(u, p);
    if (err) toast.error(err);
    else {
      toast.success(mode === "login" ? t("welcome_back") : t("account_created"));
      setU(""); setP("");
      onOpenChange(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{mode === "login" ? t("signin") : t("create_account")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>{t("username")}</Label>
            <Input value={u} onChange={(e) => setU(e.target.value)} />
          </div>
          <div>
            <Label>{t("password")}</Label>
            <Input type="password" value={p} onChange={(e) => setP(e.target.value)} placeholder="••••••••" />
          </div>
        </div>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button onClick={submit} className="w-full">
            {mode === "login" ? t("signin") : t("create_account")}
          </Button>
          <button
            type="button"
            onClick={() => setMode(mode === "login" ? "register" : "login")}
            className="text-sm text-muted-foreground hover:text-foreground"
          >
            {mode === "login" ? t("no_account_reg") : t("have_account")}
          </button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function CartSheet({ open, onOpenChange, onCheckout }: { open: boolean; onOpenChange: (v: boolean) => void; onCheckout: () => void }) {
  const s = useStore();
  const t = useT();
  const items = s.cart.map((c) => ({ ...c, product: s.products.find((p) => p.id === c.productId)! })).filter((c) => c.product);
  const total = items.reduce((n, c) => n + priceOf(c.product) * c.quantity, 0);

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={s.lang === "ar" ? "left" : "right"} className="flex w-full flex-col sm:max-w-md">
        <SheetHeader>
          <SheetTitle>{t("cart_title")}</SheetTitle>
        </SheetHeader>
        <div className="flex-1 overflow-y-auto py-4">
          {items.length === 0 ? (
            <p className="py-12 text-center text-muted-foreground">{t("cart_empty")}</p>
          ) : (
            <div className="space-y-3">
              {items.map((c) => (
                <div key={c.productId} className="flex gap-3 rounded-xl border border-border p-3">
                  <div className="flex-1">
                    <p className="font-semibold">{c.product.name}</p>
                    <p className="text-sm text-muted-foreground">{priceOf(c.product)} EGP</p>
                    <div className="mt-2 flex items-center gap-2">
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => s.updateQty(c.productId, c.quantity - 1)}>
                        <Minus className="h-3 w-3" />
                      </Button>
                      <span className="w-8 text-center text-sm font-semibold">{c.quantity}</span>
                      <Button size="icon" variant="outline" className="h-7 w-7" onClick={() => s.updateQty(c.productId, c.quantity + 1)}>
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => s.removeFromCart(c.productId)}>
                      <X className="h-4 w-4" />
                    </Button>
                    <p className="font-bold">{priceOf(c.product) * c.quantity} EGP</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        {items.length > 0 && (
          <div className="border-t border-border pt-4">
            <div className="mb-4 flex items-center justify-between">
              <span className="text-muted-foreground">{t("total")}</span>
              <span className="text-2xl font-bold">{total} EGP</span>
            </div>
            <Button className="w-full" size="lg" onClick={onCheckout}>
              {t("checkout")}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
}

function CheckoutDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const s = useStore();
  const t = useT();
  const items = s.cart.map((c) => ({ ...c, product: s.products.find((p) => p.id === c.productId)! })).filter((c) => c.product);
  const total = items.reduce((n, c) => n + priceOf(c.product) * c.quantity, 0);

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [location, setLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [method, setMethod] = useState<"whatsapp" | "phone" | "instapay">("whatsapp");
  const [proof, setProof] = useState<string>("");
  const fileRef = useRef<HTMLInputElement>(null);

  const qrUrl = s.settings.instapayQrUrl || instapayQrAsset.url;

  const handleFile = (f: File) => {
    const reader = new FileReader();
    reader.onload = () => setProof(reader.result as string);
    reader.readAsDataURL(f);
  };

  const submit = () => {
    if (!name || !phone) { toast.error(t("fill_name_phone")); return; }
    if (method === "instapay" && !proof) { toast.error(t("upload_proof_req")); return; }
    const mapLink = location ? `https://www.google.com/maps?q=${location.lat},${location.lng}` : "";
    const order = s.placeOrder({
      items: items.map((c) => ({ name: c.product.name, quantity: c.quantity, price: priceOf(c.product) })),
      total,
      customerName: name,
      phone,
      address,
      location: location ?? undefined,
      paymentMethod: method,
      paymentProof: proof || undefined,
    });
    toast.success(`${t("order_placed")} #${order.id.slice(0, 6)}`);
    onOpenChange(false);
    setName(""); setPhone(""); setAddress(""); setLocation(null); setProof(""); setMethod("whatsapp");

    if (method === "whatsapp") {
      const msg = encodeURIComponent(
        `New order from ${name}\nPhone: ${phone}\n${address ? `Address: ${address}\n` : ""}${mapLink ? `Map: ${mapLink}\n` : ""}\nItems:\n${items.map((c) => `- ${c.product.name} x${c.quantity}`).join("\n")}\n\nTotal: ${total} EGP`
      );
      window.open(`https://wa.me/2${s.settings.whatsapp}?text=${msg}`, "_blank");
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{t("checkout_title")}</DialogTitle>
          <DialogDescription>{t("total")}: <span className="font-bold text-foreground">{total} EGP</span></DialogDescription>
        </DialogHeader>

        <div className="space-y-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>{t("your_name")} *</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div>
              <Label>{t("phone")} *</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="01xxxxxxxxx" />
            </div>
          </div>

          <div>
            <Label className="mb-2 flex items-center gap-2"><MapPin className="h-4 w-4" /> {t("pick_location")}</Label>
            <p className="mb-2 text-xs text-muted-foreground">{t("pick_location_hint")}</p>
            <LocationPicker value={location} onChange={setLocation} />
          </div>

          <div>
            <Label>{t("manual_address")}</Label>
            <Textarea value={address} onChange={(e) => setAddress(e.target.value)} placeholder={tr("address_ph", s.lang)} rows={2} />
          </div>

          <div>
            <Label className="mb-2 block">{t("payment_method")} *</Label>
            <Tabs value={method} onValueChange={(v) => setMethod(v as typeof method)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="whatsapp"><MessageCircle className="h-4 w-4" /> {t("whatsapp")}</TabsTrigger>
                <TabsTrigger value="phone"><Phone className="h-4 w-4" /> {t("call_method")}</TabsTrigger>
                <TabsTrigger value="instapay"><CreditCard className="h-4 w-4" /> {t("instapay")}</TabsTrigger>
              </TabsList>
              <TabsContent value="whatsapp" className="rounded-xl border border-border p-4">
                <Button asChild variant="outline" className="mt-1">
                  <a href={`https://wa.me/2${s.settings.whatsapp}`} target="_blank" rel="noreferrer">
                    <MessageCircle /> {s.settings.whatsapp}
                  </a>
                </Button>
              </TabsContent>
              <TabsContent value="phone" className="rounded-xl border border-border p-4">
                <Button asChild variant="outline" className="mt-1">
                  <a href={`tel:${s.settings.phone}`}><Phone /> {s.settings.phone}</a>
                </Button>
              </TabsContent>
              <TabsContent value="instapay" className="space-y-3 rounded-xl border border-border p-4">
                <div className="grid gap-3 sm:grid-cols-[auto,1fr] sm:items-center">
                  <img src={qrUrl} alt="Instapay QR" className="h-40 w-40 rounded-xl border border-border bg-white p-2 object-contain" />
                  <div className="space-y-2">
                    <Button asChild size="sm">
                      <a href={s.settings.instapayLink} target="_blank" rel="noreferrer">
                        <CreditCard /> Instapay
                      </a>
                    </Button>
                  </div>
                </div>
                <div>
                  <Label>{t("pay_screenshot")} *</Label>
                  <div className="mt-2 flex items-center gap-3">
                    <Button type="button" variant="outline" onClick={() => fileRef.current?.click()}>
                      <Upload /> {t("upload_image")}
                    </Button>
                    {proof && <span className="text-sm text-muted-foreground">{t("image_attached")}</span>}
                  </div>
                  <input ref={fileRef} type="file" accept="image/*" capture="environment" className="hidden"
                    onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])} />
                  {proof && (
                    <img src={proof} alt="Payment proof preview" className="mt-3 max-h-48 rounded-lg border border-border" />
                  )}
                </div>
              </TabsContent>
            </Tabs>
          </div>
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)}>{t("cancel")}</Button>
          <Button onClick={submit}>{t("place_order")} — {total} EGP</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function AdminPanel({ open, onOpenChange }: { open: boolean; onOpenChange: (v: boolean) => void }) {
  const s = useStore();
  const t = useT();
  const [editing, setEditing] = useState<Product | null>(null);
  const [newCat, setNewCat] = useState("");

  if (!s.user?.isAdmin) return null;

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side={s.lang === "ar" ? "left" : "right"} className="w-full overflow-y-auto sm:max-w-2xl">
        <SheetHeader>
          <SheetTitle>{t("admin_panel")}</SheetTitle>
        </SheetHeader>
        <Tabs defaultValue="products" className="mt-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="products"><ChefHat className="h-3.5 w-3.5" /> {t("dishes")}</TabsTrigger>
            <TabsTrigger value="categories"><Tag className="h-3.5 w-3.5" /> {t("categories")}</TabsTrigger>
            <TabsTrigger value="orders"><ShoppingBag className="h-3.5 w-3.5" /> {t("orders")}</TabsTrigger>
            <TabsTrigger value="settings"><Settings className="h-3.5 w-3.5" /> {t("settings")}</TabsTrigger>
          </TabsList>

          <TabsContent value="products" className="space-y-4 pt-4">
            <Button onClick={() => setEditing({ id: "", name: "", description: "", price: 0, categoryId: s.categories[0]?.id ?? "" })}>
              <Plus /> {t("add_dish")}
            </Button>
            <div className="space-y-2">
              {s.products.map((p) => (
                <div key={p.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <div>
                    <p className="font-semibold">{p.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {s.categories.find((c) => c.id === p.categoryId)?.name} · {priceOf(p)} EGP
                      {p.isSpecial && " · ⭐"}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    <Button size="icon" variant="ghost" onClick={() => setEditing(p)}><Pencil className="h-4 w-4" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => { s.deleteProduct(p.id); toast.success(t("deleted")); }}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-4 pt-4">
            <div className="flex gap-2">
              <Input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder={tr("cat_add_ph", s.lang)} />
              <Button onClick={() => { if (newCat.trim()) { s.addCategory(newCat.trim()); setNewCat(""); toast.success(t("saved")); } }}>
                <Plus /> {t("add")}
              </Button>
            </div>
            <div className="space-y-2">
              {s.categories.map((c) => (
                <div key={c.id} className="flex items-center justify-between rounded-lg border border-border p-3">
                  <span className="font-medium">{c.name}</span>
                  <Button size="icon" variant="ghost" onClick={() => { s.deleteCategory(c.id); toast.success(t("deleted")); }}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="orders" className="space-y-3 pt-4">
            {s.orders.length === 0 ? (
              <p className="py-8 text-center text-muted-foreground">{t("no_orders")}</p>
            ) : s.orders.map((o) => (
              <div key={o.id} className="rounded-lg border border-border p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="font-bold">#{o.id.slice(0, 6)} · {o.customerName}</p>
                    <p className="text-xs text-muted-foreground">{new Date(o.createdAt).toLocaleString()} · {o.phone}</p>
                  </div>
                  <Badge>{o.paymentMethod}</Badge>
                </div>
                <ul className="mt-2 space-y-1 text-sm">
                  {o.items.map((i, idx) => (
                    <li key={idx} className="flex justify-between">
                      <span>{i.name} ×{i.quantity}</span>
                      <span>{i.price * i.quantity} EGP</span>
                    </li>
                  ))}
                </ul>
                <div className="mt-2 flex items-center justify-between border-t border-border pt-2">
                  <span className="text-sm text-muted-foreground">{o.address}</span>
                  <span className="font-bold">{o.total} EGP</span>
                </div>
                {o.location && (
                  <a className="mt-2 inline-flex items-center gap-1 text-xs text-primary underline"
                    href={`https://www.google.com/maps?q=${o.location.lat},${o.location.lng}`} target="_blank" rel="noreferrer">
                    <MapPin className="h-3 w-3" /> {t("open_in_maps")}
                  </a>
                )}
                {o.paymentProof && (
                  <img src={o.paymentProof} alt="Payment proof" className="mt-2 max-h-40 rounded-lg border border-border" />
                )}
              </div>
            ))}
          </TabsContent>

          <TabsContent value="settings" className="pt-4">
            <SettingsForm />
          </TabsContent>
        </Tabs>

        {editing && <ProductEditor key={editing.id || "new"} product={editing} onClose={() => setEditing(null)} />}
      </SheetContent>
    </Sheet>
  );
}

function SettingsForm() {
  const s = useStore();
  const t = useT();
  const [f, setF] = useState(s.settings);
  const save = () => { s.updateSettings(f); toast.success(t("saved")); };
  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-border p-4">
        <h4 className="mb-3 flex items-center gap-2 font-bold"><MessageCircle className="h-4 w-4 text-primary" /> {t("contact_info")}</h4>
        <div className="space-y-3">
          <div>
            <Label>{t("whatsapp_num")}</Label>
            <Input value={f.whatsapp} onChange={(e) => setF({ ...f, whatsapp: e.target.value })} />
          </div>
          <div>
            <Label>{t("phone_num")}</Label>
            <Input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} />
          </div>
        </div>
      </div>
      <div className="rounded-xl border border-border p-4">
        <h4 className="mb-3 flex items-center gap-2 font-bold"><CreditCard className="h-4 w-4 text-primary" /> {t("instapay")}</h4>
        <div className="space-y-3">
          <div>
            <Label>{t("instapay_link")}</Label>
            <Input value={f.instapayLink} onChange={(e) => setF({ ...f, instapayLink: e.target.value })} />
          </div>
          <div>
            <Label>{t("instapay_qr")}</Label>
            <Input value={f.instapayQrUrl} onChange={(e) => setF({ ...f, instapayQrUrl: e.target.value })} placeholder="https://..." />
          </div>
        </div>
      </div>
      <Button onClick={save} className="w-full" size="lg"><Save /> {t("save")}</Button>
    </div>
  );
}

function ProductEditor({ product, onClose }: { product: Product; onClose: () => void }) {
  const s = useStore();
  const t = useT();
  const [f, setF] = useState<Product>(product);
  const set = (patch: Partial<Product>) => setF((prev) => ({ ...prev, ...patch }));

  const handleImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => set({ image: reader.result as string });
    reader.readAsDataURL(file);
  };

  const save = () => {
    if (!f.name || f.price <= 0 || !f.categoryId) { toast.error("Name, price, category required"); return; }
    if (f.id) s.updateProduct(f);
    else s.addProduct({ name: f.name, description: f.description, price: f.price, categoryId: f.categoryId, image: f.image, isSpecial: f.isSpecial, discountPrice: f.discountPrice });
    toast.success(t("saved"));
    onClose();
  };

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>{f.id ? t("edit_dish") : t("new_dish")}</DialogTitle>
        </DialogHeader>
        <div className="space-y-3">
          <div>
            <Label>{t("name")}</Label>
            <Input value={f.name} onChange={(e) => set({ name: e.target.value })} />
          </div>
          <div>
            <Label>{t("description")}</Label>
            <Textarea value={f.description} onChange={(e) => set({ description: e.target.value })} rows={2} />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label>{t("price")}</Label>
              <Input type="number" value={f.price || ""} onChange={(e) => set({ price: Number(e.target.value) })} />
            </div>
            <div>
              <Label>{t("category")}</Label>
              <Select value={f.categoryId} onValueChange={(v) => set({ categoryId: v })}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {s.categories.map((c) => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
          </div>
          <div>
            <Label>{t("image")}</Label>
            <input type="file" accept="image/*" onChange={(e) => e.target.files?.[0] && handleImage(e.target.files[0])} className="block w-full text-sm" />
            {f.image && <img src={f.image} alt="" className="mt-2 max-h-40 rounded-lg border border-border" />}
          </div>
          <label className="flex items-center gap-2 rounded-lg border border-border p-3">
            <Checkbox checked={!!f.isSpecial} onCheckedChange={(v) => set({ isSpecial: !!v })} />
            <span className="text-sm font-medium">{t("mark_special")}</span>
          </label>
          {f.isSpecial && (
            <div>
              <Label>{t("discount_price")}</Label>
              <Input type="number" value={f.discountPrice || ""} onChange={(e) => set({ discountPrice: Number(e.target.value) })} />
            </div>
          )}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>{t("cancel")}</Button>
          <Button onClick={save}><Save /> {t("save")}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

function BottomTab({
  icon,
  label,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium opacity-95 transition active:scale-95"
    >
      {icon}
      <span className="leading-none">{label}</span>
    </button>
  );
}
