import { ArrowRight, CheckCircle2, MapPin, ShieldCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import BrandLogo from '../components/common/BrandLogo';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#F5F7FB] flex flex-col">
      {/* Clean 3-zone top navigation bar */}
      <header className="bg-white border-b border-slate-200/80 px-6 lg:px-10 h-16 flex items-center justify-between gap-8 shrink-0">
        <BrandLogo to="/" size="md" />

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
          <Link to="/issue-map" className="hover:text-slate-950 transition-colors whitespace-nowrap">
               Issue Map
          </Link>
          <Link
            to="/report-issue"
            className="hover:text-slate-950 transition-colors whitespace-nowrap"
          >
            Report Issue
          </Link>
          <Link to="/help" className="hover:text-slate-950 transition-colors whitespace-nowrap">
            How It Works
          </Link>
          <Link to="/signin" className="hover:text-slate-950 transition-colors whitespace-nowrap">
            Sign In
          </Link>
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <Link
            to="/signin"
            className="hidden sm:inline-flex px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-100 transition-colors whitespace-nowrap"
          >
            Sign in
          </Link>
          <Link
            to="/signup"
            className="inline-flex px-4 py-2 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-sm font-semibold shadow-xs transition-colors whitespace-nowrap"
          >
            Sign up
          </Link>
        </div>
      </header>

      {/* Focused hero workspace aligned */}
      <main className="flex-1 flex items-center">
        <div className="max-w-6xl mx-auto w-full px-6 py-10 lg:py-14 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-6 space-y-5">
            <h1 className="font-display font-extrabold text-3xl sm:text-4xl lg:text-[42px] leading-[1.12] tracking-tight text-slate-950 text-balance">
              Let’s Build <span className="text-[#2052FF]">Better Communities</span> Together
            </h1>
            <p className="text-base text-slate-600 leading-relaxed max-w-xl">
              CivicMaps connects residents and municipal teams on one collaborative neighborhood map.
              Pin local infrastructure issues, select their priority, attach photos, and follow repair progress from pending report to resolution.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#2052FF] hover:bg-[#1842D8] text-white text-sm font-semibold shadow-sm transition-colors whitespace-nowrap"
              >
                <span>Open Dashboard Preview</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/signup"
                className="inline-flex items-center px-5 py-3 rounded-xl bg-white border border-slate-200 hover:border-[#2052FF] text-slate-800 text-sm font-semibold transition-colors whitespace-nowrap"
              >
                Create Account
              </Link>
            </div>

            <div className="pt-4 grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-200/80">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#2052FF] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Pinpoint Mapping</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Drop exact coordinates on the community map.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Live Status Tracking</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Follow Pending, In Progress, and Resolved states.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="w-4 h-4 text-[#2052FF] mt-0.5 shrink-0" />
                <div>
                  <p className="text-sm font-bold text-slate-900">Shared Visibility</p>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Reduce duplicate reports across neighborhoods.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="bg-white rounded-3xl border border-slate-200/90 shadow-lg p-3">
              <div className="relative rounded-2xl overflow-hidden bg-[#DCEBFF]">
                <img
                  src="/assets/smart-city-assets/Smart_City_Park_Panorama_1_ebde5f03.png"
                  alt="CivicMaps smart city community mapping illustration"
                  className="w-full h-64 sm:h-80 object-cover object-right"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/60 via-transparent to-transparent flex items-end p-5">
                  <div className="text-white">
                    <p className="font-display font-bold text-base">
                      Collaborative Neighborhood Reporting
                    </p>
                    <p className="text-xs text-white/85 mt-0.5">
                      Interactive Leaflet map · Photo attachments · Status notifications
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
