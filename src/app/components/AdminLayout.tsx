import { useState, useEffect } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  Image,
  MessageSquare,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import clsx from "clsx";
import { getSession, signOut, onAuthStateChange } from "../../lib/supabase/auth";
import type { Session } from "@supabase/supabase-js";

const navItems = [
  { to: "/admin/programs", label: "프로그램", icon: BookOpen },
  { to: "/admin/instructors", label: "강사진", icon: Users },
  { to: "/admin/gallery", label: "갤러리", icon: Image },
  { to: "/admin/inquiries", label: "문의", icon: MessageSquare },
];

export default function AdminLayout() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    getSession().then((s) => {
      setSession(s);
      setLoading(false);
      if (!s) navigate("/admin/login", { replace: true });
    });

    const { unsubscribe } = onAuthStateChange((s) => {
      setSession(s);
      if (!s) navigate("/admin/login", { replace: true });
    });

    return () => unsubscribe();
  }, [navigate]);

  useEffect(() => {
    setMobileMenuOpen(false);
  }, [location]);

  const handleSignOut = async () => {
    await signOut();
    navigate("/admin/login", { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-black" />
      </div>
    );
  }

  if (!session) return null;

  return (
    <div className="min-h-screen flex bg-gray-50">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-60 fixed inset-y-0 left-0 bg-white border-r border-gray-200 z-40">
        <div className="p-6 border-b border-gray-200">
          <Link to="/admin/programs" className="flex items-center gap-2">
            <LayoutDashboard size={20} />
            <span className="font-bold text-lg tracking-tight">관리자</span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={clsx(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors",
                location.pathname === item.to
                  ? "bg-black text-white"
                  : "text-gray-600 hover:bg-gray-100 hover:text-black",
              )}
            >
              <item.icon size={18} />
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-gray-200 space-y-2">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 hover:text-black transition-colors"
          >
            사이트로 이동
          </Link>
          <button
            onClick={handleSignOut}
            className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-gray-500 hover:bg-gray-100 hover:text-red-600 transition-colors w-full text-left"
          >
            <LogOut size={18} />
            로그아웃
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-white border-b border-gray-200 px-4 h-14 flex items-center justify-between">
        <Link to="/admin/programs" className="flex items-center gap-2">
          <LayoutDashboard size={18} />
          <span className="font-bold">관리자</span>
        </Link>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2">
          {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </header>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-40 bg-white pt-14">
          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className={clsx(
                  "flex items-center gap-3 px-3 py-3 rounded-lg text-sm font-medium",
                  location.pathname === item.to
                    ? "bg-black text-white"
                    : "text-gray-600 hover:bg-gray-100",
                )}
              >
                <item.icon size={18} />
                {item.label}
              </Link>
            ))}
            <hr className="my-3" />
            <Link
              to="/"
              className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-gray-500"
            >
              사이트로 이동
            </Link>
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 px-3 py-3 rounded-lg text-sm text-red-500 w-full text-left"
            >
              <LogOut size={18} />
              로그아웃
            </button>
          </nav>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 md:ml-60 pt-14 md:pt-0">
        <main className="p-4 md:p-8 max-w-6xl">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
