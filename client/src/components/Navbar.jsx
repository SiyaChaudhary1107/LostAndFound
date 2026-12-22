import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, unreadCount, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  async function handleLogout() {
    await logout();
    setMenuOpen(false);
    navigate('/');
  }

  const linkClass = ({ isActive }) =>
    `block px-2.5 py-1.5 text-sm rounded transition-colors ${
      isActive
        ? 'font-semibold text-white bg-navy-dark underline underline-offset-4'
        : 'text-gray-100 hover:text-white hover:bg-white/10'
    }`;

  return (
    <header className="bg-navy text-white border-b-[3px] border-campusRed shadow-sm">
      <div className="max-w-6xl mx-auto px-4 py-3.5 flex items-center justify-between gap-4">
        <Link to="/" className="leading-tight" onClick={() => setMenuOpen(false)}>
          <div className="text-base sm:text-lg font-bold tracking-tight">
            ABES Lost &amp; Found
          </div>
          <div className="text-[11px] uppercase tracking-wider text-gray-200">
            ABES Engineering College
          </div>
        </Link>

        {/* Mobile menu button */}
        <button
          type="button"
          className="md:hidden border border-white/40 px-3 py-1 text-sm rounded"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
        >
          {menuOpen ? 'Close' : 'Menu'}
        </button>

        {/* Desktop navigation */}
        <nav className="hidden md:flex items-center gap-3">
          <NavLink to="/" end className={linkClass}>
            Home
          </NavLink>
          <NavLink to="/items" className={linkClass}>
            Browse Items
          </NavLink>
          {user && (
            <>
              <NavLink to="/post" className={linkClass}>
                Post Item
              </NavLink>
              <NavLink to="/notifications" className={linkClass}>
                <span className="inline-flex items-center gap-1.5">
                  Notifications
                  {unreadCount > 0 && (
                    <span className="bg-campusRed text-white text-xs font-semibold px-1.5 py-0.5 rounded">
                      {unreadCount}
                    </span>
                  )}
                </span>
              </NavLink>
              <NavLink to="/profile" className={linkClass}>
                Profile
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={linkClass}>
                  Admin
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="ml-2 border border-white/50 px-3 py-1 text-sm rounded hover:bg-navy-dark"
              >
                Logout
              </button>
            </>
          )}
          {!user && (
            <>
              <NavLink to="/login" className={linkClass}>
                Login
              </NavLink>
              <Link
                to="/register"
                className="bg-campusRed text-white px-3 py-1.5 text-sm font-medium rounded hover:bg-campusRed-dark"
              >
                Register
              </Link>
            </>
          )}
        </nav>
      </div>

      {/* Mobile navigation dropdown */}
      {menuOpen && (
        <nav className="md:hidden border-t border-white/20 px-4 py-3 space-y-1 bg-navy-dark">
          <NavLink to="/" end className={linkClass} onClick={() => setMenuOpen(false)}>
            Home
          </NavLink>
          <NavLink to="/items" className={linkClass} onClick={() => setMenuOpen(false)}>
            Browse Items
          </NavLink>
          {user ? (
            <>
              <NavLink to="/post" className={linkClass} onClick={() => setMenuOpen(false)}>
                Post Item
              </NavLink>
              <NavLink
                to="/notifications"
                className={linkClass}
                onClick={() => setMenuOpen(false)}
              >
                Notifications {unreadCount > 0 ? `(${unreadCount})` : ''}
              </NavLink>
              <NavLink to="/profile" className={linkClass} onClick={() => setMenuOpen(false)}>
                Profile
              </NavLink>
              {user.role === 'admin' && (
                <NavLink to="/admin" className={linkClass} onClick={() => setMenuOpen(false)}>
                  Admin
                </NavLink>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="block w-full text-left px-2 py-1.5 text-sm text-gray-100 hover:underline"
              >
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass} onClick={() => setMenuOpen(false)}>
                Login
              </NavLink>
              <NavLink to="/register" className={linkClass} onClick={() => setMenuOpen(false)}>
                Register
              </NavLink>
            </>
          )}
        </nav>
      )}
    </header>
  );
}
