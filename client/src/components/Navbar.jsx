import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  ChevronDown,
  LogOut,
  Menu,
  Plus,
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

  // Close profile dropdown on outside click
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
        : 'text-gray-200 hover:text-white hover:bg-white/10'
    }`;

  const mobileLink = ({ isActive }) =>
    `flex items-center justify-between px-3 py-2.5 text-sm font-medium rounded-lg transition-colors ${
      isActive
        ? 'bg-white/15 text-white'
        : 'text-gray-100 hover:bg-white/10 hover:text-white'
    }`;

  const firstName = user?.name ? user.name.trim().split(' ')[0] : 'Account';

  return (
    <header className="sticky top-0 z-40 bg-navy text-white border-b-[3px] border-campusRed shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
        {/* Brand logo text */}
        <Link
          to="/"
          className="flex items-center gap-2.5 shrink-0 whitespace-nowrap"
          onClick={() => {
            setMenuOpen(false);
            setProfileOpen(false);
          }}
        >
          <div className="w-8 h-8 rounded-lg bg-white text-navy font-bold text-xs flex items-center justify-center shadow-sm">
            LF
          </div>
          <div className="leading-tight">
            <div className="text-[15px] font-bold tracking-tight">
              ABES Lost &amp; Found
            </div>
            <div className="text-[11px] text-gray-300 font-medium">
              ABES Engineering College
            </div>
          </div>
        </Link>

        {/* Desktop navigation (collapses at <1024px so tablet never wraps) */}
        <nav className="hidden lg:flex items-center gap-1.5">
          <NavLink to="/" end className={desktopLink}>
            Home
          </NavLink>
          <NavLink to="/items" className={desktopLink}>
            Browse Items
          </NavLink>

          {user ? (
            <>
              <NavLink
                to="/post"
                className="ml-1 whitespace-nowrap inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium rounded-lg bg-white/10 text-white hover:bg-white/20 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Post Item
              </NavLink>

              {/* Notification bell */}
              <Link
                to="/notifications"
                className="relative ml-1 p-2 rounded-lg text-gray-200 hover:text-white hover:bg-white/10 transition-colors"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 flex items-center justify-center rounded-full bg-campusRed text-white text-[10px] font-bold leading-none">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </Link>

              {/* Profile dropdown menu */}
              <div className="relative ml-1" ref={dropdownRef}>
                <button
                  type="button"
                  onClick={() => setProfileOpen((p) => !p)}
                  className="flex items-center gap-2 whitespace-nowrap px-3 py-1.5 text-sm font-medium rounded-lg border border-white/25 hover:bg-white/10 transition-colors"
                  aria-expanded={profileOpen}
                >
                  <User className="w-4 h-4" />
                  <span>{firstName}</span>
                  <ChevronDown
                    className={`w-4 h-4 transition-transform ${
                      profileOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-white text-gray-800 border border-gray-200 rounded-lg shadow-lg py-1.5 z-50">
                    <div className="px-3.5 py-2 border-b border-gray-100">
                      <div className="text-sm font-semibold text-gray-900 truncate">
                        {user.name}
                      </div>
                      <div className="text-xs text-gray-500 truncate">
                        {user.email}
                      </div>
                    </div>

                    <Link
                      to="/profile"
                      onClick={() => setProfileOpen(false)}
                      className="flex items-center gap-2.5 px-3.5 py-2 text-sm hover:bg-gray-50 transition-colors"
                    >
                      <User className="w-4 h-4 text-gray-500" />
                      My Profile &amp; Posts
                    </Link>

                    {user.role === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-3.5 py-2 text-sm hover:bg-gray-50 transition-colors"
                      >
                        <Shield className="w-4 h-4 text-navy" />
                        Admin Dashboard
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-3.5 py-2 text-sm text-campusRed hover:bg-red-50 transition-colors border-t border-gray-100 mt-1 pt-2"
                    >
                      <LogOut className="w-4 h-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-2 ml-2 pl-2 border-l border-white/20">
              <NavLink to="/login" className={desktopLink}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="whitespace-nowrap bg-campusRed text-white px-4 py-2 text-sm font-medium rounded-lg hover:bg-campusRed-dark transition-colors shadow-sm"
              >
                Register
              </Link>
            </div>
          )}
        </nav>

        {/* Mobile/tablet controls */}
        <div className="flex lg:hidden items-center gap-1.5">
          {user && (
            <Link
              to="/notifications"
              className="relative p-2 rounded-lg text-gray-100 hover:bg-white/10"
              aria-label="Notifications"
              onClick={() => setMenuOpen(false)}
            >
              <Bell className="w-5 h-5" />
              {unreadCount > 0 && (
                <span className="absolute top-0.5 right-0.5 min-w-[16px] h-[16px] px-1 flex items-center justify-center rounded-full bg-campusRed text-white text-[10px] font-bold">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </Link>
          )}
          <button
            type="button"
            className="inline-flex items-center justify-center p-2 rounded-lg border border-white/25 hover:bg-white/10"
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
        <nav className="lg:hidden border-t border-white/15 bg-navy-dark px-4 py-3 space-y-1">
          <NavLink to="/" end className={mobileLink} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/items" className={mobileLink} onClick={() => setMenuOpen(false)}>
            Browse Items
          </NavLink>
          {user ? (
            <>
              <NavLink to="/post" className={mobileLink} onClick={() => setMenuOpen(false)}>
                Post Item
              </NavLink>
              <NavLink
                to="/notifications"
                className={mobileLink}
                onClick={() => setMenuOpen(false)}
              >
                <span>Notifications</span>
                {unreadCount > 0 && (
                  <span className="bg-campusRed text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                    {unreadCount}
                  </span>
                )}
              </NavLink>
              <NavLink to="/profile" className={mobileLink} onClick={() => setMenuOpen(false)}>
                My Profile &amp; Posts
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={mobileLink} onClick={() => setMenuOpen(false)}>
                  Admin Dashboard
                </NavLink>
              )}
              <div className="pt-2 mt-2 border-t border-white/15">
                <button
                  type="button"
                  onClick={handleLogout}
                  className="w-full inline-flex items-center justify-center gap-2 border border-white/30 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-white/10"
                >
                  <LogOut className="w-4 h-4" />
                  Logout ({firstName})
                </button>
              </div>
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2 pt-2 mt-2 border-t border-white/15">
              <NavLink
                to="/login"
                className="inline-flex items-center justify-center border border-white/30 px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-white/10"
                onClick={() => setMenuOpen(false)}
              >
                Login
              </NavLink>
              <NavLink
                to="/register"
                className="inline-flex items-center justify-center bg-campusRed px-3 py-2 text-sm font-medium text-white rounded-lg hover:bg-campusRed-dark"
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
