import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, Trees, Filter, MapPin, Home } from 'lucide-react';
import apiClient from '../../services/apiClient';
import PropertyCard from '../../components/property/PropertyCard';
import ContactAgentModal from '../../components/property/ContactAgentModal';

const HousesVillasPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchTerm, setSearchTerm] = useState(searchParams.get('search') || '');
  const [typeFilter, setTypeFilter] = useState(searchParams.get('type') || 'ALL');
  const [bedroomsFilter, setBedroomsFilter] = useState(searchParams.get('bedrooms') || 'ALL');
  const [gardenOnly, setGardenOnly] = useState(false);

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState(null);

  useEffect(() => {
    const fetchProperties = async () => {
      setLoading(true);
      try {
        const queryParams = new URLSearchParams();
        if (searchTerm) queryParams.append('search', searchTerm);
        if (typeFilter && typeFilter !== 'ALL') queryParams.append('type', typeFilter);
        if (bedroomsFilter && bedroomsFilter !== 'ALL') queryParams.append('bedrooms', bedroomsFilter);
        if (gardenOnly) queryParams.append('hasGarden', 'true');

        const res = await apiClient.get(`/properties?${queryParams.toString()}`);
        setProperties(res.data || []);
      } catch (err) {
        console.error('Failed to load private properties:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperties();
  }, [searchTerm, typeFilter, bedroomsFilter, gardenOnly]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = {};
    if (searchTerm) params.search = searchTerm;
    if (typeFilter !== 'ALL') params.type = typeFilter;
    if (bedroomsFilter !== 'ALL') params.bedrooms = bedroomsFilter;
    setSearchParams(params);
  };

  const handleContactClick = (prop) => {
    setSelectedTarget(prop);
    setContactModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-10">
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
          Private Residential Estates
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif-title text-slate-900">
          Luxury Villas & Stand-Alone Houses
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Explore independent family estates, architect-designed diplomatic villas, and modern townhouses situated in peaceful, secured residential communities.
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <form onSubmit={handleSearch} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
          <div className="relative sm:col-span-2">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by neighborhood (Old Airport, Bole Bulbula, Summit, Sarbet)..."
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
            />
          </div>

          <div>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none text-slate-700 font-medium"
            >
              <option value="ALL">All Property Types</option>
              <option value="LUXURY_VILLA">Luxury Diplomatic Villa</option>
              <option value="VILLA">Contemporary Villa</option>
              <option value="TOWNHOUSE">Urban Townhouse</option>
              <option value="HOUSE">Private House</option>
            </select>
          </div>

          <div>
            <select
              value={bedroomsFilter}
              onChange={(e) => setBedroomsFilter(e.target.value)}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none text-slate-700 font-medium"
            >
              <option value="ALL">All Bedrooms</option>
              <option value="3">3+ Bedrooms</option>
              <option value="4">4+ Bedrooms</option>
              <option value="5">5+ Bedrooms</option>
              <option value="6">6+ Bedrooms</option>
            </select>
          </div>
        </form>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-100 text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none text-slate-700 font-medium">
            <input
              type="checkbox"
              checked={gardenOnly}
              onChange={(e) => setGardenOnly(e.target.checked)}
              className="w-4 h-4 text-estate-gold rounded border-slate-300 focus:ring-estate-gold"
            />
            <span className="flex items-center gap-1">
              <Trees className="w-3.5 h-3.5 text-emerald-600" /> Must Have Landscaped Private Garden
            </span>
          </label>

          <span className="text-slate-500 font-medium">
            Showing {properties.length} Private Properties
          </span>
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-sm text-slate-600">Loading private properties...</p>
        </div>
      ) : properties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map(p => (
            <PropertyCard
              key={p.id}
              property={p}
              onContactClick={handleContactClick}
            />
          ))}
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-3xl border border-slate-200 p-8">
          <Home className="w-12 h-12 text-slate-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-slate-800 mb-1">No Properties Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto mb-4">
            No private properties matched your selected criteria.
          </p>
          <button
            onClick={() => { setSearchTerm(''); setTypeFilter('ALL'); setBedroomsFilter('ALL'); setGardenOnly(false); }}
            className="px-4 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold"
          >
            Reset Filters
          </button>
        </div>
      )}

      {/* Contact Agent Modal */}
      <ContactAgentModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        target={selectedTarget}
      />

    </div>
  );
};

export default HousesVillasPage;
