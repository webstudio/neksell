import { Link, useLocation, Redirect } from "wouter";
import {
  LayoutDashboard, Package, ShoppingBag, Wallet, Megaphone,
  ChevronRight, LogOut, ExternalLink, Menu, X, Tag, Crown, LifeBuoy, ShieldCheck, Building2,
} from "lucide-react";
import { useState } from "react";
import { useAuth } from "../lib/auth";

type NavItem =
  | { href: string; label: string; icon: React.ElementType }
  | { section: string };

const NAV: NavItem[] = [
  { href: "/seller/dashboard",     label: "Dashboard",      icon: LayoutDashboard },
  { href: "/seller/products",      label: "My Products",    icon: Package },
  { href: "/seller/orders",        label: "Orders",         icon: ShoppingBag },
  { href: "/seller/wallet",        label: "Wallet",         icon: Wallet },
  { href: "/seller/membership",    label: "Membership",     icon: Crown },
  { href: "/seller/verification",  label: "Verification",   icon: ShieldCheck },
  { href: "/seller/b2b",           label: "B2B Vendor",     icon: Building2 },
  { section: "Marketing" },
  { href: "/seller/ads",          label: "Ad Campaigns",   icon: Megaphone },
  { href: "/seller/coupons",      label: "Promo Codes",    icon: Tag },
  { section: "Help" },
  { href: "/seller/support",      label: "Support",        icon: LifeBuoy },
];

function Sidebar({ onClose }: { onClose?: () => void }) {
  const [location] = useLocation();
  const { user, logout } = useAuth();

  return (
    <div className="flex flex-col h-full bg-slate-900 text-slate-100 w-64">
      <div className="px-5 py-5 border-b border-slate-800 flex items-center justify-between">
        <div>
          <span className="text-orange-400 font-extrabold text-lg tracking-tight">NekSell</span>
          <span className="ml-2 text-xs font-semibold text-slate-500 uppercase tracking-widest">Seller</span>
        </div>
        {onClose && (
          <button onClick={onClose} className="text-slate-400 hover:text-white lg:hidden">
            <X className="w-5 h-5" />
          </button>
        )}
      </div>

      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map((item, i) => {
          if ("section" in item) {
            return (
              <p key={`section-${i}`} className="px-3 pt-4 pb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-600">
                {item.section}
              </p>
            );
          }
          const { href, label, icon: Icon } = item;
          const active = location === href || location.startsWith(href + "/");
          return (
            <Link
              key={href}
              href={href}
              onClick={onClose}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "bg-orange-500 text-white shadow-sm"
                  : "text-slate-400 hover:text-white hover:bg-slate-800"
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="flex-1 truncate">{label}</span>
              {active && <ChevronRight className="w-3.5 h-3.5 ml-auto opacity-70 shrink-0" />}
            </Link>
          );
        })}
      </nav>

      <div className="px-3 py-4 border-t border-slate-800 space-y-1">
        <Link
          href="/"
          className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-800 transition-all"
        >
          <ExternalLink className="w-4 h-4" />
          Back to Store
        </Link>
        {user && (
          <div className="px-3 py-2.5 flex items-center gap-3">
            <div className="w-7 h-7 rounded-full bg-orange-500 flex items-center justify-center text-xs font-bold text-white shrink-0">
              {user.name?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-slate-200 truncate">{user.name}</p>
              <p className="text-xs text-slate-500 truncate">{user.email}</p>
            </div>
            <button
              onClick={() => logout()}
              className="text-slate-500 hover:text-red-400 transition-colors"
              title="Logout"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SellerLayout({ children }: { children: React.ReactNode }) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const { user, token, isLoading } = useAuth();

  if (!token) return <Redirect to="/login" />;
  if (isLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-gray-50">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gray-300 border-t-gray-700" />
      </div>
    );
  }
  if (!user || user.role !== "seller") return <Redirect to="/" />;

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <div className="hidden lg:flex flex-col shrink-0">
        <Sidebar />
      </div>

      {sidebarOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <div className="relative flex-shrink-0 z-10">
            <Sidebar onClose={() => setSidebarOpen(false)} />
          </div>
        </div>
      )}

      <div className="flex-1 flex flex-col min-w-0 overflow-auto">
        <div className="lg:hidden flex items-center gap-3 px-4 h-14 bg-white border-b border-gray-200 shrink-0">
          <button onClick={() => setSidebarOpen(true)} className="text-gray-500">
            <Menu className="w-5 h-5" />
          </button>
          <span className="text-orange-500 font-extrabold text-base tracking-tight">NekSell</span>
          <span className="text-xs font-semibold text-gray-400 uppercase tracking-widest">Seller</span>
        </div>
        <main className="flex-1 p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
