import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, Bed, Bath, Maximize2, Trees, Car, Heart, 
  ArrowLeft, CheckCircle2, FileText, PhoneCall, ShieldCheck, Sparkles 
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import { useFavorites } from '../../context/FavoritesContext';
import { UnitStatusBadge } from '../../components/common/StatusBadge';
import FloorPlanViewer from '../../components/property/FloorPlanViewer';
import ContactAgentModal from '../../components/property/ContactAgentModal';

const HouseDetailPage = () => {
  const { id } = useParams();
  const { formatPrice } = useCurrency();
  const { isFavorited, toggleFavorite } = useFavorites();

  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [showPlan, setShowPlan] = useState(false);
  const [contactModalOpen, setContactModalOpen] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/properties/${id}`);
        if (res.data) {
          setProperty(res.data);
        }
      } catch (err) {
        console.error('Failed to load private property details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!property) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold font-serif-title text-slate-800 mb-2">Property Not Found</h2>
        <p className="text-sm text-slate-500 mb-6">The requested private property could not be found.</p>
        <Link to="/houses-villas" className="px-5 py-2.5 bg-estate-dark text-white rounded-xl text-sm font-semibold">
          Return to Villas & Houses
        </Link>
      </div>
    );
  }

  const isSaved = isFavorited({ privatePropertyId: property.id });
  const isAvailable = property.status === 'AVAILABLE';

  const handleFavoriteClick = async () => {
    try {
      await toggleFavorite({ privatePropertyId: property.id });
    } catch (err) {
      alert(err.message || 'Please log in to save favorites');
    }
  };

  const images = property.images && property.images.length > 0 
    ? property.images 
    : [{ image_url: property.main_image || '/images/properties/villa-old-airport-main.jpg' }];

  let amenitiesList = [];
  try {
    amenitiesList = typeof property.amenities === 'string' ? JSON.parse(property.amenities) : (property.amenities || []);
  } catch (e) {
    amenitiesList = property.amenities ? [property.amenities] : [];
  }

  const floorPlanUrl = property.floor_plan_url || '/images/floorplans/villa-old-airport-plan.jpg';

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-10">
      
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
          <Link to="/" className="hover:text-estate-gold">Home</Link>
          <span>/</span>
          <Link to="/houses-villas" className="hover:text-estate-gold">Houses & Villas</Link>
          <span>/</span>
          <span className="text-slate-900 font-bold truncate max-w-xs">{property.title}</span>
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

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Left: Photos & Floor Plan */}
        <div className="lg:col-span-7 space-y-4">
          <div className="relative aspect-[16/10] rounded-3xl overflow-hidden bg-slate-100 border border-slate-200 shadow-md">
            <img
              src={images[activeImageIndex]?.image_url || property.main_image}
              alt={property.title}
              className="w-full h-full object-cover transition-all duration-300"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=1000&q=80';
              }}
            />
            <div className="absolute top-4 left-4 flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-white/95 text-slate-800 shadow">
                {property.property_type}
              </span>
              <UnitStatusBadge status={property.status} />
            </div>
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

          {/* Floor Plan Card */}
          <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-estate-dark text-estate-gold flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm font-bold text-slate-900 font-serif-title">Architectural Villa Floor Plan</h4>
                <p className="text-xs text-slate-500">{property.building_area_sqm} m² Built Area across {property.floors} Floors</p>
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

        {/* Right: Property Details & Purchase Action */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/90 shadow-lg space-y-6">
            <div>
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-1">
                <MapPin className="w-3.5 h-3.5 text-estate-gold" />
                <span>{property.location}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold font-serif-title text-slate-900">
                {property.title}
              </h1>
            </div>

            {/* Price Box */}
            <div className="p-5 rounded-2xl bg-estate-dark text-white space-y-1">
              <span className="text-[11px] uppercase tracking-wider text-slate-300 font-medium block">
                Listed Selling Price
              </span>
              <span className="text-3xl font-bold font-serif-title text-estate-gold block">
                {formatPrice(property.price, property.currency)}
              </span>
              <p className="text-[11px] text-slate-400 pt-1 border-t border-slate-800">
                Direct owner title deed transfer • No middleman broker fee.
              </p>
            </div>

            {/* Specs Grid */}
            <div className="grid grid-cols-4 gap-2 py-3 px-3 bg-slate-50 rounded-2xl text-center border border-slate-100 text-xs">
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Bed</span>
                <span className="font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                  <Bed className="w-3.5 h-3.5 text-estate-gold" /> {property.bedrooms}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Bath</span>
                <span className="font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                  <Bath className="w-3.5 h-3.5 text-estate-gold" /> {property.bathrooms}
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Build Area</span>
                <span className="font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                  <Maximize2 className="w-3.5 h-3.5 text-estate-gold" /> {property.building_area_sqm} m²
                </span>
              </div>
              <div>
                <span className="text-slate-400 text-[10px] uppercase font-bold block">Land Area</span>
                <span className="font-bold text-slate-900 flex items-center justify-center gap-1 mt-0.5">
                  <Trees className="w-3.5 h-3.5 text-estate-gold" /> {property.land_area_sqm} m²
                </span>
              </div>
            </div>

            {/* Additional Features */}
            <div className="flex flex-wrap items-center gap-4 text-xs text-slate-600 bg-slate-50 p-3 rounded-xl border border-slate-100">
              <span className="flex items-center gap-1.5 font-medium">
                <Car className="w-4 h-4 text-slate-500" /> {property.parking_spaces} Parking Spaces
              </span>
              {property.has_garden ? (
                <span className="flex items-center gap-1.5 text-emerald-700 font-semibold">
                  <Trees className="w-4 h-4" /> Private Landscaped Lawn
                </span>
              ) : null}
              <span>{property.floors} Levels</span>
            </div>

            {/* Description */}
            <p className="text-xs text-slate-600 leading-relaxed">
              {property.description}
            </p>

            {/* Amenities Checklist */}
            {amenitiesList.length > 0 && (
              <div className="space-y-2 border-t border-slate-100 pt-4">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">Amenities & Security</span>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {amenitiesList.map((item, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-estate-gold shrink-0" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            <div className="pt-2">
              {isAvailable ? (
                <button
                  onClick={() => setContactModalOpen(true)}
                  className="w-full py-3.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-sm shadow-md transition-all flex items-center justify-center gap-2"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>Contact Sales Agent on this Property</span>
                </button>
              ) : (
                <div className="w-full py-3 text-center text-xs font-bold text-rose-600 bg-rose-50 rounded-xl border border-rose-200">
                  This property is no longer available.
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-2 border-t border-slate-100">
              <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
              <span>Full clean ownership documents verified by legal department.</span>
            </div>
          </div>
        </div>

      </div>

      {/* Floor Plan Viewer */}
      <FloorPlanViewer
        isOpen={showPlan}
        onClose={() => setShowPlan(false)}
        floorPlanUrl={floorPlanUrl}
        title={property.title}
      />

      {/* Contact Agent Modal */}
      <ContactAgentModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        target={property}
      />

    </div>
  );
};

export default HouseDetailPage;
