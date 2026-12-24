import React, { useState, useEffect } from 'react';
import { 
  Building, Layers, ChevronRight, CheckCircle2, AlertCircle, 
  XCircle, Filter, ArrowUpRight, Sparkles 
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import UnitCard from './UnitCard';

const BuildingExplorer = ({ buildingId, initialFloorId = null, onContactClick }) => {
  const { formatPrice } = useCurrency();
  const [loading, setLoading] = useState(true);
  const [elevationData, setElevationData] = useState(null);
  const [selectedFloor, setSelectedFloor] = useState(null);
  const [floorUnits, setFloorUnits] = useState([]);
  const [loadingUnits, setLoadingUnits] = useState(false);
  const [bedroomFilter, setBedroomFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Fetch Building Elevation (all floors aggregated)
  useEffect(() => {
    if (!buildingId) return;

    const fetchElevation = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/buildings/${buildingId}/elevation`);
        if (res.data) {
          setElevationData(res.data);
          
          // Select default floor: floor 8 if available or top floor
          const floors = res.data.elevation || [];
          if (floors.length > 0) {
            const defaultFloor = initialFloorId
              ? floors.find(f => f.floor_id === Number(initialFloorId))
              : (floors.find(f => f.floor_number === 8) || floors[0]);
            
            setSelectedFloor(defaultFloor || floors[0]);
          }
        }
      } catch (err) {
        console.error('Failed to load building elevation:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchElevation();
  }, [buildingId, initialFloorId]);

  // Fetch units when selectedFloor changes
  useEffect(() => {
    if (!selectedFloor) return;

    const fetchUnits = async () => {
      setLoadingUnits(true);
      try {
        const res = await apiClient.get(`/floors/${selectedFloor.floor_id}/units`);
        setFloorUnits(res.data?.units || []);
      } catch (err) {
        console.error('Failed to load floor units:', err);
      } finally {
        setLoadingUnits(false);
      }
    };

    fetchUnits();
  }, [selectedFloor]);

  if (loading) {
    return (
      <div className="bg-white rounded-3xl p-12 text-center border border-slate-200 shadow-sm flex flex-col items-center justify-center">
        <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-sm font-semibold text-slate-700">Loading Interactive Building Tower...</p>
      </div>
    );
  }

  if (!elevationData || !elevationData.elevation) {
    return (
      <div className="bg-white rounded-3xl p-8 text-center border border-slate-200">
        <p className="text-slate-500">Elevation data not available for this building.</p>
      </div>
    );
  }

  const { building, elevation } = elevationData;

  // Filter floor units
  const filteredUnits = floorUnits.filter(u => {
    if (bedroomFilter !== 'ALL' && u.bedrooms !== Number(bedroomFilter)) return false;
    if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
    return true;
  });

  return (
    <div className="bg-slate-900 text-slate-100 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
      
      {/* Explorer Header Banner */}
      <div className="px-6 sm:px-10 py-6 bg-gradient-to-r from-slate-950 via-estate-dark to-slate-900 border-b border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-estate-gold text-xs font-bold uppercase tracking-widest mb-1">
            <Building className="w-4 h-4" />
            <span>Interactive Building Elevation Explorer</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-bold font-serif-title text-white">
            {building.name} <span className="text-slate-400 font-sans text-base font-normal">({building.total_floors} Residential Floors)</span>
          </h2>
          <p className="text-xs text-slate-400 mt-1 max-w-xl">
            Select any floor to inspect individual units, real-time availability, floor plans, and exact selling prices.
          </p>
        </div>

        {/* Quick Availability Legend - Clickable Filters */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 bg-slate-950/80 p-1.5 rounded-2xl border border-slate-800 text-xs">
          <button
            onClick={() => setStatusFilter(statusFilter === 'AVAILABLE' ? 'ALL' : 'AVAILABLE')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              statusFilter === 'AVAILABLE'
                ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-500/60 ring-1 ring-emerald-400 font-bold'
                : 'hover:bg-slate-800/60 text-slate-300 font-medium'
            }`}
            title="Click to filter Available units"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-sm shadow-emerald-500/50"></span>
            <span>Available</span>
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === 'RESERVED' ? 'ALL' : 'RESERVED')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              statusFilter === 'RESERVED'
                ? 'bg-amber-500/30 text-amber-300 border border-amber-500/60 ring-1 ring-amber-400 font-bold'
                : 'hover:bg-slate-800/60 text-slate-300 font-medium'
            }`}
            title="Click to filter Reserved units"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shadow-sm shadow-amber-500/50"></span>
            <span>Reserved</span>
          </button>

          <button
            onClick={() => setStatusFilter(statusFilter === 'SOLD' ? 'ALL' : 'SOLD')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-xl transition-all cursor-pointer ${
              statusFilter === 'SOLD'
                ? 'bg-rose-500/30 text-rose-300 border border-rose-500/60 ring-1 ring-rose-400 font-bold'
                : 'hover:bg-slate-800/60 text-slate-300 font-medium'
            }`}
            title="Click to filter Sold units"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500 shadow-sm shadow-rose-500/50"></span>
            <span>Sold</span>
          </button>

          {statusFilter !== 'ALL' && (
            <button
              onClick={() => setStatusFilter('ALL')}
              className="text-[10px] text-estate-gold hover:underline font-bold px-2"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Main Split Architecture: Tower on Left, Units on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[700px]">
        
        {/* Left: The Architectural Tower Elevation */}
        <div className="lg:col-span-5 xl:col-span-4 p-4 sm:p-6 bg-slate-950/60 border-r border-slate-800 flex flex-col">
          <div className="flex items-center justify-between pb-3 mb-2 border-b border-slate-800/80 text-xs text-slate-400 font-semibold uppercase tracking-wider">
            <span>Building Levels</span>
            <span>Floor Availability</span>
          </div>

          {/* Tower Levels Stack (Top Floor to Floor 1) */}
          <div className="flex-1 space-y-2 overflow-y-auto max-h-[680px] pr-2">
            {elevation.map((f) => {
              const isSelected = selectedFloor?.floor_id === f.floor_id;
              const hasAvailable = Number(f.available_units) > 0;
              const isAllSold = Number(f.sold_units) > 0 && Number(f.available_units) === 0 && Number(f.reserved_units) === 0;
              const hasReserved = Number(f.reserved_units) > 0;

              let statusColor = 'border-slate-800 bg-slate-900/60 hover:bg-slate-800/80 text-slate-300';
              let badgeColor = 'bg-slate-800 text-slate-400';

              if (hasAvailable) {
                badgeColor = 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30';
              } else if (hasReserved) {
                badgeColor = 'bg-amber-500/20 text-amber-400 border border-amber-500/30';
              } else if (isAllSold) {
                badgeColor = 'bg-rose-500/20 text-rose-400 border border-rose-500/30';
              }

              if (isSelected) {
                statusColor = 'border-estate-gold bg-gradient-to-r from-estate-gold/20 to-slate-800 text-white shadow-lg ring-1 ring-estate-gold/50';
              }

              return (
                <button
                  key={f.floor_id}
                  onClick={() => setSelectedFloor(f)}
                  className={`w-full group text-left px-4 py-3 rounded-xl border transition-all flex items-center justify-between ${statusColor}`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center font-bold text-xs transition-colors ${
                      isSelected ? 'bg-estate-gold text-estate-dark' : 'bg-slate-800 text-slate-300 group-hover:bg-slate-700'
                    }`}>
                      {f.floor_number}
                    </div>
                    <div>
                      <span className="font-bold text-sm block tracking-wide">
                        {f.floor_name || `Floor ${f.floor_number}`}
                      </span>
                      <span className="text-[11px] text-slate-400 block">
                        {f.total_units} {f.total_units === 1 ? 'Unit' : 'Units'} on Level
                      </span>
                    </div>
                  </div>

                  {/* Status indicator and price preview */}
                  <div className="text-right flex items-center gap-2">
                    <div className="hidden sm:block">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[11px] font-bold ${badgeColor}`}>
                        {hasAvailable 
                          ? `${f.available_units} Available` 
                          : isAllSold 
                          ? 'Sold Out' 
                          : 'Reserved'}
                      </span>
                      {hasAvailable && f.min_available_price && (
                        <span className="text-[10px] text-slate-400 block mt-0.5">
                          From {formatPrice(f.min_available_price)}
                        </span>
                      )}
                    </div>
                    <ChevronRight className={`w-4 h-4 transition-transform ${
                      isSelected ? 'text-estate-gold translate-x-1' : 'text-slate-600 group-hover:text-slate-400'
                    }`} />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Right: Selected Floor Units Showcase */}
        <div className="lg:col-span-7 xl:col-span-8 p-6 sm:p-8 flex flex-col justify-between bg-slate-900">
          <div>
            {/* Selected Floor Sub-Header */}
            {selectedFloor && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-6 mb-6 border-b border-slate-800 gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-estate-gold/20 text-estate-gold text-xs font-bold uppercase tracking-wider">
                      Selected Level
                    </span>
                    <span className="text-xs text-slate-400">
                      Level {selectedFloor.floor_number} of {building.name}
                    </span>
                  </div>
                  <h3 className="text-2xl font-bold font-serif-title text-white mt-1">
                    {selectedFloor.floor_name || `Floor ${selectedFloor.floor_number}`} Units
                  </h3>
                </div>

                {/* Filter Controls for this floor */}
                <div className="flex items-center gap-2">
                  <select
                    value={bedroomFilter}
                    onChange={(e) => setBedroomFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:ring-1 focus:ring-estate-gold focus:outline-none"
                  >
                    <option value="ALL">All Bedrooms</option>
                    <option value="1">1 Bedroom</option>
                    <option value="2">2 Bedrooms</option>
                    <option value="3">3 Bedrooms</option>
                    <option value="4">4+ Bedrooms</option>
                  </select>

                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="bg-slate-950 border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 focus:ring-1 focus:ring-estate-gold focus:outline-none"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="AVAILABLE">Available Only</option>
                    <option value="RESERVED">Reserved</option>
                    <option value="SOLD">Sold</option>
                  </select>
                </div>
              </div>
            )}

            {/* Units Grid */}
            {loadingUnits ? (
              <div className="py-24 text-center">
                <div className="w-10 h-10 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
                <p className="text-xs text-slate-400 font-medium">Loading units on Floor {selectedFloor?.floor_number}...</p>
              </div>
            ) : filteredUnits.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredUnits.map((unit) => (
                  <UnitCard
                    key={unit.id}
                    unit={unit}
                    onContactClick={onContactClick}
                  />
                ))}
              </div>
            ) : (
              <div className="py-20 text-center bg-slate-950/40 rounded-2xl border border-slate-800/80 p-8">
                <AlertCircle className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                <h4 className="text-base font-bold text-white mb-1">No Units Match Filter Criteria</h4>
                <p className="text-xs text-slate-400 mb-4">Try clearing bedroom or availability filters to inspect all units on this level.</p>
                <button
                  onClick={() => { setBedroomFilter('ALL'); setStatusFilter('ALL'); }}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold"
                >
                  Reset Filters
                </button>
              </div>
            )}
          </div>

          {/* Bottom Floor Footnote */}
          {selectedFloor && (
            <div className="mt-8 pt-4 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 gap-2">
              <span className="flex items-center gap-1.5 text-estate-gold">
                <Sparkles className="w-3.5 h-3.5" />
                Each unit has individual, transparent pricing stored in the database.
              </span>
              <span>
                Floor Elevation Level {selectedFloor.floor_number} • Direct Developer Purchase
              </span>
            </div>
          )}
        </div>

      </div>

    </div>
  );
};

export default BuildingExplorer;
