import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Building2, Home, Search, ArrowRight, ShieldCheck, 
  Award, Sparkles, MapPin, CheckCircle2, ChevronRight, PhoneCall 
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import ProjectCard from '../../components/property/ProjectCard';
import PropertyCard from '../../components/property/PropertyCard';
import BuildingExplorer from '../../components/explorer/BuildingExplorer';
import ContactAgentModal from '../../components/property/ContactAgentModal';

const HomePage = () => {
  const { formatPrice, settings } = useCurrency();
  const navigate = useNavigate();

  const [projects, setProjects] = useState([]);
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeBuildingId, setActiveBuildingId] = useState(1); // Default to Block A
  const [selectedTarget, setSelectedTarget] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  // Search Bar State
  const [searchLocation, setSearchLocation] = useState('');
  const [searchType, setSearchType] = useState('ALL');
  const [searchBedrooms, setSearchBedrooms] = useState('ALL');

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [projRes, propRes] = await Promise.all([
          apiClient.get('/projects?limit=3'),
          apiClient.get('/properties?limit=3')
        ]);
        setProjects(projRes.data || []);
        setProperties(propRes.data || []);
      } catch (err) {
        console.error('Failed to load home data:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchType === 'VILLA' || searchType === 'HOUSE') {
      navigate(`/houses-villas?search=${encodeURIComponent(searchLocation)}&type=${searchType}&bedrooms=${searchBedrooms !== 'ALL' ? searchBedrooms : ''}`);
    } else {
      navigate(`/projects?search=${encodeURIComponent(searchLocation)}`);
    }
  };

  const handleContactClick = (target) => {
    setSelectedTarget(target);
    setContactModalOpen(true);
  };

  return (
    <div className="space-y-24 pb-20">
      
      {/* 1. Hero Section */}
      <section className="relative min-h-[85vh] flex items-center justify-center bg-estate-dark overflow-hidden px-4 sm:px-8">
        {/* Background Image with Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src="https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=2000&q=80"
            alt="Luxury Architecture"
            className="w-full h-full object-cover object-center opacity-30 mix-blend-overlay scale-105 animate-in fade-in duration-1000"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-estate-dark via-estate-dark/70 to-estate-dark/40"></div>
        </div>

        {/* Hero Content */}
        <div className="relative z-10 max-w-5xl mx-auto text-center space-y-8 pt-12 pb-16">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-estate-gold/20 border border-estate-gold/30 text-estate-gold text-xs font-bold tracking-widest uppercase">
            <Sparkles className="w-3.5 h-3.5" /> Ethiopia's Premier Property Developer
          </div>

          <h1 className="text-4xl sm:text-6xl md:text-7xl font-bold font-serif-title text-white tracking-tight leading-[1.1]">
            Architectural Precision. <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-estate-gold via-amber-200 to-estate-gold">
              Transparent Living.
            </span>
          </h1>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Explore premium residences with our interactive building elevation explorer. Every unit features guaranteed individual pricing, verified title deeds, and European engineering standards.
          </p>

          {/* Quick Search & Filter Panel */}
          <div className="max-w-4xl mx-auto bg-white/95 backdrop-blur-md rounded-2xl p-4 sm:p-5 shadow-2xl border border-slate-200/50 text-left">
            <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 sm:grid-cols-4 gap-3">
              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Location
                </label>
                <div className="relative">
                  <MapPin className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder="e.g. Bole, CMC, Old Airport"
                    className="w-full pl-9 pr-3 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Property Category
                </label>
                <select
                  value={searchType}
                  onChange={(e) => setSearchType(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                >
                  <option value="ALL">All Categories</option>
                  <option value="APARTMENT">Apartment Projects</option>
                  <option value="VILLA">Villas & Luxury Villas</option>
                  <option value="HOUSE">Townhouses & Houses</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
                  Bedrooms
                </label>
                <select
                  value={searchBedrooms}
                  onChange={(e) => setSearchBedrooms(e.target.value)}
                  className="w-full px-3 py-2 text-sm text-slate-800 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                >
                  <option value="ALL">Any Bedroom Count</option>
                  <option value="1">1 Bedroom</option>
                  <option value="2">2 Bedrooms</option>
                  <option value="3">3 Bedrooms</option>
                  <option value="4">4+ Bedrooms</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-sm shadow-md transition-all hover:scale-[1.02]"
                >
                  <Search className="w-4 h-4" />
                  <span>Search Properties</span>
                </button>
              </div>
            </form>
          </div>

          {/* Trust Metrics Bar */}
          <div className="pt-4 flex flex-wrap items-center justify-center gap-8 text-xs text-slate-300">
            <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-estate-gold" /> Direct Developer Pricing</span>
            <span className="flex items-center gap-1.5"><CheckCircle2 className="w-4 h-4 text-estate-gold" /> Transparent Floor-by-Floor Inventory</span>
            <span className="flex items-center gap-1.5"><Award className="w-4 h-4 text-estate-gold" /> Certified Title Deeds</span>
          </div>
        </div>
      </section>

      {/* 2. Featured Projects Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold text-estate-gold tracking-widest uppercase block mb-1">
              Residential Developments
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif-title text-slate-900">
              Signature Projects in Prime Locations
            </h2>
          </div>
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-sm font-bold text-estate-dark hover:text-estate-gold transition-colors"
          >
            <span>View All Developments</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((p) => (
            <ProjectCard key={p.id} project={p} />
          ))}
        </div>
      </section>

      {/* 3. SIGNATURE INTERACTIVE BUILDING EXPLORER SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-10 space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-slate-900 text-estate-gold text-xs font-bold uppercase tracking-widest">
            <Building2 className="w-3.5 h-3.5" /> Signature Application Experience
          </div>
          <h2 className="text-3xl sm:text-4xl font-bold font-serif-title text-slate-900">
            Explore Bole Residence • Block A
          </h2>
          <p className="text-sm text-slate-600">
            Navigate the building vertically. Click any floor to see units, view floor plans, inspect pricing, and check real-time availability.
          </p>
        </div>

        {/* Live Interactive Component */}
        <BuildingExplorer
          buildingId={activeBuildingId}
          onContactClick={handleContactClick}
        />
      </section>

      {/* 4. Luxury Private Properties (Houses & Villas) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
          <div>
            <span className="text-xs font-bold text-estate-gold tracking-widest uppercase block mb-1">
              Stand-alone Residences
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif-title text-slate-900">
              Private Villas, Houses & Estates
            </h2>
            <p className="text-sm text-slate-600 mt-1">
              Independent homes with private gardens, parking, and diplomatic security specifications.
            </p>
          </div>
          <Link
            to="/houses-villas"
            className="inline-flex items-center gap-2 text-sm font-bold text-estate-dark hover:text-estate-gold transition-colors"
          >
            <span>Browse All Villas & Houses</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {properties.map((prop) => (
            <PropertyCard
              key={prop.id}
              property={prop}
              onContactClick={handleContactClick}
            />
          ))}
        </div>
      </section>

      {/* 5. Why Choose Us / Value Proposition */}
      <section className="bg-slate-100 py-20 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <span className="text-xs font-bold text-estate-gold tracking-widest uppercase block">
              The Apex Standard
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif-title text-slate-900">
              Why Discerning Buyers Choose Apex
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-xl bg-estate-gold/10 text-estate-gold flex items-center justify-center font-bold">
                1
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-serif-title">Unit-Specific Transparent Pricing</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                No guessing games. Every unit has its exact selling price stored transparently in our system, reflecting views, floor elevation, and customized architectural layout.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-xl bg-estate-gold/10 text-estate-gold flex items-center justify-center font-bold">
                2
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-serif-title">Direct Developer Contract</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Work directly with authorized project sales agents. Verified stage-by-stage milestone payments aligned with strict building construction timelines.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
              <div className="w-12 h-12 rounded-xl bg-estate-gold/10 text-estate-gold flex items-center justify-center font-bold">
                3
              </div>
              <h3 className="text-xl font-bold text-slate-900 font-serif-title">Interactive Visual Exploration</h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                Navigate the entire project from project overview down to the specific floor and apartment unit number. Inspect CAD floor plans and sunlight orientations before stepping on site.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Call to Action Banner */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-gradient-to-r from-estate-dark via-slate-900 to-estate-dark text-white rounded-3xl p-8 sm:p-14 shadow-2xl relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-xl">
            <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
              Personalized Consultation
            </span>
            <h2 className="text-3xl sm:text-4xl font-bold font-serif-title">
              Ready to Discover Your Next Home or Investment?
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed">
              Schedule a private walkthrough at our Bole Mega Center sales gallery or book a guided on-site inspection with a senior property advisor.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto">
            <Link
              to="/contact"
              className="px-8 py-3.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-sm text-center shadow-lg transition-all"
            >
              Book Site Tour
            </Link>
            <a
              href={`tel:${settings.contact_phone || '+251911234567'}`}
              className="px-6 py-3.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm text-center border border-white/20 transition-all flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4 text-estate-gold" />
              <span>{settings.contact_phone || '+251 911 234 567'}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Contact Agent Modal */}
      <ContactAgentModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        target={selectedTarget}
      />

    </div>
  );
};

export default HomePage;
