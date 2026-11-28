import React, { useState } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  Activity,
  Award,
  CalendarCheck,
  Compass,
  Home,
  LayoutDashboard,
  MapPin,
  MessageSquareText,
  Navigation,
  RefreshCw,
  Search,
  Sparkles,
  User,
  Wind,
} from 'lucide-react';
import { useBreatheWise } from '@/context/BreatheWiseContext';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import type { DemoScenarioId } from '@/types/breathewise';

const NAV_ITEMS = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/plan', label: 'My Daily Plan', icon: CalendarCheck },
  { to: '/what-if', label: 'What-If Planner', icon: Compass },
  { to: '/indoor', label: 'Indoor Air', icon: Home },
  { to: '/assistant', label: 'Ask BreatheWise', icon: MessageSquareText },
  { to: '/air-quality', label: 'Air Quality', icon: Wind },
  { to: '/community', label: 'Community', icon: Award },
  { to: '/profile', label: 'My Profile', icon: User },
];

export function AppShell() {
  const {
    environment,
    demoMode,
    demoScenario,
    setDemoMode,
    setDemoScenario,
    selectLocation,
    useCurrentLocation,
    refreshAll,
    loadingEnv,
    error,
  } = useBreatheWise();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<
    Array<{ id: string; label: string; latitude: number; longitude: number }>
  >([]);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searching, setSearching] = useState(false);
  const [searchAttempted, setSearchAttempted] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);

  async function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchAttempted(false);
    setSearchError(null);
    try {
      const res = await api.searchLocations(searchQuery);
      setSearchResults(res.results);
      setSearchAttempted(true);
    } catch (err) {
      setSearchResults([]);
      setSearchError(err instanceof Error ? err.message : 'Location search failed');
    } finally {
      setSearching(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F2F4EC] text-[#1E2522] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0 border-r border-[#163C35]/10 bg-white/85 backdrop-blur-sm">
        <div className="px-6 py-6 border-b border-[#163C35]/8">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#163C35] text-[#C9E7D7] flex items-center justify-center">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <span className="font-editorial text-xl font-semibold text-[#163C35] block leading-none">
                BreatheWise
              </span>
              <span className="text-[11px] text-[#7D8781]">Breathe smarter. Live better.</span>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors',
                    isActive
                      ? 'bg-[#163C35] text-[#F2F4EC]'
                      : 'text-[#1E2522]/80 hover:bg-[#F2F4EC] hover:text-[#163C35]'
                  )
                }
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-4 border-t border-[#163C35]/8">
          <div className="rounded-xl bg-[#F2F4EC] p-3 text-xs space-y-2">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-[#163C35] flex items-center gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                Evaluation Mode
              </span>
              <button
                type="button"
                onClick={() => setDemoMode(!demoMode)}
                className={cn(
                  'px-2 py-0.5 rounded-full text-[11px] font-semibold transition-colors cursor-pointer',
                  demoMode ? 'bg-[#163C35] text-[#F2F4EC]' : 'bg-white text-[#7D8781] border border-[#163C35]/15'
                )}
              >
                {demoMode ? 'Demo On' : 'Live'}
              </button>
            </div>
            {demoMode && (
              <select
                aria-label="Demo scenario"
                value={demoScenario}
                onChange={(e) => setDemoScenario(e.target.value as DemoScenarioId)}
                className="w-full rounded-lg border border-[#163C35]/15 bg-white px-2.5 py-1.5 text-xs text-[#1E2522]"
              >
                <option value="high_pollution">High Pollution Day</option>
                <option value="moderate_pollution">Moderate Pollution Day</option>
                <option value="improved_air">Improved Air Conditions</option>
              </select>
            )}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 lg:pl-64 flex flex-col min-w-0 pb-20 lg:pb-8">
        {/* Top Utility Bar */}
        <header className="sticky top-0 z-20 border-b border-[#163C35]/10 bg-[#F2F4EC]/92 backdrop-blur-md px-4 sm:px-6 lg:px-8 py-3">
          <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 lg:hidden">
              <div className="h-8 w-8 rounded-lg bg-[#163C35] text-[#C9E7D7] flex items-center justify-center">
                <Activity className="h-4 w-4" />
              </div>
              <span className="font-editorial text-lg font-semibold text-[#163C35]">BreatheWise</span>
            </div>

            <div className="relative flex-1 max-w-md">
              <form onSubmit={handleSearch} className="flex items-center gap-1.5">
                <div className="relative flex-1">
                  <Search className="h-3.5 w-3.5 text-[#7D8781] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    aria-label="Search city for live air data"
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search city for live air data..."
                    className="w-full h-9 pl-8 pr-3 rounded-xl border border-[#163C35]/15 bg-white text-xs sm:text-sm focus:outline-none focus:ring-2 focus:ring-[#163C35]/25"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="h-9 px-3 rounded-xl bg-white border border-[#163C35]/15 text-xs font-medium hover:bg-[#C9E7D7]/40 cursor-pointer"
                >
                  {searching ? '...' : 'Go'}
                </button>
                <button
                  type="button"
                  onClick={useCurrentLocation}
                  aria-label="Use current GPS location"
                  title="Use current GPS location"
                  className="h-9 w-9 rounded-xl bg-white border border-[#163C35]/15 flex items-center justify-center hover:bg-[#C9E7D7]/40 cursor-pointer"
                >
                  <Navigation className="h-3.5 w-3.5 text-[#163C35]" />
                </button>
              </form>

              {(searchResults.length > 0 || searchAttempted || searchError) && (
                <div className="absolute left-0 right-0 mt-1.5 rounded-xl border border-[#163C35]/15 bg-white shadow-lg z-30 overflow-hidden">
                  {searchError ? (
                    <div className="px-3.5 py-2.5 text-xs text-red-700 flex items-center justify-between gap-3" role="alert">
                      <span>{searchError}</span>
                      <button
                        type="button"
                        onClick={() => setSearchError(null)}
                        className="text-[#163C35] font-medium cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  ) : searchResults.length === 0 ? (
                    <div className="px-3.5 py-2.5 text-xs text-[#7D8781] flex items-center justify-between">
                      <span role="status">No matching locations found.</span>
                      <button
                        type="button"
                        onClick={() => setSearchAttempted(false)}
                        className="text-[#163C35] font-medium cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  ) : (
                    searchResults.map((loc) => (
                      <button
                        key={loc.id}
                        type="button"
                        onClick={() => {
                          setSearchResults([]);
                          setSearchAttempted(false);
                          setSearchQuery('');
                          void selectLocation(loc.latitude, loc.longitude, loc.label);
                        }}
                        className="w-full text-left px-3.5 py-2 text-xs hover:bg-[#F2F4EC] flex items-center gap-2 cursor-pointer"
                      >
                        <MapPin className="h-3.5 w-3.5 text-[#163C35] shrink-0" />
                        <span className="truncate">{loc.label}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              <div className="lg:hidden flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setDemoMode(!demoMode)}
                  className={cn(
                    'h-8 px-2.5 rounded-lg text-xs font-medium border cursor-pointer',
                    demoMode
                      ? 'bg-[#163C35] text-[#F2F4EC] border-[#163C35]'
                      : 'bg-white text-[#1E2522] border-[#163C35]/15'
                  )}
                >
                  {demoMode ? 'Demo' : 'Live'}
                </button>
              </div>
              <button
                type="button"
                onClick={() => void refreshAll()}
                disabled={loadingEnv}
                className="h-9 px-3 rounded-xl bg-white border border-[#163C35]/15 text-xs font-medium flex items-center gap-1.5 hover:bg-[#C9E7D7]/30 cursor-pointer"
              >
                <RefreshCw className={cn('h-3.5 w-3.5 text-[#163C35]', loadingEnv && 'animate-spin')} />
                <span className="hidden sm:inline">Refresh</span>
              </button>
            </div>
          </div>
        </header>

        {/* Honest Demo Banner */}
        {(environment?.isDemo || demoMode) && (
          <div className="bg-[#F5D8B7] border-b border-[#1E2522]/15 px-4 sm:px-6 lg:px-8 py-2">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#1E2522]">
              <span>
                <strong>DEMO ENVIRONMENT — simulated environmental data</strong>
                {environment?.demoBanner && environment.demoBanner !== 'DEMO ENVIRONMENT — simulated environmental data'
                  ? ` (${environment.demoBanner})`
                  : ''}
              </span>
              <div className="flex items-center gap-2">
                <select
                  aria-label="Switch demo scenario"
                  value={demoScenario}
                  onChange={(e) => setDemoScenario(e.target.value as DemoScenarioId)}
                  className="rounded-lg border border-[#1E2522]/20 bg-white/80 px-2 py-1 text-xs"
                >
                  <option value="high_pollution">Scenario: High Pollution Day</option>
                  <option value="moderate_pollution">Scenario: Moderate Pollution Day</option>
                  <option value="improved_air">Scenario: Improved Air Conditions</option>
                </select>
                <button
                  type="button"
                  onClick={() => setDemoMode(false)}
                  className="underline cursor-pointer"
                >
                  Switch to Live API
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-4">
            <div className="rounded-xl border border-[#1E2522]/15 bg-[#F5D8B7]/60 px-4 py-2.5 text-xs text-[#1E2522]" role="alert">
              {error}
            </div>
          </div>
        )}

        <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>

      {/* Mobile More Menu Popover */}
      {mobileMoreOpen && (
        <div className="lg:hidden fixed bottom-16 right-3 z-40 w-48 rounded-2xl border border-[#163C35]/15 bg-white shadow-xl p-1.5 space-y-1">
          {NAV_ITEMS.slice(5).map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileMoreOpen(false)}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-medium',
                    isActive ? 'bg-[#163C35] text-[#F2F4EC]' : 'text-[#1E2522] hover:bg-[#F2F4EC]'
                  )
                }
              >
                <Icon className="h-4 w-4" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </div>
      )}

      {/* Mobile Bottom Navigation */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-md border-t border-[#163C35]/10 px-2 py-1.5 flex items-center justify-around">
        {NAV_ITEMS.slice(0, 5).map((item) => {
          const Icon = item.icon;
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              onClick={() => setMobileMoreOpen(false)}
              className={({ isActive }) =>
                cn(
                  'flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium',
                  isActive ? 'text-[#163C35] bg-[#C9E7D7]/45' : 'text-[#7D8781]'
                )
              }
            >
              <Icon className="h-4 w-4" />
              <span>{item.label.split(' ')[0]}</span>
            </NavLink>
          );
        })}
        <button
          type="button"
          onClick={() => setMobileMoreOpen((v) => !v)}
          className={cn(
            'flex flex-col items-center gap-0.5 px-2 py-1 rounded-lg text-[10px] font-medium cursor-pointer',
            mobileMoreOpen ? 'text-[#163C35] bg-[#C9E7D7]/45' : 'text-[#7D8781]'
          )}
        >
          <User className="h-4 w-4" />
          <span>More</span>
        </button>
      </nav>
    </div>
  );
}
