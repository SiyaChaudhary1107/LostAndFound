import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-[#0F172A] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          {/* Brand */}
          <div className="md:col-span-5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white font-bold text-xs flex items-center justify-center">
                LF
              </div>
              <div>
                <div className="text-sm font-bold text-white">ABES Lost &amp; Found Portal</div>
                <div className="text-xs text-slate-400">ABES Engineering College, Ghaziabad</div>
              </div>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed max-w-sm">
              Connecting the ABES campus community to recover lost belongings, verify ownership privately, and complete safe handovers.
            </p>
          </div>

          {/* Quick Links */}
          <div className="md:col-span-3 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Navigation
            </div>
            <ul className="space-y-2 text-xs text-slate-300">
              <li>
                <Link to="/items" className="hover:text-white transition-colors">
                  Browse All Items
                </Link>
              </li>
              <li>
                <Link to="/post?type=lost" className="hover:text-rose-300 transition-colors">
                  Report Lost Item
                </Link>
              </li>
              <li>
                <Link to="/post?type=found" className="hover:text-emerald-300 transition-colors">
                  Report Found Item
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition-colors">
                  My Profile &amp; Claims
                </Link>
              </li>
            </ul>
          </div>

          {/* Campus Help Desk */}
          <div className="md:col-span-4 space-y-2.5">
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Campus Help &amp; Verification
            </div>
            <div className="space-y-2.5 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
                <span>Student Help Desk, Ground Floor, AB1</span>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-blue-400 shrink-0" />
                <span>lostandfound@abes.ac.in</span>
              </div>
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Private verification required for every claim</span>
              </div>
            </div>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span>&copy; {new Date().getFullYear()} ABES Engineering College &mdash; Lost &amp; Found Portal</span>
          <span className="font-medium text-slate-200">Made by Siya Chaudhary, CSE DS A</span>
        </div>
      </div>
    </footer>
  );
}
