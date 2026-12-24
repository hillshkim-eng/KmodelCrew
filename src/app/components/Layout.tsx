import { useState, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router';
import { ChevronLeft, ChevronRight, Menu, X, Instagram, Phone, Settings } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import clsx from 'clsx';
import { ScrollToTop } from './ScrollToTop';
import { PolicyLinks } from './PolicyLinks';

const navItems = [
  { to: '/models', label: 'Instructor', isActive: (pathname: string) => pathname.startsWith('/models') },
  { to: '/programs', label: 'Program', isActive: (pathname: string) => pathname.startsWith('/programs') },
  { to: '/gallery', label: 'Gallery', isActive: (pathname: string) => pathname === '/gallery' },
  { to: '/about', label: 'About', isActive: (pathname: string) => pathname === '/about' },
  { to: '/contact', label: 'Contact', isActive: (pathname: string) => pathname === '/contact' },
];

export function Layout() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const location = useLocation();

  // Close menu on route change
  useEffect(() => {
    setIsMenuOpen(false);
  }, [location]);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const toggleSidebar = () => setIsSidebarOpen((open) => !open);

  const showFooter =
    location.pathname.startsWith('/models') || location.pathname.startsWith('/programs');

  const navLinkClass = (active: boolean) =>
    clsx(
      "border-l-2 pl-4 text-xl font-black uppercase leading-tight tracking-normal transition-colors duration-200 lg:text-2xl",
      active
        ? "border-[var(--color-foudre-pink)] text-[var(--color-foudre-pink)]"
        : "border-transparent text-[rgba(0,82,45,0.62)] hover:border-[var(--color-foudre-pink)] hover:text-[var(--color-deep-forest)]",
    );

  const mainPanelClass = isSidebarOpen
    ? "md:ml-72 md:w-[calc(100%-18rem)] lg:ml-80 lg:w-[calc(100%-20rem)]"
    : "md:ml-16 md:w-[calc(100%-4rem)]";

  return (
    <div className="min-h-screen flex bg-[var(--color-pale-canvas)] text-[var(--color-deep-forest)] font-sans">
      <ScrollToTop />

      {/* Desktop Sidebar (Left Menu) */}
      <aside
        className={clsx(
          "fixed inset-y-0 left-0 z-40 hidden flex-col justify-between overflow-visible border-r border-[rgba(0,82,45,0.18)] bg-[var(--color-pale-canvas)] py-8 transition-[width,padding] duration-300 ease-in-out md:flex",
          isSidebarOpen ? "w-72 px-7 lg:w-80" : "w-16 px-2",
        )}
      >
        <button
          type="button"
          onClick={toggleSidebar}
          aria-label={isSidebarOpen ? "사이드바 닫기" : "사이드바 열기"}
          title={isSidebarOpen ? "사이드바 닫기" : "사이드바 열기"}
          className="absolute -right-4 top-8 z-50 inline-flex h-9 w-9 items-center justify-center rounded-full border border-[rgba(0,82,45,0.18)] bg-white text-[var(--color-deep-forest)] shadow-sm transition-colors hover:border-[var(--color-foudre-pink)] hover:text-[var(--color-foudre-pink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-foudre-pink)]"
        >
          {isSidebarOpen ? <ChevronLeft size={18} /> : <ChevronRight size={18} />}
        </button>

        <div>
          {/* Logo */}
          <Link
            to="/"
            aria-label="홈으로 이동"
            className={clsx(
              "bg-white border-[var(--color-foudre-pink)] transition-all duration-300",
              isSidebarOpen
                ? "mb-20 block rounded-[20px] border-b-4 p-3"
                : "mx-auto mb-14 flex h-11 w-11 items-center justify-center rounded-[12px] border-b-2 font-[var(--font-beni)] text-3xl font-black leading-none text-[var(--color-foudre-pink)]",
            )}
          >
            {isSidebarOpen ? (
              <img src="/logo.png" alt="K Model Crew Academy & Agency" className="w-full h-auto" />
            ) : (
              <span aria-hidden="true">K</span>
            )}
          </Link>

          {/* Navigation */}
          {isSidebarOpen && (
            <nav className="flex min-h-[28rem] flex-col justify-between">
              {navItems.map((item) => (
                <Link key={item.to} to={item.to} className={navLinkClass(item.isActive(location.pathname))}>
                  {item.label}
                </Link>
              ))}
            </nav>
          )}
        </div>

        {/* Sidebar Footer */}
        <div className={clsx("border-t border-[rgba(0,82,45,0.18)] pt-6", !isSidebarOpen && "flex justify-center")}>
          <Link
            to="/admin"
            aria-label="Admin"
            title="Admin"
            className={clsx(
              "flex items-center text-xs text-[rgba(0,82,45,0.62)] transition-colors hover:text-[var(--color-foudre-pink)] uppercase tracking-normal font-bold",
              isSidebarOpen ? "gap-2" : "h-10 w-10 justify-center",
            )}
          >
            <Settings size={14} />
            {isSidebarOpen && "Admin"}
          </Link>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 bg-[var(--color-pale-canvas)] border-b border-[rgba(0,82,45,0.18)] px-5 h-16 flex justify-between items-center">
        <Link to="/" className="bg-white px-2 py-1 rounded-[10px] border-b-2 border-[var(--color-foudre-pink)]"><img src="/logo.png" alt="K Model Crew" className="h-9 w-auto" /></Link>
        <button 
          onClick={toggleMenu} 
          className="p-2 -mr-2 text-[var(--color-deep-forest)] hover:text-[var(--color-foudre-pink)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-foudre-pink)]"
          aria-label="Toggle menu"
        >
          {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </header>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div
            initial={{ opacity: 0, x: '100%' }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: '100%' }}
            transition={{ type: "tween", duration: 0.3, ease: "easeInOut" }}
            className="fixed inset-0 bg-[var(--color-pale-canvas)] text-[var(--color-deep-forest)] z-40 flex flex-col pt-24 px-8 md:hidden"
          >
            <nav className="flex flex-col space-y-6">
              {navItems.map((item) => (
                <Link key={item.to} to={item.to} className="font-[var(--font-beni)] text-5xl uppercase leading-[0.85] hover:text-[var(--color-foudre-pink)]">
                  {item.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto pb-12">
               <div className="flex space-x-6 mb-6">
                <a href="https://www.instagram.com/kmodel_crew/" target="_blank" rel="noopener noreferrer" className="text-[rgba(0,82,45,0.62)] hover:text-[var(--color-foudre-pink)] transition-colors"><Instagram size={28} /></a>
                <a href="https://blog.naver.com/kookminkma2019" target="_blank" rel="noopener noreferrer" className="text-[rgba(0,82,45,0.62)] hover:text-[var(--color-foudre-pink)] transition-colors">
                  <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor"><path d="M16.273 12.845 7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845Z"/></svg>
                </a>
                <a href="tel:02-6369-2580" className="text-[rgba(0,82,45,0.62)] hover:text-[var(--color-foudre-pink)] transition-colors"><Phone size={28} /></a>
               </div>
               <a href="tel:02-6369-2580" className="block text-sm text-[rgba(0,82,45,0.62)] mb-4 hover:text-[var(--color-foudre-pink)] transition-colors">02.6369.2580</a>
               <PolicyLinks className="mb-3" />
               <p className="text-xs text-[rgba(0,82,45,0.5)] uppercase tracking-normal">
                 Copyright ⓒ 2026 K Model Crew All rights reserved.
               </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content Area (Right Panel) */}
      <div className={clsx("flex min-h-screen w-full flex-1 flex-col transition-[margin,width] duration-300", mainPanelClass)}>
        <main className="flex-grow pt-16 md:pt-0">
          <Outlet />
        </main>
        
        {/* Footer - Only on /models and /programs */}
        {showFooter && (
          <footer className="bg-[var(--color-deep-forest)] text-[var(--color-pale-canvas)] py-12 px-6 md:px-12 border-t border-[rgba(0,82,45,0.18)]">
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-sm text-[rgba(255,248,246,0.72)]">
                 <div>
                    <p className="font-bold text-[var(--color-pale-canvas)] uppercase tracking-normal mb-2">Contact</p>
                    <a href="tel:02-6369-2580" className="block hover:text-[var(--color-bubblegum-blush)] transition-colors">02.6369.2580</a>
                 </div>
                 <div>
                    <p className="font-bold text-[var(--color-pale-canvas)] uppercase tracking-normal mb-2">Follow</p>
                    <div className="flex items-center gap-4">
                      <a href="https://www.instagram.com/k_modelcrew" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-[var(--color-bubblegum-blush)] transition-colors">
                        <Instagram size={20} /> 교수 및 강사진
                      </a>
                      <a href="https://blog.naver.com/kookminkma2019" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 hover:text-[var(--color-bubblegum-blush)] transition-colors">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor"><path d="M16.273 12.845 7.376 0H0v24h7.727V11.155L16.624 24H24V0h-7.727v12.845Z"/></svg>
                        Blog
                      </a>
                    </div>
                 </div>
                 <div className="md:text-right">
                    <PolicyLinks tone="dark" className="mb-3 justify-start md:justify-end" />
                    <p className="text-[10px] text-[rgba(255,248,246,0.52)] tracking-normal">Copyright ⓒ 2026 K Model Crew All rights reserved.</p>
                 </div>
             </div>
          </footer>
        )}
      </div>
    </div>
  );
}
