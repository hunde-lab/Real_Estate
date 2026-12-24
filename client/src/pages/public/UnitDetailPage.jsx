import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Building, Bed, Bath, Maximize2, Heart, ArrowLeft, 
  CheckCircle2, FileText, PhoneCall, ShieldCheck, Sparkles, MapPin,
  Info, X, Banknote, CreditCard, HelpCircle, Layers, Check, Calculator
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import { useFavorites } from '../../context/FavoritesContext';
import { UnitStatusBadge } from '../../components/common/StatusBadge';
import FloorPlanViewer from '../../components/property/FloorPlanViewer';
import ContactAgentModal from '../../components/property/ContactAgentModal';

// Helper knowledge for features
const getFeatureDetail = (featureName) => {
  const f = (featureName || '').toLowerCase();

  if (f.includes('balcony') || f.includes('view') || f.includes('terrace')) {
    return {
      title: featureName,
      category: 'Outdoor & Glazing',
      description: 'Private cantilevered outdoor balcony featuring safety tempered laminated glass balustrades, non-slip porcelain deck tiles, exterior waterproof power sockets, and unobstructed city skyline panoramic views.',
      materials: ['12mm Toughened Laminated Glass', 'Anti-skid External Grade Porcelain Tiles', 'Drainage weep holes with concealed downspouts']
    };
  }

  if (f.includes('kitchen') || f.includes('cabinet') || f.includes('cook')) {
    return {
      title: featureName,
      category: 'Kitchen & Culinary',
      description: 'Custom fitted open-plan gourmet kitchen crafted with moisture-resistant German soft-close cabinetry, seamless quartz stone worktops, undermount stainless Franke sink, and pre-wired induction conduit.',
      materials: ['German Blum Soft-Close Hinges', '20mm Polished Quartz Worktop', 'Brushed Stainless Pull-out Faucet with aerator']
    };
  }

  if (f.includes('master') || f.includes('bedroom') || f.includes('en-suite') || f.includes('suite')) {
    return {
      title: featureName,
      category: 'Master Suite Sanctuary',
      description: 'Luxurious master bedroom sanctuary featuring dedicated floor-to-ceiling wardrobe provisions, acoustic soundproofing insulation, and private en-suite bathroom with European rain shower.',
      materials: ['Solid Core Engineered Timber Doors', 'Acoustic Soundproofing Partition Insulation', 'Dual-Flush Duravit European Sanitary Fixtures']
    };
  }

  if (f.includes('window') || f.includes('glazed') || f.includes('sound')) {
    return {
      title: featureName,
      category: 'Acoustic & Climate Engineering',
      description: 'High-performance double-glazed thermally broken aluminum casement windows filled with argon gas for superior sound dampening (reduces street noise by up to 38dB) and heat insulation.',
      materials: ['Powder-Coated Architectural Aluminum Profile', 'Argon Gas-Filled Double Panes', 'Multi-point Security Locking Hardware']
    };
  }

  return {
    title: featureName,
    category: 'Architectural Specification',
    description: `High-specification ${featureName} executed with premium materials and precision engineering to enhance daily residential convenience, longevity, and aesthetic excellence.`,
    materials: ['Complies with Ethiopian Building Code (EBCS)', 'Certified contractor warranty', 'Zero-VOC premium interior paint']
  };
};

const UnitDetailPage = () => {
  const { id } = useParams();
  const { formatPrice } = useCurrency();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [unit, setUnit] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showPlan, setShowPlan] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  // Informative Modals
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [paymentModalOpen, setPaymentModalOpen] = useState(false);
  const [selectedFeature, setSelectedFeature] = useState(null);
  const [dimensionsModalOpen, setDimensionsModalOpen] = useState(false);

  useEffect(() => {
    const fetchUnit = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/units/${id}`);
        if (res.data) {
          setUnit(res.data);
        }
      } catch (err) {
        console.error('Failed to load unit details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchUnit();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!unit) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold font-serif-title text-slate-800 mb-2">Unit Not Found</h2>
        <p className="text-sm text-slate-500 mb-6">The requested residential unit could not be found or has been removed.</p>
        <Link to="/projects" className="px-5 py-2.5 bg-estate-dark text-white rounded-xl text-sm font-semibold">
          Return to Developments
        </Link>
      </div>
    );
  }

  const isSaved = isFavorited(unit.id, 'UNIT');
  const isAvailable = unit.status === 'AVAILABLE';

  const handleFavoriteClick = () => {
    toggleFavorite({
      id: unit.id,
      itemType: 'UNIT',
      title: `Unit ${unit.unit_number} (${unit.bedrooms} Bed, ${unit.project_name})`,
      price: unit.price,
      currency: unit.currency,
      bedrooms: unit.bedrooms,
      bathrooms: unit.bathrooms,
      area_sqm: unit.area_sqm,
      image_url: unit.images?.[0]?.image_url,
      project_name: unit.project_name,
      building_name: unit.building_name,
      status: unit.status
    });
  };

  const images = unit.images && unit.images.length > 0 
    ? unit.images 
    : [{ image_url: '/images/units/living-room-modern.jpg', caption: 'Modern Open Living Space' }];

  let featuresList = [];
  try {
    featuresList = typeof unit.features === 'string' ? JSON.parse(unit.features) : (unit.features || []);
  } catch (e) {
    featuresList = unit.features ? [unit.features] : [];
  }

  const floorPlanUrl = unit.floor_plan_url || '/images/floorplans/plan-2bed-102.jpg';

  // Unit-specific milestone payments calculated dynamically
  const price = parseFloat(unit.price) || 0;
  const milestone15 = price * 0.15;
  const milestone20 = price * 0.20;
  const milestone25 = price * 0.25;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-10">
      
      {/* Navigation Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/projects" className="hover:text-estate-gold">Projects</Link>
          <span>/</span>
          <Link to={`/projects/${unit.project_slug || unit.project_id}`} className="hover:text-estate-gold">
            {unit.project_name}
          </Link>
          <span>/</span>
          <span>{unit.building_name}</span>
          <span>/</span>
          <span>{unit.floor_name || `Floor ${unit.floor_number}`}</span>
          <span>/</span>
          <span className="text-slate-900 font-bold">Unit {unit.unit_number}</span>
        </div>

        <button
          onClick={handleFavoriteClick}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-all ${
            isSaved 
              ? 'bg-rose-50 border-rose-200 text-rose-600' 
              : 'bg-white border-slate-200 text-slate-700 hover:border-rose-400 hover:text-rose-500'
          }`}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current text-rose-500' : ''}`} />
          <span>{isSaved ? 'Saved in Favorites' : 'Save Favorite'}</span>
        </button>
      </div>

      {/* Main Grid: Gallery on Left, Details & Purchase Action on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: Gallery & Floor Plan */}
        <div className="lg:col-span-7 space-y-4">
          
          {/* Main Stage Image */}
          <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
            <img
              src={images[activeImageIndex]?.image_url || '/images/units/living-room-modern.jpg'}
              alt={`Unit ${unit.unit_number} preview`}
              className="w-full h-full object-cover transition-all duration-300"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1000&q=80';
              }}
            />
            
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3.5 py-1 rounded-full text-xs font-black bg-estate-dark text-white border border-slate-700 shadow">
                Unit {unit.unit_number}
              </span>
              
              {/* Clickable Unit Status Badge */}
              <button
                onClick={() => setStatusModalOpen(true)}
                className="cursor-pointer transition-transform hover:scale-105"
                title="Click to view availability & reservation rules"
              >
                <UnitStatusBadge status={unit.status} />
              </button>
            </div>

            {images[activeImageIndex]?.caption && (
              <div className="absolute bottom-3 left-4 right-4 bg-black/60 backdrop-blur-md px-4 py-2 rounded-xl text-xs text-white">
                {images[activeImageIndex].caption}
              </div>
            )}
          </div>

          {/* Thumbnails */}
          {images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-2">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveImageIndex(idx)}
                  className={`relative w-20 h-16 rounded-xl overflow-hidden border-2 shrink-0 transition-all ${
                    activeImageIndex === idx 
                      ? 'border-estate-gold shadow-md scale-105' 
                      : 'border-slate-200 opacity-70 hover:opacity-100'
                  }`}
                >
                  <img
                    src={img.image_url}
                    alt={`Thumb ${idx}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          {/* Floor Plan Callout Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-estate-dark text-estate-gold flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 font-serif-title">Architectural Floor Plan Blueprint</h4>
                <p className="text-xs text-slate-500">CAD Scale layout • {unit.area_sqm} m² Net Usable Area</p>
              </div>
            </div>

            <button
              onClick={() => setShowPlan(true)}
              className="px-4 py-2 rounded-xl bg-white border border-slate-300 hover:border-estate-dark text-slate-800 text-xs font-bold transition-all shadow-sm"
            >
              Enlarge Plan
            </button>
          </div>

        </div>

        {/* Right: Property Information & Agent Inquire Card */}
        <div className="lg:col-span-5 space-y-6">
          
          {/* Main Title & Price Box */}
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-lg space-y-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-bold text-estate-gold uppercase tracking-widest mb-1">
                <span>{unit.project_name} • {unit.building_name}</span>
              </div>
              <h1 className="text-3xl font-bold font-serif-title text-slate-900">
                Unit {unit.unit_number}
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Located on {unit.floor_name || `Floor ${unit.floor_number}`} with premium sunlight orientation.
              </p>
            </div>

            {/* Individual Selling Price Banner - Clickable for Milestone Breakdown */}
            <div 
              onClick={() => setPaymentModalOpen(true)}
              className="p-5 rounded-2xl bg-estate-dark text-white space-y-1.5 cursor-pointer hover:bg-slate-900 transition-all group shadow-md"
              title="Click to view exact 5-tier payment milestone breakdown for this unit"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-slate-300 font-medium block">
                  Guaranteed Direct Selling Price
                </span>
                <span className="text-[10px] text-estate-gold group-hover:underline flex items-center gap-1">
                  <Calculator className="w-3 h-3" />
                  Installment Calculator ↗
                </span>
              </div>
              
              <span className="text-3xl font-bold font-serif-title text-estate-gold block">
                {formatPrice(unit.price, unit.currency)}
              </span>
              
              <div className="flex items-center justify-between pt-1.5 border-t border-slate-800 text-[11px] text-slate-400">
                <span>Unit-specific pricing based on elevation & view.</span>
                <span className="text-slate-300 font-semibold group-hover:text-white">View Payment Terms →</span>
              </div>
            </div>

            {/* Specs Grid - Clickable for Dimension details */}
            <div className="grid grid-cols-3 gap-3 py-3 px-4 bg-slate-50 rounded-2xl text-center border border-slate-100">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Bedrooms</span>
                <span className="text-base font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                  <Bed className="w-4 h-4 text-estate-gold" /> {unit.bedrooms}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Bathrooms</span>
                <span className="text-base font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                  <Bath className="w-4 h-4 text-estate-gold" /> {unit.bathrooms}
                </span>
              </div>
              <button 
                onClick={() => setDimensionsModalOpen(true)}
                className="text-center group/dim hover:bg-white p-1 rounded-xl transition-all"
                title="Click for spatial layout & room dimensions"
              >
                <span className="text-slate-400 text-[10px] uppercase font-bold block group-hover/dim:text-estate-gold">
                  Total Area ↗
                </span>
                <span className="text-base font-bold text-slate-900 group-hover/dim:text-estate-gold flex items-center justify-center gap-1 mt-0.5">
                  <Maximize2 className="w-4 h-4 text-estate-gold" /> {unit.area_sqm} m²
                </span>
              </button>
            </div>

            {/* Features Checklist - Clickable for material specs */}
            {featuresList.length > 0 && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Unit Features & Materials
                  </span>
                  <span className="text-[10px] text-slate-400">Click for material specs</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {featuresList.map((feat, idx) => {
                    const featInfo = getFeatureDetail(feat);
                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedFeature(featInfo)}
                        className="flex items-center justify-between text-xs text-slate-700 bg-slate-50 hover:bg-amber-50/60 p-2.5 rounded-xl border border-slate-100 hover:border-estate-gold/50 transition-all text-left group"
                        title="Click to view material standards"
                      >
                        <div className="flex items-center gap-2 truncate">
                          <CheckCircle2 className="w-3.5 h-3.5 text-estate-gold shrink-0" />
                          <span className="truncate group-hover:text-slate-900 font-medium">{feat}</span>
                        </div>
                        <span className="text-[9px] text-slate-400 group-hover:text-estate-gold font-bold ml-1">
                          Specs ↗
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Description */}
            <div className="text-xs text-slate-600 leading-relaxed border-t border-slate-100 pt-4">
              {unit.description || 'Exclusive residential unit designed with generous living rooms, modern fitted kitchen, European sanitary fixtures, and soundproof insulated windows.'}
            </div>

            {/* Contact Agent CTA Button */}
            <div className="pt-2">
              {isAvailable ? (
                <button
                  onClick={() => setContactModalOpen(true)}
                  className="w-full py-3.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Contact Sales Agent on Unit {unit.unit_number}</span>
                </button>
              ) : (
                <div className="w-full py-3 text-center text-xs font-bold text-rose-600 bg-rose-50 rounded-xl border border-rose-200">
                  This unit has been sold. Explore other units on this floor.
                </div>
              )}
            </div>

            {/* Trust Footer */}
            <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Includes individual title deed processing, developer warranty, and dedicated parking.</span>
            </div>

          </div>

        </div>

      </div>

      {/* Floor Plan Viewer Lightbox Modal */}
      <FloorPlanViewer
        isOpen={showPlan}
        onClose={() => setShowPlan(false)}
        floorPlanUrl={floorPlanUrl}
        unitNumber={unit.unit_number}
        title={`${unit.bedrooms} Bedroom • ${unit.area_sqm} m² • ${unit.project_name}`}
      />

      {/* Contact Agent Modal */}
      <ContactAgentModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        target={unit}
      />

      {/* MODAL 1: Unit Status & Availability Rules Modal */}
      {statusModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-estate-gold" />
                <h3 className="text-base font-bold font-serif-title">Unit Status & Reservation Protocol</h3>
              </div>
              <button onClick={() => setStatusModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="flex items-center gap-2">
                <UnitStatusBadge status={unit.status} />
                <span className="font-bold text-slate-800">Unit {unit.unit_number} Current Registry</span>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950">
                  <strong className="block text-emerald-900 mb-0.5">AVAILABLE</strong>
                  <span>The unit is unencumbered and open for purchase. Submitting an inquiry locks this quoted selling price for 14 days during consultation.</span>
                </div>

                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-950">
                  <strong className="block text-amber-900 mb-0.5">RESERVED</strong>
                  <span>A prospective buyer has placed a formal holding deposit and contract documents are undergoing legal signing. You may join the secondary backup queue.</span>
                </div>

                <div className="p-3 bg-rose-50 rounded-xl border border-rose-200 text-rose-950">
                  <strong className="block text-rose-900 mb-0.5">SOLD</strong>
                  <span>Contract fully executed and individual title deed transferred to the registered homeowner.</span>
                </div>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setStatusModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark text-white rounded-xl font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Unit-Specific Payment Schedule Breakdown Modal */}
      {paymentModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Payment Milestone Schedule</h3>
                  <p className="text-xs text-slate-300">Unit {unit.unit_number} • Direct Developer Calculations</p>
                </div>
              </div>
              <button onClick={() => setPaymentModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Locked Selling Price</span>
                  <span className="text-2xl font-bold font-serif-title text-estate-gold">
                    {formatPrice(unit.price, unit.currency)}
                  </span>
                </div>
                <span className="text-right text-[11px] text-emerald-400 font-semibold block">
                  ✓ Title Deed Included
                </span>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Exact Installments for Unit {unit.unit_number}:
                </span>

                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="p-3 bg-white flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">1. Booking & Contract Signing (15%)</strong>
                      <span className="text-slate-500 text-[11px]">Locks Unit {unit.unit_number}</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">{formatPrice(milestone15, unit.currency)}</span>
                  </div>

                  <div className="p-3 bg-slate-50 flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">2. Foundation Substructure (20%)</strong>
                      <span className="text-slate-500 text-[11px]">Basement slab completed</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">{formatPrice(milestone20, unit.currency)}</span>
                  </div>

                  <div className="p-3 bg-white flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">3. Concrete Superstructure (25%)</strong>
                      <span className="text-slate-500 text-[11px]">Floor slab poured & roof topped out</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">{formatPrice(milestone25, unit.currency)}</span>
                  </div>

                  <div className="p-3 bg-slate-50 flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">4. Internal Finishing & MEP (20%)</strong>
                      <span className="text-slate-500 text-[11px]">Kitchen, tiles, sanitary fixtures</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">{formatPrice(milestone20, unit.currency)}</span>
                  </div>

                  <div className="p-3 bg-white flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">5. Final Handover & Title Deed (20%)</strong>
                      <span className="text-slate-500 text-[11px]">Keys handed over after inspection</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">{formatPrice(milestone20, unit.currency)}</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setPaymentModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark text-white rounded-xl font-bold text-xs"
                >
                  Close Schedule
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Feature Details & Finishing Materials Modal */}
      {selectedFeature && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">{selectedFeature.title}</h3>
                  <p className="text-xs text-slate-300">{selectedFeature.category} • Unit {unit.unit_number}</p>
                </div>
              </div>
              <button onClick={() => setSelectedFeature(null)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <p className="text-slate-700 leading-relaxed text-xs">
                {selectedFeature.description}
              </p>

              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-2">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Material & Fitting Standards:</span>
                <ul className="space-y-1.5">
                  {selectedFeature.materials.map((mat, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700">
                      <Check className="w-3.5 h-3.5 text-estate-gold shrink-0 mt-0.5" />
                      <span>{mat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setSelectedFeature(null)}
                  className="px-5 py-2.5 bg-estate-dark text-white rounded-xl font-bold text-xs"
                >
                  Close Specification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Room Dimensions & Area Breakdown Modal */}
      {dimensionsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Maximize2 className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Floor Space & Spatial Dimensions</h3>
                  <p className="text-xs text-slate-300">Unit {unit.unit_number} • Total {unit.area_sqm} m² Net Usable</p>
                </div>
              </div>
              <button onClick={() => setDimensionsModalOpen(false)} className="text-slate-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-2">
                <div className="flex justify-between items-center text-slate-700">
                  <span>Living & Dining Hall</span>
                  <span className="font-bold">~ {Math.round(unit.area_sqm * 0.38)} m²</span>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>Master Bedroom Suite</span>
                  <span className="font-bold">~ {Math.round(unit.area_sqm * 0.22)} m²</span>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>Secondary Bedroom(s)</span>
                  <span className="font-bold">~ {Math.round(unit.area_sqm * 0.18)} m²</span>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>Kitchen & Utility Area</span>
                  <span className="font-bold">~ {Math.round(unit.area_sqm * 0.12)} m²</span>
                </div>
                <div className="flex justify-between items-center text-slate-700">
                  <span>Bathrooms & Balcony</span>
                  <span className="font-bold">~ {Math.round(unit.area_sqm * 0.10)} m²</span>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-amber-950">
                <strong className="block text-amber-900 mb-0.5">Floor Height & Natural Light:</strong>
                <span>Clear finished ceiling height of 3.0 meters with double-glazed floor-to-ceiling windows ensuring maximum daylighting.</span>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setDimensionsModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark text-white rounded-xl font-bold text-xs"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default UnitDetailPage;
