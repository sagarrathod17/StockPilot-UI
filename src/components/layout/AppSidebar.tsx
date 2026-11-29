import { NavLink } from "react-router-dom";
import { useSelector, useDispatch } from "react-redux";
import {
  LayoutDashboard,
  Package,
  Tags,
  Bookmark,
  Warehouse,
  Boxes,
  ArrowLeftRight,
  Truck,
  ClipboardList,
  PackageCheck,
  ShoppingCart,
  BarChart3,
  Users,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import type { RootState } from "@/store";
import { toggleSidebar, closeMobileMenu } from "@/store/slices/uiSlice";
import { cn } from "@/lib/utils";

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  roles?: string[];
}

const navItems: NavItem[] = [
  { label: "Dashboard", to: "/dashboard", icon: LayoutDashboard },
  { label: "Products", to: "/products", icon: Package },
  { label: "Categories", to: "/categories", icon: Tags },
  { label: "Brands", to: "/brands", icon: Bookmark },
  { label: "Warehouses", to: "/warehouses", icon: Warehouse },
  { label: "Inventory", to: "/inventory", icon: Boxes },
  { label: "Stock Transfers", to: "/transfers", icon: ArrowLeftRight },
  { label: "Suppliers", to: "/suppliers", icon: Truck },
  { label: "Purchase Orders", to: "/purchase-orders", icon: ClipboardList },
  { label: "Goods Receipts", to: "/goods-receipts", icon: PackageCheck },
  { label: "Sales", to: "/sales", icon: ShoppingCart },
  { label: "Reports", to: "/reports", icon: BarChart3, roles: ["Super Admin", "Admin", "Warehouse Manager", "Accountant"] },
  { label: "Users", to: "/users", icon: Users, roles: ["Super Admin", "Admin"] },
  { label: "Settings", to: "/settings", icon: Settings },
];

export function AppSidebar() {
  const dispatch = useDispatch();
  const collapsed = useSelector((s: RootState) => s.ui.sidebarCollapsed);
  const mobileOpen = useSelector((s: RootState) => s.ui.mobileMenuOpen);
  const userRoles = useSelector((s: RootState) => s.auth.user?.roles ?? []);

  const visibleItems = navItems.filter((item) => {
    if (!item.roles) return true;
    return item.roles.some((r) => userRoles.includes(r));
  });

  const content = (
    <div className="flex h-full flex-col bg-[#0f172a] text-slate-200">
      <div className="flex h-16 items-center justify-between border-b border-slate-800 px-4">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600 font-bold text-white">
            SP
          </div>
          {!collapsed && (
            <span className="truncate text-base font-semibold tracking-tight text-white">
              StockPilot
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          className="hidden rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:inline-flex"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        </button>

        <button
          type="button"
          onClick={() => dispatch(closeMobileMenu())}
          className="rounded-md p-1 text-slate-400 hover:bg-slate-800 hover:text-white lg:hidden"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-2.5 py-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              onClick={() => dispatch(closeMobileMenu())}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  isActive
                    ? "bg-blue-600 text-white"
                    : "text-slate-300 hover:bg-slate-800/80 hover:text-white",
                  collapsed && "justify-center px-2"
                )
              }
              title={collapsed ? item.label : undefined}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.label}</span>}
            </NavLink>
          );
        })}
      </nav>
    </div>
  );

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 border-r border-slate-800 transition-all duration-200 lg:block",
          collapsed ? "w-16" : "w-64"
        )}
      >
        {content}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => dispatch(closeMobileMenu())}
          />
          <aside className="relative z-10 w-64">{content}</aside>
        </div>
      )}
    </>
  );
}
