import { useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useLocation, useNavigate } from "react-router-dom";
import { LogOut, Menu, User, ChevronDown } from "lucide-react";
import type { RootState } from "@/store";
import { logoutState } from "@/store/slices/authSlice";
import { toggleMobileMenu } from "@/store/slices/uiSlice";
import { authApi } from "@/services/apiServices";

export function AppHeader() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const user = useSelector((s: RootState) => s.auth.user);
  const refreshToken = useSelector((s: RootState) => s.auth.refreshToken);
  const [menuOpen, setMenuOpen] = useState(false);

  const pageTitle =
    location.pathname
      .split("/")
      .filter(Boolean)
      .map((seg) => seg.replace(/-/g, " "))
      .map((seg) => seg.charAt(0).toUpperCase() + seg.slice(1))
      .join(" / ") || "Dashboard";

  const handleLogout = async () => {
    try {
      if (refreshToken) {
        await authApi.logout(refreshToken);
      }
    } catch {
      // Ignore network errors on logout
    } finally {
      dispatch(logoutState());
      navigate("/login");
    }
  };

  return (
    <header className="flex h-16 shrink-0 items-center justify-between border-b border-slate-200 bg-white px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => dispatch(toggleMobileMenu())}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 lg:hidden"
        >
          <Menu className="h-5 w-5" />
        </button>
        <div className="text-sm font-medium text-slate-500">
          StockPilot <span className="mx-1.5 text-slate-300">/</span>
          <span className="text-slate-900">{pageTitle}</span>
        </div>
      </div>

      <div className="relative">
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          className="flex items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-sm hover:bg-slate-100"
        >
          <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-600 text-xs font-semibold text-white">
            {user?.firstName?.[0] ?? "U"}
          </div>
          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-slate-900">{user?.fullName ?? "User"}</p>
            <p className="text-[11px] text-slate-500">{user?.roles?.[0] ?? ""}</p>
          </div>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </button>

        {menuOpen && (
          <div className="absolute right-0 z-40 mt-2 w-48 rounded-xl border border-slate-200 bg-white py-1 shadow-lg">
            <button
              type="button"
              onClick={() => {
                setMenuOpen(false);
                navigate("/settings");
              }}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
            >
              <User className="h-4 w-4 text-slate-400" />
              Profile & Settings
            </button>
            <hr className="my-1 border-slate-100" />
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-rose-600 hover:bg-rose-50"
            >
              <LogOut className="h-4 w-4" />
              Sign out
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
