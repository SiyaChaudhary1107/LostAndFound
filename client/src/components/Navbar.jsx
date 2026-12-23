import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  PlusCircle,
  Search,
  Shield,
  User,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, unreadCount, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    function handleClickOutside(e) {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProfileOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    setProfileOpen(false);
    navigate('/');
  }

  const desktopLink = ({ isActive }) =>
    `whitespace-nowrap px-3 py-2 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'bg-white/15 text-white'
        : 'text-slate-300 hover:text-white hover:bg-white/10'
    }`;

  const mobileLink = ({ isActive }) =>
    `flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'bg-white/15 text-white'
        : 'text-slate-200 hover:bg-white/10 hover:text-white'
    }`;

  const firstName = user?.name ? user.name.trim().split(' ')[0] : 'Account';

  return (
    <header className="sticky top-0 z-40 bg-[#0F172A] text-white border-b border-white/10 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
          onClick={() => {
            setMenuOpen(false);
            setProfileOpen(false);
          }}
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shadow-sm">
            LF
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-tight">
              ABES Lost &amp; Found
            </div>
            <div className="text-[11px] text-slate-400 font-medium">
              ABES Engineering College
            </div>
          </div>
        </Link>

        {/* Desktop navigation */}
        <nav className="hidden lg:flex items-center gap-1">
          <NavLink to="/" end className={desktopLink}>
            Home
          </NavLink>
          <NavLink to="/items" className={desktopLink}>
            Browse Items
          </NavLink>
          <Link
            to="/post?type=lost"
            className="whitespace-nowrap px-3 py-2 text-sm font-medium rounded-lg text-rose-300 hover:text-rose-200 hover:bg-rose-500/10 transition-colors"
          >
            Report Lost
          </Link>
          <Link
            to="/post?type=found"
            className="whitespace-nowrap px-3 py-2 text-sm font-medium rounded-lg text-emerald-300 hover:text-emerald-200 hover:bg-emerald-500/10 transition-colors"
          >
            Report Found
          </Link>

          {user ? (
            <>
              <Link
                to="/notifications"
                className="relative ml-2 p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              <div className="relative ml-1" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 whitespace-nowrap px-3 py-1.5 text-sm font-medium rounded-lg border border-white/20 bg-white/5 hover:bg-white/10 transition-colors"
                  aria-expanded={profileOpen}
                >
                  <User className="w-4 h-4 text-blue-300" />
                  <span>{firstName}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white text-gray-800 border border-gray-200 rounded-xl shadow-xl py-1.5 z-50">
                    <div className="px-4 py-2.5 border-b border-gray-100">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {user.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">{user.email}</div>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      My Profile &amp; Posts
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      >
                        <Shield className="w-4 h-4 text-blue-600" />
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50 transition-colors border-t border-gray-100 mt-1 pt-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-2 pl-3 border-l border-white/15">
              <NavLink to="/login" className={desktopLink}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="whitespace-nowrap bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white px-4 py-2 text-sm font-semibold rounded-lg transition-all shadow-sm"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile/tablet controls */}
        <div className="flex lg:hidden items-center gap-1.5">
          <Link
            to="/items"
            className="p-2 rounded-lg text-slate-300 hover:bg-white/10"
            aria-label="Search items"
          >
            <Search className="w-5 h-5" />
          </Link>
          {user && (
            <Link
              to="/notifications"
              className="relative p-2 rounded-lg text-slate-200 hover:bg-white/10"
              aria-label="Notifications"
              onClick={() => setMenuOpen(false)}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded-full bg-rose-500 text-white text-[10px] font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            className="inline-flex items-center justify-center p-2 rounded-lg border border-white/20 hover:bg-white/10"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle menu"
            aria-expanded={menuOpen}
          >
            {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile/tablet drawer */}
      {menuOpen && (
        <nav className="lg:hidden border-t border-white/10 bg-[#1E293B] px-4 py-3 space-y-1">
          <NavLink to="/" end className={mobileLink} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/items" className={mobileLink} onClick={() => setMenuOpen(false)}>
            Browse Items
          </NavLink>
          <Link
            to="/post?type=lost"
            className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg text-rose-300 hover:bg-white/10"
            onClick={() => setMenuOpen(false)}
          >
            <PlusCircle className="w-4 h-4" />
            Report Lost
          </Link>
          <Link
            to="/post?type=found"
            className="flex items-center gap-2 px-3 py-2.5 text-sm font-medium rounded-lg text-emerald-300 hover:bg-white/10"
            onClick={() => setMenuOpen(false)}
          >
            <PlusCircle className="w-4 h-4" />
            Report Found
          </Link>

          {user ? (
            <>
              <NavLink to="/profile" className={mobileLink} onClick={() => setMenuOpen(false)}>
                My Profile &amp; Posts
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={mobileLink} onClick={() => setMenuOpen(false)}>
                  Admin Dashboard
                </NavLink>
              )}
              <div className="pt-2 mt-2 border-t border-white/10">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 border border-white/25 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4" />
                  Logout ({firstName})
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 mt-2 border-t border-white/10">
              <NavLink
                to="/login"
                className="inline-flex items-center justify-center border border-white/25 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-white/10"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="inline-flex items-center justify-center bg-blue-600 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-blue-500"
                onClick={() => setMenuOpen(false)}
              >
                Register
              </NavLink>
            </div>
          )}
        </nav>
      )}
    </header>
  );
}
