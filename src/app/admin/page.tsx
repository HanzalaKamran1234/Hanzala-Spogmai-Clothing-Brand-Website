"use client";

import React, { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Tag,
  Boxes,
  ShoppingBag,
  Users,
  TicketPercent,
  Settings,
  Globe,
  Shield,
  LogOut,
  Menu,
  X,
  Search,
  CheckCircle2,
  AlertTriangle,
  Archive,
  RotateCcw,
  Trash2,
  Edit3,
  Download,
  Lock,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Eye,
} from "lucide-react";
import {
  Product,
  Order,
  Customer,
  Coupon,
  CategoryItem,
  SiteSettings,
  AuditLogEntry,
} from "@/types";
import { formatPKR } from "@/utils/format";
import { ProductForm } from "@/components/admin/ProductFormModal";

type AdminTab =
  | "dashboard"
  | "products"
  | "add-product"
  | "categories"
  | "inventory"
  | "orders"
  | "customers"
  | "coupons"
  | "store-settings"
  | "seo-settings"
  | "security";

const PAGE_SIZE = 8;

export default function AdminDashboardPage() {
  const [checkingSession, setCheckingSession] = useState(true);
  const [authenticated, setAuthenticated] = useState(false);
  const [supabaseConfigured, setSupabaseConfigured] = useState(true);
  const [needsInitialSetup, setNeedsInitialSetup] = useState(false);
  const [adminUser, setAdminUser] = useState<{ username: string; email: string } | null>(null);

  // Login / Setup form states
  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [setupToken, setSetupToken] = useState("");
  const [setupUsername, setSetupUsername] = useState("");
  const [setupEmail, setSetupEmail] = useState("");
  const [setupPassword, setSetupPassword] = useState("");
  const [setupSuccess, setSetupSuccess] = useState("");

  // Navigation & UI states
  const [activeTab, setActiveTab] = useState<AdminTab>("dashboard");
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [bannerMsg, setBannerMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Data states
  const [loadingData, setLoadingData] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);

  // Products filters & modals
  const [productSearch, setProductSearch] = useState("");
  const [productCategoryFilter, setProductCategoryFilter] = useState("All");
  const [productStatusFilter, setProductStatusFilter] = useState<"active" | "archived" | "all">(
    "active"
  );
  const [productPage, setProductPage] = useState(1);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [confirmDeleteProduct, setConfirmDeleteProduct] = useState<Product | null>(null);
  const [bulkPriceUpdates, setBulkPriceUpdates] = useState<Record<string, string>>({});

  // Categories form
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryDesc, setNewCategoryDesc] = useState("");

  // Inventory filter
  const [inventoryFilter, setInventoryFilter] = useState<"all" | "low" | "out">("all");

  // Orders filters & detail modal
  const [orderSearch, setOrderSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [orderNotesDraft, setOrderNotesDraft] = useState("");

  // Coupons form
  const [newCouponCode, setNewCouponCode] = useState("");
  const [newCouponType, setNewCouponType] = useState<"percentage" | "fixed">("percentage");
  const [newCouponValue, setNewCouponValue] = useState("10");
  const [newCouponMin, setNewCouponMin] = useState("5000");

  // Password change form
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const notify = (type: "success" | "error", text: string) => {
    setBannerMsg({ type, text });
    setTimeout(() => setBannerMsg(null), 4500);
  };

  const verifySession = async () => {
    setCheckingSession(true);
    try {
      const res = await fetch("/api/admin/auth/verify", { method: "POST" });
      const data = await res.json();
      setSupabaseConfigured(Boolean(data.supabaseConfigured));
      setNeedsInitialSetup(Boolean(data.needsInitialSetup));
      if (res.ok && data.authenticated) {
        setAuthenticated(true);
        setAdminUser(data.admin || null);
      } else {
        setAuthenticated(false);
      }
    } catch {
      setAuthenticated(false);
    } finally {
      setCheckingSession(false);
    }
  };

  useEffect(() => {
    verifySession();
  }, []);

  const loadAllData = async () => {
    setLoadingData(true);
    try {
      const [prodRes, catRes, ordRes, custRes, coupRes, setRes, audRes] = await Promise.all([
        fetch("/api/products?includeArchived=true"),
        fetch("/api/admin/categories"),
        fetch("/api/orders"),
        fetch("/api/customers"),
        fetch("/api/coupons"),
        fetch("/api/settings"),
        fetch("/api/admin/audit"),
      ]);

      const [prodData, catData, ordData, custData, coupData, setData, audData] = await Promise.all([
        prodRes.json(),
        catRes.json(),
        ordRes.json(),
        custRes.json(),
        coupRes.json(),
        setRes.json(),
        audRes.json(),
      ]);

      if (prodData?.success) setProducts(prodData.products || []);
      if (catData?.success) setCategories(catData.categories || []);
      if (ordData?.success) setOrders(ordData.orders || []);
      if (custData?.success) setCustomers(custData.customers || []);
      if (coupData?.success) setCoupons(coupData.coupons || []);
      if (setData && !setData.error) setSettings(setData);
      if (audData?.success) setAuditLogs(audData.logs || []);
    } catch {
      notify("error", "Could not refresh some dashboard data.");
    } finally {
      setLoadingData(false);
    }
  };

  useEffect(() => {
    if (authenticated) {
      loadAllData();
    }
  }, [authenticated]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: loginUsername, password: loginPassword }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setAuthenticated(true);
        setAdminUser(data.admin || null);
        setLoginPassword("");
      } else {
        setAuthError(data.error || "Invalid credentials");
      }
    } catch {
      setAuthError("Unable to sign in. Please check your connection.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleInitialSetup = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setSetupSuccess("");
    setAuthSubmitting(true);
    try {
      const res = await fetch("/api/admin/auth/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          setupToken,
          username: setupUsername,
          email: setupEmail,
          password: setupPassword,
        }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        setSetupSuccess(data.message);
        setNeedsInitialSetup(false);
        setLoginUsername(setupUsername);
        setSetupToken("");
        setSetupPassword("");
      } else {
        setAuthError(data.error || "Setup failed.");
      }
    } catch {
      setAuthError("Setup request failed.");
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    setAuthenticated(false);
    setAdminUser(null);
  };

  // Product actions
  const handleSaveProduct = async (payload: Partial<Product>, existingId?: string) => {
    const url = existingId ? `/api/products/${existingId}` : "/api/products";
    const method = existingId ? "PUT" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!res.ok || !data.success) {
      throw new Error(data.error || "Failed to save product.");
    }
    setEditingProduct(null);
    setActiveTab("products");
    notify("success", existingId ? "Product updated on live store." : "New product published.");
    await loadAllData();
  };

  const handleArchiveToggle = async (product: Product) => {
    const res = await fetch(`/api/products/${product.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        isArchived: !product.isArchived,
        isPublished: product.isArchived ? true : false,
      }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      notify(
        "success",
        product.isArchived ? `"${product.name}" restored.` : `"${product.name}" archived.`
      );
      await loadAllData();
    } else {
      notify("error", data.error || "Action failed.");
    }
  };

  const handleDeleteProduct = async () => {
    if (!confirmDeleteProduct) return;
    const res = await fetch(`/api/products/${confirmDeleteProduct.id}`, {
      method: "DELETE",
    });
    const data = await res.json();
    if (res.ok && data.success) {
      notify("success", `"${confirmDeleteProduct.name}" permanently removed.`);
      setConfirmDeleteProduct(null);
      await loadAllData();
    } else {
      notify("error", data.error || "Delete failed.");
    }
  };

  const handleBulkPriceSave = async () => {
    const entries = Object.entries(bulkPriceUpdates).filter(
      ([, val]) => val !== "" && Number(val) > 0
    );
    if (entries.length === 0) return;

    try {
      for (const [id, priceStr] of entries) {
        await fetch(`/api/products/${id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ price: Number(priceStr) }),
        });
      }
      setBulkPriceUpdates({});
      notify("success", `Updated prices for ${entries.length} product(s).`);
      await loadAllData();
    } catch {
      notify("error", "Bulk price update failed.");
    }
  };

  const handleUpdateStock = async (productId: string, newQty: number, inStockOverride?: boolean) => {
    const qty = Math.max(0, newQty);
    const res = await fetch(`/api/products/${productId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        stockQuantity: qty,
        inStock: inStockOverride !== undefined ? inStockOverride : qty > 0,
      }),
    });
    if (res.ok) {
      notify("success", "Stock updated.");
      await loadAllData();
    } else {
      notify("error", "Failed to update stock.");
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;
    const res = await fetch("/api/admin/categories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: newCategoryName, description: newCategoryDesc }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setNewCategoryName("");
      setNewCategoryDesc("");
      notify("success", "Category added.");
      await loadAllData();
    } else {
      notify("error", data.error || "Could not add category.");
    }
  };

  const handleDeleteCategory = async (id: string) => {
    const res = await fetch(`/api/admin/categories?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    if (res.ok) {
      notify("success", "Category removed.");
      await loadAllData();
    }
  };

  const handleUpdateOrder = async (orderId: string, patch: Record<string, unknown>) => {
    const res = await fetch(`/api/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      notify("success", "Order updated.");
      await loadAllData();
      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, ...(patch as Partial<Order>) } : null));
      }
    } else {
      notify("error", "Could not update order.");
    }
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/coupons", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        code: newCouponCode,
        discountType: newCouponType,
        discountValue: Number(newCouponValue),
        minOrderAmount: Number(newCouponMin),
      }),
    });
    if (res.ok) {
      setNewCouponCode("");
      notify("success", "Coupon created.");
      await loadAllData();
    } else {
      notify("error", "Failed to create coupon.");
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    const res = await fetch("/api/settings", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(settings),
    });
    if (res.ok) {
      notify("success", "Settings saved to live store.");
      await loadAllData();
    } else {
      notify("error", "Failed to save settings.");
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmNewPassword) {
      notify("error", "New passwords do not match.");
      return;
    }
    const res = await fetch("/api/admin/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await res.json();
    if (res.ok && data.success) {
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      notify("success", "Administrator password updated securely.");
      await loadAllData();
    } else {
      notify("error", data.error || "Password update failed.");
    }
  };

  // Computed real metrics (zero fake numbers)
  const stats = useMemo(() => {
    const activeProducts = products.filter((p) => !p.isArchived && p.isPublished !== false);
    const outOfStock = activeProducts.filter((p) => !p.inStock || p.stockQuantity === 0);
    const lowStock = activeProducts.filter((p) => p.stockQuantity > 0 && p.stockQuantity <= 5);
    const pendingOrders = orders.filter(
      (o) => o.status === "Pending" || o.status === "Confirmed COD" || o.status === "Processing"
    );
    const completedOrders = orders.filter((o) => o.status === "Delivered");
    return {
      totalProducts: products.length,
      activeProducts: activeProducts.length,
      outOfStockCount: outOfStock.length,
      lowStockList: lowStock,
      totalOrders: orders.length,
      pendingOrdersCount: pendingOrders.length,
      completedOrdersCount: completedOrders.length,
    };
  }, [products, orders]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (productStatusFilter === "active" && p.isArchived) return false;
      if (productStatusFilter === "archived" && !p.isArchived) return false;
      if (productCategoryFilter !== "All" && p.category !== productCategoryFilter) return false;
      if (productSearch.trim()) {
        const q = productSearch.toLowerCase();
        if (
          !p.name.toLowerCase().includes(q) &&
          !p.sku.toLowerCase().includes(q) &&
          !p.category.toLowerCase().includes(q)
        ) {
          return false;
        }
      }
      return true;
    });
  }, [products, productStatusFilter, productCategoryFilter, productSearch]);

  const totalProductPages = Math.max(1, Math.ceil(filteredProducts.length / PAGE_SIZE));
  const paginatedProducts = filteredProducts.slice(
    (productPage - 1) * PAGE_SIZE,
    productPage * PAGE_SIZE
  );

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (orderStatusFilter !== "All" && o.status !== orderStatusFilter) return false;
      if (orderSearch.trim()) {
        const q = orderSearch.toLowerCase();
        return (
          o.orderNumber.toLowerCase().includes(q) ||
          o.customerName.toLowerCase().includes(q) ||
          o.customerPhone.includes(q)
        );
      }
      return true;
    });
  }, [orders, orderStatusFilter, orderSearch]);

  const filteredInventory = useMemo(() => {
    return products.filter((p) => {
      if (p.isArchived) return false;
      if (inventoryFilter === "out") return !p.inStock || p.stockQuantity === 0;
      if (inventoryFilter === "low") return p.stockQuantity > 0 && p.stockQuantity <= 5;
      return true;
    });
  }, [products, inventoryFilter]);

  const navItems: { id: AdminTab; label: string; icon: React.ElementType }[] = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "products", label: "Products", icon: Package },
    { id: "add-product", label: "Add Product", icon: PlusCircle },
    { id: "categories", label: "Categories", icon: Tag },
    { id: "inventory", label: "Inventory", icon: Boxes },
    { id: "orders", label: "Orders", icon: ShoppingBag },
    { id: "customers", label: "Customers", icon: Users },
    { id: "coupons", label: "Coupons", icon: TicketPercent },
    { id: "store-settings", label: "Store Settings", icon: Settings },
    { id: "seo-settings", label: "SEO Settings", icon: Globe },
    { id: "security", label: "Security", icon: Shield },
  ];

  // ================= LOADING SCREEN =================
  if (checkingSession) {
    return (
      <div className="min-h-[80vh] bg-white text-black flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-xs uppercase tracking-[0.25em] text-neutral-600">
          <Loader2 className="w-4 h-4 animate-spin text-black" />
          <span>Verifying SPOGMAI Admin Session...</span>
        </div>
      </div>
    );
  }

  // ================= LOGIN / FIRST-TIME SETUP SCREEN =================
  if (!authenticated) {
    return (
      <div className="min-h-[85vh] bg-white text-black flex items-center justify-center px-4 py-14">
        <div className="w-full max-w-md border border-black/15 bg-white p-8 sm:p-10 shadow-xl space-y-6">
          <div className="text-center space-y-2 border-b border-black/10 pb-6">
            <div className="w-12 h-12 mx-auto border border-black/20 bg-[#F5F5F5] flex items-center justify-center">
              <Lock className="w-5 h-5 text-black" />
            </div>
            <p className="text-[10px] uppercase tracking-[0.35em] text-neutral-500 font-mono">
              SPOGMAI — WEAR THE LEGACY.
            </p>
            <h1 className="text-2xl font-serif font-bold uppercase tracking-wider text-black">
              {needsInitialSetup ? "First-Time Admin Setup" : "Admin Sign In"}
            </h1>
          </div>

          {!supabaseConfigured && (
            <div className="p-4 border border-amber-500/40 bg-amber-50 text-amber-900 text-xs space-y-1.5">
              <p className="font-semibold">Supabase Setup Required</p>
              <p>
                Add <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>,{" "}
                <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,{" "}
                <code className="font-mono">SUPABASE_SERVICE_ROLE_KEY</code>, and{" "}
                <code className="font-mono">ADMIN_SETUP_TOKEN</code> in Vercel Environment Variables to enable live database login.
              </p>
            </div>
          )}

          {authError && (
            <div className="p-3.5 border border-red-300 bg-red-50 text-red-700 text-xs">
              {authError}
            </div>
          )}

          {setupSuccess && (
            <div className="p-3.5 border border-emerald-300 bg-emerald-50 text-emerald-800 text-xs">
              {setupSuccess}
            </div>
          )}

          {needsInitialSetup ? (
            <form onSubmit={handleInitialSetup} className="space-y-4">
              <p className="text-xs text-neutral-600 leading-relaxed">
                No administrator exists yet. Enter your Vercel <code className="font-mono">ADMIN_SETUP_TOKEN</code> and choose your private username and strong password (12+ chars with uppercase, lowercase, number &amp; symbol).
              </p>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Setup Token *
                </label>
                <input
                  type="password"
                  required
                  value={setupToken}
                  onChange={(e) => setSetupToken(e.target.value)}
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-xs text-black"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Admin Username *
                </label>
                <input
                  type="text"
                  required
                  value={setupUsername}
                  onChange={(e) => setSetupUsername(e.target.value)}
                  placeholder="e.g. hanzala.spogmai"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-xs text-black"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Admin Email (for password recovery) *
                </label>
                <input
                  type="email"
                  required
                  value={setupEmail}
                  onChange={(e) => setSetupEmail(e.target.value)}
                  placeholder="contact@spogmai.store"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-xs text-black"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Strong Password *
                </label>
                <input
                  type="password"
                  required
                  value={setupPassword}
                  onChange={(e) => setSetupPassword(e.target.value)}
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-xs text-black"
                />
              </div>
              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3.5 bg-black text-white text-xs uppercase tracking-[0.2em] font-semibold hover:bg-neutral-800 disabled:opacity-50"
              >
                {authSubmitting ? "Creating Admin..." : "Create Private Admin Account"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1.5">
                  Admin Username or Email
                </label>
                <input
                  type="text"
                  required
                  autoComplete="username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  placeholder="Enter your admin username"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-sm text-black focus:outline-none focus:border-black"
                />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1.5">
                  Password
                </label>
                <input
                  type="password"
                  required
                  autoComplete="current-password"
                  value={loginPassword}
                  onChange={(e) => setLoginPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-3 text-sm text-black focus:outline-none focus:border-black"
                />
              </div>

              <button
                type="submit"
                disabled={authSubmitting}
                className="w-full py-3.5 bg-black text-white text-xs uppercase tracking-[0.22em] font-semibold hover:bg-neutral-800 transition-colors disabled:opacity-50"
              >
                {authSubmitting ? "Signing In..." : "Sign In to Dashboard"}
              </button>

              <p className="text-[11px] text-neutral-500 text-center pt-1">
                Protected by Supabase Auth, server-side role verification, and brute-force rate limiting.
              </p>
            </form>
          )}

          <div className="text-center pt-2 border-t border-black/10">
            <Link href="/" className="text-xs text-neutral-600 hover:text-black">
              ← Return to Storefront
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ================= MAIN ADMIN APPLICATION =================
  return (
    <div className="min-h-screen bg-[#F5F5F5] text-black flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col bg-white border-r border-black/10 flex-shrink-0">
        <div className="p-6 border-b border-black/10">
          <div className="text-lg font-serif font-bold tracking-[0.25em] uppercase text-black">
            SPOGMAI
          </div>
          <div className="text-[10px] uppercase tracking-[0.2em] text-neutral-500 mt-1">
            Store Admin • {adminUser?.username}
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  setEditingProduct(null);
                  setActiveTab(item.id);
                }}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-wider font-medium transition-colors text-left ${
                  active
                    ? "bg-black text-white"
                    : "text-neutral-700 hover:bg-[#F5F5F5] hover:text-black"
                }`}
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-black/10 space-y-1">
          <Link
            href="/"
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-wider text-neutral-600 hover:bg-[#F5F5F5] hover:text-black"
          >
            <Eye className="w-4 h-4" />
            <span>View Live Store</span>
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs uppercase tracking-wider text-red-700 hover:bg-red-50"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      {/* Mobile Top Bar */}
      <div className="lg:hidden bg-white border-b border-black/10 px-4 py-3 flex items-center justify-between sticky top-0 z-40">
        <button
          onClick={() => setMobileNavOpen(true)}
          className="p-2 border border-black/15 text-black"
          aria-label="Open Admin Menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="text-center">
          <div className="text-sm font-serif font-bold tracking-[0.22em] uppercase">SPOGMAI ADMIN</div>
          <div className="text-[10px] text-neutral-500 uppercase tracking-wider">
            {navItems.find((i) => i.id === activeTab)?.label}
          </div>
        </div>

        <button
          onClick={() => {
            setEditingProduct(null);
            setActiveTab("add-product");
          }}
          className="px-3 py-2 bg-black text-white text-[10px] uppercase tracking-wider font-semibold"
        >
          + Product
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileNavOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            onClick={() => setMobileNavOpen(false)}
            className="fixed inset-0 bg-black/50"
          />
          <div className="relative w-72 max-w-[85vw] bg-white h-full flex flex-col z-10 shadow-2xl">
            <div className="p-5 border-b border-black/10 flex items-center justify-between">
              <div>
                <div className="font-serif font-bold tracking-[0.22em] uppercase">SPOGMAI</div>
                <div className="text-[10px] text-neutral-500">{adminUser?.username}</div>
              </div>
              <button
                onClick={() => setMobileNavOpen(false)}
                className="p-2 text-black"
                aria-label="Close Menu"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      setEditingProduct(null);
                      setActiveTab(item.id);
                      setMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider font-medium text-left ${
                      active ? "bg-black text-white" : "text-neutral-700 hover:bg-[#F5F5F5]"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="p-3 border-t border-black/10">
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-xs uppercase tracking-wider text-red-700 hover:bg-red-50"
              >
                <LogOut className="w-4 h-4" />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-6">
        {bannerMsg && (
          <div
            className={`p-3.5 border text-xs font-medium flex items-center justify-between ${
              bannerMsg.type === "success"
                ? "bg-emerald-50 border-emerald-300 text-emerald-800"
                : "bg-red-50 border-red-300 text-red-700"
            }`}
          >
            <span>{bannerMsg.text}</span>
            <button onClick={() => setBannerMsg(null)}>
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* ================= 1. DASHBOARD OVERVIEW ================= */}
        {activeTab === "dashboard" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-serif font-bold text-black">Store Overview</h1>
                <p className="text-xs text-neutral-600">
                  Live summary from your SPOGMAI store database.
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => setActiveTab("add-product")}
                  className="px-4 py-2.5 bg-black text-white text-xs uppercase tracking-wider font-semibold"
                >
                  + Add New Product
                </button>
                <button
                  onClick={loadAllData}
                  disabled={loadingData}
                  className="px-4 py-2.5 bg-white border border-black/15 text-xs uppercase tracking-wider font-semibold"
                >
                  {loadingData ? "Refreshing..." : "Refresh"}
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { label: "Total Products", val: stats.totalProducts },
                { label: "Active Products", val: stats.activeProducts },
                { label: "Out of Stock", val: stats.outOfStockCount },
                { label: "Total Orders", val: stats.totalOrders },
                { label: "Pending Orders", val: stats.pendingOrdersCount },
                { label: "Completed Orders", val: stats.completedOrdersCount },
              ].map((card) => (
                <div key={card.label} className="bg-white border border-black/10 p-5 space-y-1">
                  <div className="text-[11px] uppercase tracking-wider text-neutral-500">
                    {card.label}
                  </div>
                  <div className="text-3xl font-serif font-bold text-black">{card.val}</div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Low Stock Products */}
              <div className="bg-white border border-black/10 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-serif font-bold uppercase tracking-wider">
                    Low Stock Products (5 or fewer)
                  </h2>
                  <button
                    onClick={() => {
                      setInventoryFilter("low");
                      setActiveTab("inventory");
                    }}
                    className="text-xs underline text-neutral-600 hover:text-black"
                  >
                    Manage Inventory
                  </button>
                </div>
                {stats.lowStockList.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-4">
                    All active products have healthy stock levels.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {stats.lowStockList.slice(0, 5).map((p) => (
                      <div
                        key={p.id}
                        className="flex items-center justify-between p-3 bg-[#F5F5F5] border border-black/10 text-xs"
                      >
                        <span className="font-medium truncate pr-3">{p.name}</span>
                        <span className="font-mono font-bold text-amber-700 whitespace-nowrap">
                          {p.stockQuantity} left
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Orders */}
              <div className="bg-white border border-black/10 p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h2 className="text-sm font-serif font-bold uppercase tracking-wider">
                    Recent Orders
                  </h2>
                  <button
                    onClick={() => setActiveTab("orders")}
                    className="text-xs underline text-neutral-600 hover:text-black"
                  >
                    View All Orders
                  </button>
                </div>
                {orders.length === 0 ? (
                  <p className="text-xs text-neutral-500 py-4">No orders recorded yet.</p>
                ) : (
                  <div className="space-y-2.5">
                    {orders.slice(0, 5).map((ord) => (
                      <div
                        key={ord.id}
                        onClick={() => {
                          setSelectedOrder(ord);
                          setActiveTab("orders");
                        }}
                        className="flex items-center justify-between p-3 bg-[#F5F5F5] border border-black/10 text-xs cursor-pointer hover:border-black/30"
                      >
                        <div>
                          <div className="font-semibold">
                            {ord.orderNumber} — {ord.customerName}
                          </div>
                          <div className="text-[11px] text-neutral-500">
                            {ord.city} • {ord.status}
                          </div>
                        </div>
                        <div className="font-mono font-bold">{formatPKR(ord.total)}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ================= 2. PRODUCTS LIST & BULK PRICE ================= */}
        {activeTab === "products" && !editingProduct && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-serif font-bold">Products ({filteredProducts.length})</h1>
                <p className="text-xs text-neutral-600">
                  Edit prices, photos, stock, archive or delete products. Changes go live immediately.
                </p>
              </div>
              <div className="flex gap-2">
                {Object.keys(bulkPriceUpdates).length > 0 && (
                  <button
                    onClick={handleBulkPriceSave}
                    className="px-4 py-2.5 bg-emerald-700 text-white text-xs uppercase tracking-wider font-semibold"
                  >
                    Save Bulk Prices ({Object.keys(bulkPriceUpdates).length})
                  </button>
                )}
                <button
                  onClick={() => setActiveTab("add-product")}
                  className="px-4 py-2.5 bg-black text-white text-xs uppercase tracking-wider font-semibold"
                >
                  + Add Product
                </button>
              </div>
            </div>

            {/* Filters */}
            <div className="bg-white border border-black/10 p-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={productSearch}
                  onChange={(e) => {
                    setProductSearch(e.target.value);
                    setProductPage(1);
                  }}
                  placeholder="Search name, SKU..."
                  className="w-full bg-[#F5F5F5] border border-black/15 pl-9 pr-3 py-2.5 text-xs text-black"
                />
              </div>

              <select
                value={productCategoryFilter}
                onChange={(e) => {
                  setProductCategoryFilter(e.target.value);
                  setProductPage(1);
                }}
                className="bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs text-black"
              >
                <option value="All">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>

              <select
                value={productStatusFilter}
                onChange={(e) => {
                  setProductStatusFilter(e.target.value as any);
                  setProductPage(1);
                }}
                className="bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs text-black"
              >
                <option value="active">Active Products</option>
                <option value="archived">Archived Products</option>
                <option value="all">All Products</option>
              </select>
            </div>

            {paginatedProducts.length === 0 ? (
              <div className="bg-white border border-black/10 p-12 text-center text-xs text-neutral-500">
                No products match your filter.
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {paginatedProducts.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white border border-black/10 p-4 flex flex-col justify-between space-y-3"
                  >
                    <div className="space-y-2.5">
                      <div className="relative aspect-[4/5] bg-[#F5F5F5] overflow-hidden">
                        {p.images[0] ? (
                          <Image src={p.images[0]} alt={p.name} fill className="object-cover" />
                        ) : (
                          <div className="h-full flex items-center justify-center text-xs text-neutral-400">
                            No Image
                          </div>
                        )}
                        <span className="absolute top-2 left-2 px-2 py-0.5 bg-black text-white text-[9px] uppercase tracking-wider">
                          {p.category}
                        </span>
                        {p.isArchived && (
                          <span className="absolute top-2 right-2 px-2 py-0.5 bg-amber-600 text-white text-[9px] uppercase tracking-wider">
                            Archived
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 className="text-sm font-serif font-semibold text-black line-clamp-1">
                          {p.name}
                        </h3>
                        <p className="text-[11px] text-neutral-500">
                          Stock: <strong>{p.stockQuantity}</strong> • {p.sizes.join(", ")}
                        </p>
                      </div>

                      {/* Quick inline price editor (bulk price edit) */}
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] font-semibold text-neutral-600">PKR</span>
                        <input
                          type="number"
                          min={1}
                          value={
                            bulkPriceUpdates[p.id] !== undefined
                              ? bulkPriceUpdates[p.id]
                              : String(p.price)
                          }
                          onChange={(e) =>
                            setBulkPriceUpdates((prev) => ({ ...prev, [p.id]: e.target.value }))
                          }
                          className="w-full bg-[#F5F5F5] border border-black/15 px-2.5 py-1.5 text-xs font-mono font-semibold text-black"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-black/10">
                      <button
                        onClick={() => setEditingProduct(p)}
                        className="py-2 bg-black text-white text-[11px] uppercase tracking-wider font-semibold flex items-center justify-center gap-1"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        onClick={() => handleArchiveToggle(p)}
                        className="py-2 border border-black/20 text-black text-[11px] uppercase tracking-wider flex items-center justify-center gap-1 hover:bg-[#F5F5F5]"
                      >
                        {p.isArchived ? (
                          <>
                            <RotateCcw className="w-3 h-3" /> Restore
                          </>
                        ) : (
                          <>
                            <Archive className="w-3 h-3" /> Archive
                          </>
                        )}
                      </button>
                      <button
                        onClick={() => setConfirmDeleteProduct(p)}
                        className="py-2 border border-red-200 bg-red-50 text-red-700 text-[11px] uppercase tracking-wider flex items-center justify-center gap-1"
                      >
                        <Trash2 className="w-3 h-3" /> Del
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {totalProductPages > 1 && (
              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  disabled={productPage <= 1}
                  onClick={() => setProductPage((p) => p - 1)}
                  className="p-2 bg-white border border-black/15 disabled:opacity-40"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <span className="text-xs font-mono">
                  Page {productPage} of {totalProductPages}
                </span>
                <button
                  disabled={productPage >= totalProductPages}
                  onClick={() => setProductPage((p) => p + 1)}
                  className="p-2 bg-white border border-black/15 disabled:opacity-40"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* ================= EDIT PRODUCT VIEW ================= */}
        {activeTab === "products" && editingProduct && (
          <div className="bg-white border border-black/10 p-5 sm:p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-black/10 pb-4">
              <div>
                <h1 className="text-xl font-serif font-bold">Edit Product</h1>
                <p className="text-xs text-neutral-500">{editingProduct.name}</p>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="text-xs underline text-neutral-600 hover:text-black"
              >
                ← Back to Products
              </button>
            </div>
            <ProductForm
              initialProduct={editingProduct}
              categories={categories}
              onSave={handleSaveProduct}
              onCancel={() => setEditingProduct(null)}
            />
          </div>
        )}

        {/* ================= 3. ADD PRODUCT VIEW ================= */}
        {activeTab === "add-product" && (
          <div className="bg-white border border-black/10 p-5 sm:p-8 space-y-6">
            <div className="border-b border-black/10 pb-4">
              <h1 className="text-2xl font-serif font-bold">Add New Product</h1>
              <p className="text-xs text-neutral-600">
                Upload photos from your phone or computer, set your PKR price, sizes, and publish directly to your live store.
              </p>
            </div>
            <ProductForm
              categories={categories}
              onSave={handleSaveProduct}
              onCancel={() => setActiveTab("products")}
            />
          </div>
        )}

        {/* ================= 4. CATEGORIES ================= */}
        {activeTab === "categories" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold">Product Categories</h1>
              <p className="text-xs text-neutral-600">
                Add or remove categories anytime without editing code.
              </p>
            </div>

            <form
              onSubmit={handleAddCategory}
              className="bg-white border border-black/10 p-5 grid grid-cols-1 sm:grid-cols-3 gap-3 items-end"
            >
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Category Name *
                </label>
                <input
                  type="text"
                  required
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Winter Hoodies"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs text-black"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Description (Optional)
                </label>
                <input
                  type="text"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs text-black"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-5 bg-black text-white text-xs uppercase tracking-wider font-semibold"
              >
                + Add Category
              </button>
            </form>

            <div className="bg-white border border-black/10 divide-y divide-black/10">
              {categories.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-semibold text-black">{c.name}</div>
                    <div className="text-[11px] text-neutral-500 font-mono">/{c.slug}</div>
                  </div>
                  <button
                    onClick={() => handleDeleteCategory(c.id)}
                    className="px-3 py-1.5 border border-red-200 bg-red-50 text-red-700 text-xs"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 5. INVENTORY ================= */}
        {activeTab === "inventory" && (
          <div className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h1 className="text-2xl font-serif font-bold">Inventory &amp; Stock</h1>
                <p className="text-xs text-neutral-600">
                  Update stock quantities or mark products In Stock / Out of Stock.
                </p>
              </div>
              <div className="flex gap-2">
                {(["all", "low", "out"] as const).map((f) => (
                  <button
                    key={f}
                    onClick={() => setInventoryFilter(f)}
                    className={`px-3.5 py-2 text-xs uppercase tracking-wider font-semibold border ${
                      inventoryFilter === f
                        ? "bg-black text-white border-black"
                        : "bg-white text-black border-black/15"
                    }`}
                  >
                    {f === "all" ? "All" : f === "low" ? "Low Stock" : "Out of Stock"}
                  </button>
                ))}
              </div>
            </div>

            <div className="bg-white border border-black/10 divide-y divide-black/10">
              {filteredInventory.map((p) => (
                <div
                  key={p.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-black">{p.name}</div>
                    <div className="text-xs text-neutral-500">
                      {p.category} • {formatPKR(p.price)} •{" "}
                      <span
                        className={
                          p.stockQuantity === 0
                            ? "text-red-700 font-semibold"
                            : p.stockQuantity <= 5
                            ? "text-amber-700 font-semibold"
                            : "text-emerald-700 font-semibold"
                        }
                      >
                        {p.stockQuantity === 0
                          ? "Out of Stock"
                          : p.stockQuantity <= 5
                          ? `Low (${p.stockQuantity})`
                          : `In Stock (${p.stockQuantity})`}
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => handleUpdateStock(p.id, p.stockQuantity - 1)}
                      className="px-3 py-2 border border-black/15 text-xs font-semibold"
                    >
                      -1
                    </button>
                    <span className="px-3 font-mono text-sm font-bold">{p.stockQuantity}</span>
                    <button
                      onClick={() => handleUpdateStock(p.id, p.stockQuantity + 5)}
                      className="px-3 py-2 border border-black/15 text-xs font-semibold"
                    >
                      +5
                    </button>
                    <button
                      onClick={() => handleUpdateStock(p.id, 0, false)}
                      className="px-3 py-2 border border-red-200 bg-red-50 text-red-700 text-xs"
                    >
                      Mark Out
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 6. ORDERS ================= */}
        {activeTab === "orders" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-serif font-bold">Orders ({filteredOrders.length})</h1>
              <p className="text-xs text-neutral-600">
                Search orders, inspect delivery details, and update fulfillment statuses.
              </p>
            </div>

            <div className="bg-white border border-black/10 p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Search order #, customer name, or phone..."
                className="bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black"
              />
              <select
                value={orderStatusFilter}
                onChange={(e) => setOrderStatusFilter(e.target.value)}
                className="bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs text-black"
              >
                <option value="All">All Statuses</option>
                <option value="Pending">Pending</option>
                <option value="Confirmed COD">Confirmed</option>
                <option value="Processing">Processing</option>
                <option value="Shipped">Shipped</option>
                <option value="Delivered">Delivered</option>
                <option value="Cancelled">Cancelled</option>
              </select>
            </div>

            <div className="space-y-3">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="bg-white border border-black/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono font-bold text-sm">{ord.orderNumber}</span>
                      <span className="px-2 py-0.5 bg-[#F5F5F5] border border-black/15 text-[10px] uppercase tracking-wider font-semibold">
                        {ord.status}
                      </span>
                    </div>
                    <div className="text-xs text-neutral-600">
                      {ord.customerName} • {ord.customerPhone} • {ord.city}
                    </div>
                    <div className="text-xs font-mono font-bold">{formatPKR(ord.total)}</div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      value={ord.status}
                      onChange={(e) => handleUpdateOrder(ord.id, { status: e.target.value })}
                      className="bg-[#F5F5F5] border border-black/15 px-3 py-2 text-xs text-black"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Confirmed COD">Confirmed</option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => {
                        setSelectedOrder(ord);
                        setOrderNotesDraft(ord.orderNotes || "");
                      }}
                      className="px-4 py-2 bg-black text-white text-xs uppercase tracking-wider font-semibold"
                    >
                      Details
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 7. CUSTOMERS ================= */}
        {activeTab === "customers" && (
          <div className="space-y-5">
            <div>
              <h1 className="text-2xl font-serif font-bold">Customers ({customers.length})</h1>
              <p className="text-xs text-neutral-600">Real customers compiled from placed orders.</p>
            </div>
            <div className="bg-white border border-black/10 divide-y divide-black/10">
              {customers.map((c) => (
                <div key={c.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-semibold">{c.name}</div>
                    <div className="text-xs text-neutral-500">
                      {c.phone} • {c.city} • {c.email}
                    </div>
                  </div>
                  <div className="text-xs font-mono">
                    {c.totalOrders} order(s) • <strong>{formatPKR(c.totalSpent)}</strong>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 8. COUPONS ================= */}
        {activeTab === "coupons" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold">Discount Coupons</h1>
              <p className="text-xs text-neutral-600">Create and review checkout promo codes.</p>
            </div>

            <form
              onSubmit={handleCreateCoupon}
              className="bg-white border border-black/10 p-5 grid grid-cols-1 sm:grid-cols-4 gap-3 items-end"
            >
              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 block mb-1">
                  Code *
                </label>
                <input
                  type="text"
                  required
                  value={newCouponCode}
                  onChange={(e) => setNewCouponCode(e.target.value.toUpperCase())}
                  placeholder="SPOGMAI15"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 block mb-1">
                  Type
                </label>
                <select
                  value={newCouponType}
                  onChange={(e) => setNewCouponType(e.target.value as any)}
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs"
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed (PKR)</option>
                </select>
              </div>
              <div>
                <label className="text-[10px] uppercase tracking-wider text-neutral-500 block mb-1">
                  Value
                </label>
                <input
                  type="number"
                  required
                  value={newCouponValue}
                  onChange={(e) => setNewCouponValue(e.target.value)}
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
              <button
                type="submit"
                className="py-2.5 px-4 bg-black text-white text-xs uppercase tracking-wider font-semibold"
              >
                Create Coupon
              </button>
            </form>

            <div className="bg-white border border-black/10 divide-y divide-black/10">
              {coupons.map((c) => (
                <div key={c.id} className="p-4 flex items-center justify-between text-xs">
                  <div>
                    <span className="font-mono font-bold text-sm">{c.code}</span>
                    <span className="ml-3 text-neutral-600">
                      {c.discountType === "percentage"
                        ? `${c.discountValue}% OFF`
                        : `${formatPKR(c.discountValue)} OFF`}
                    </span>
                  </div>
                  <span className="text-neutral-500">
                    Min order: {formatPKR(c.minOrderAmount || 0)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= 9. STORE SETTINGS ================= */}
        {activeTab === "store-settings" && settings && (
          <form onSubmit={handleSaveSettings} className="bg-white border border-black/10 p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-serif font-bold">Store Settings</h1>
              <p className="text-xs text-neutral-600">
                Manage announcement bar and nationwide shipping rates in PKR.
              </p>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                Top Announcement Bar Text
              </label>
              <input
                type="text"
                value={settings.announcementBarText}
                onChange={(e) => setSettings({ ...settings, announcementBarText: e.target.value })}
                className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Free Shipping Above (PKR)
                </label>
                <input
                  type="number"
                  value={settings.freeShippingThreshold}
                  onChange={(e) =>
                    setSettings({ ...settings, freeShippingThreshold: Number(e.target.value) })
                  }
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Major Cities Fee (PKR)
                </label>
                <input
                  type="number"
                  value={settings.shippingRates.majorCities}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shippingRates: {
                        ...settings.shippingRates,
                        majorCities: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Rest of Pakistan Fee (PKR)
                </label>
                <input
                  type="number"
                  value={settings.shippingRates.restOfPakistan}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      shippingRates: {
                        ...settings.shippingRates,
                        restOfPakistan: Number(e.target.value),
                      },
                    })
                  }
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              className="px-6 py-3 bg-black text-white text-xs uppercase tracking-widest font-semibold"
            >
              Save Store Settings
            </button>
          </form>
        )}

        {/* ================= 10. SEO SETTINGS ================= */}
        {activeTab === "seo-settings" && settings && (
          <form onSubmit={handleSaveSettings} className="bg-white border border-black/10 p-6 space-y-5">
            <div>
              <h1 className="text-2xl font-serif font-bold">SEO &amp; Google Search Settings</h1>
              <p className="text-xs text-neutral-600">
                Control your store&apos;s Google Search title, description, Search Console verification, and Google Analytics 4.
              </p>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                Default Meta Title
              </label>
              <input
                type="text"
                value={settings.defaultMetaTitle || ""}
                onChange={(e) => setSettings({ ...settings, defaultMetaTitle: e.target.value })}
                placeholder="SPOGMAI | Premium Men's Clothing & Menswear in Karachi"
                className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                Default Meta Description
              </label>
              <textarea
                rows={3}
                value={settings.defaultMetaDescription || ""}
                onChange={(e) =>
                  setSettings({ ...settings, defaultMetaDescription: e.target.value })
                }
                className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Google Search Console Verification Code
                </label>
                <input
                  type="text"
                  value={settings.googleVerificationCode || ""}
                  onChange={(e) =>
                    setSettings({ ...settings, googleVerificationCode: e.target.value })
                  }
                  placeholder="Paste code from Google Search Console"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
              <div>
                <label className="text-[11px] uppercase tracking-wider text-neutral-600 block mb-1">
                  Google Analytics 4 Measurement ID
                </label>
                <input
                  type="text"
                  value={settings.ga4MeasurementId || ""}
                  onChange={(e) => setSettings({ ...settings, ga4MeasurementId: e.target.value })}
                  placeholder="G-XXXXXXXXXX"
                  className="w-full bg-[#F5F5F5] border border-black/15 px-3 py-2.5 text-xs font-mono"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={settings.allowIndexing !== false}
                onChange={(e) => setSettings({ ...settings, allowIndexing: e.target.checked })}
                className="w-4 h-4 accent-black"
              />
              <span>Allow Google and other search engines to index this website</span>
            </label>

            <button
              type="submit"
              className="px-6 py-3 bg-black text-white text-xs uppercase tracking-widest font-semibold"
            >
              Save SEO Settings
            </button>
          </form>
        )}

        {/* ================= 11. SECURITY & AUDIT LOGS ================= */}
        {activeTab === "security" && (
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-serif font-bold">Security &amp; Backups</h1>
              <p className="text-xs text-neutral-600">
                Change your administrator password, download store backups, and review activity logs.
              </p>
            </div>

            <form
              onSubmit={handleChangePassword}
              className="bg-white border border-black/10 p-6 space-y-4 max-w-xl"
            >
              <h2 className="text-sm font-serif font-bold uppercase tracking-wider">
                Change Administrator Password
              </h2>
              <p className="text-xs text-neutral-500">
                Minimum 12 characters with uppercase, lowercase, number, and special symbol.
              </p>
              <input
                type="password"
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="Current Password"
                className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs"
              />
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New Strong Password"
                className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs"
              />
              <input
                type="password"
                required
                value={confirmNewPassword}
                onChange={(e) => setConfirmNewPassword(e.target.value)}
                placeholder="Confirm New Password"
                className="w-full bg-[#F5F5F5] border border-black/15 px-3.5 py-2.5 text-xs"
              />
              <button
                type="submit"
                className="px-6 py-3 bg-black text-white text-xs uppercase tracking-widest font-semibold"
              >
                Update Password
              </button>
            </form>

            <div className="bg-white border border-black/10 p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-serif font-bold uppercase tracking-wider">
                  Download Store Backup (JSON)
                </h2>
                <p className="text-xs text-neutral-500">
                  Save a local snapshot of products, orders, and settings. Supabase also maintains database backups in your Supabase dashboard.
                </p>
              </div>
              <a
                href="/api/admin/backup"
                download
                className="px-5 py-3 bg-black text-white text-xs uppercase tracking-wider font-semibold inline-flex items-center gap-2 self-start"
              >
                <Download className="w-4 h-4" />
                <span>Download Backup</span>
              </a>
            </div>

            <div className="bg-white border border-black/10 p-6 space-y-3">
              <h2 className="text-sm font-serif font-bold uppercase tracking-wider">
                Recent Admin Activity Logs
              </h2>
              {auditLogs.length === 0 ? (
                <p className="text-xs text-neutral-500">No audit logs recorded yet.</p>
              ) : (
                <div className="divide-y divide-black/10 text-xs">
                  {auditLogs.slice(0, 20).map((log) => (
                    <div key={log.id} className="py-2.5 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                      <div>
                        <span className="font-mono font-semibold">{log.action}</span>{" "}
                        <span className="text-neutral-500">by {log.adminUsername}</span>
                      </div>
                      <div className="text-[11px] text-neutral-400 font-mono">
                        {new Date(log.createdAt).toLocaleString()}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </main>

      {/* ================= CONFIRM DELETE MODAL ================= */}
      {confirmDeleteProduct && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white border border-black/20 p-6 max-w-md w-full space-y-4">
            <div className="flex items-center gap-2 text-red-700">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-serif font-bold">Delete Product Permanently?</h3>
            </div>
            <p className="text-xs text-neutral-600 leading-relaxed">
              Are you sure you want to permanently delete{" "}
              <strong className="text-black">{confirmDeleteProduct.name}</strong>? Historical completed order records will be preserved. If you only want to hide it from customers, choose Archive instead.
            </p>
            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setConfirmDeleteProduct(null)}
                className="flex-1 py-2.5 border border-black/20 text-xs uppercase tracking-wider font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeleteProduct}
                className="flex-1 py-2.5 bg-red-700 text-white text-xs uppercase tracking-wider font-semibold"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ORDER DETAILS MODAL ================= */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-black/20 p-6 max-w-lg w-full space-y-4 my-8">
            <div className="flex items-center justify-between border-b border-black/10 pb-3">
              <div>
                <div className="font-mono font-bold text-base">{selectedOrder.orderNumber}</div>
                <div className="text-xs text-neutral-500">
                  {new Date(selectedOrder.createdAt).toLocaleString()}
                </div>
              </div>
              <button onClick={() => setSelectedOrder(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="text-xs space-y-1 bg-[#F5F5F5] p-3.5 border border-black/10">
              <div>
                <strong>Customer:</strong> {selectedOrder.customerName}
              </div>
              <div>
                <strong>Phone:</strong> {selectedOrder.customerPhone}
              </div>
              <div>
                <strong>Email:</strong> {selectedOrder.customerEmail}
              </div>
              <div>
                <strong>Address:</strong> {selectedOrder.shippingAddress}, {selectedOrder.city}
              </div>
              <div>
                <strong>Payment:</strong> {selectedOrder.paymentMethod} ({selectedOrder.paymentStatus})
              </div>
            </div>

            <div className="space-y-2">
              <div className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500">
                Purchased Items
              </div>
              {selectedOrder.items.map((it, idx) => (
                <div
                  key={idx}
                  className="flex justify-between text-xs border-b border-black/5 pb-2"
                >
                  <span>
                    {it.productName} ({it.size}) × {it.quantity}
                  </span>
                  <span className="font-mono font-semibold">
                    {formatPKR(it.price * it.quantity)}
                  </span>
                </div>
              ))}
              <div className="flex justify-between text-sm font-bold pt-1">
                <span>Order Total</span>
                <span className="font-mono">{formatPKR(selectedOrder.total)}</span>
              </div>
            </div>

            <div className="space-y-2 pt-2">
              <label className="text-[11px] uppercase tracking-wider font-semibold text-neutral-500 block">
                Internal Order Notes
              </label>
              <textarea
                rows={2}
                value={orderNotesDraft}
                onChange={(e) => setOrderNotesDraft(e.target.value)}
                className="w-full bg-[#F5F5F5] border border-black/15 p-2.5 text-xs"
              />
              <button
                onClick={() => handleUpdateOrder(selectedOrder.id, { internalNotes: orderNotesDraft })}
                className="px-4 py-2 bg-black text-white text-xs uppercase tracking-wider font-semibold"
              >
                Save Note
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
