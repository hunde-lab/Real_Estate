import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Bed, Bath, Maximize2, Heart, ArrowRight, Eye, FileText, CheckCircle2 } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useFavorites } from '../../context/FavoritesContext';
import { UnitStatusBadge } from '../common/StatusBadge';
import FloorPlanViewer from '../property/FloorPlanViewer';

const UnitCard = ({ unit, onContactClick }) => {
  const { formatPrice } = useCurrency();
  const { isFavorited, toggleFavorite } = useFavorites();
  const [showPlan, setShowPlan] = useState(false);

  const isSaved = isFavorited({ unitId: unit.id });

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleFavorite({ unitId: unit.id });
    } catch (err) {
      alert(err.message || 'Please log in to save favorites');
    }
  };

  const isAvailable = unit.status === 'AVAILABLE';
  const isSold = unit.status === 'SOLD';

  const unitImage = unit.primary_image || (unit.images && unit.images[0]?.image_url) || '/images/units/living-room-modern.jpg';
  const floorPlan = unit.floor_plan_url || '/images/floorplans/plan-2bed-102.jpg';

  return (
    <>
      <div className={`group bg-white rounded-2xl overflow-hidden border transition-all duration-300 flex flex-col ${
        isSold 
          ? 'border-slate-200 opacity-80 bg-slate-50/50' 
          : 'border-slate-200/90 shadow-sm hover:shadow-xl hover:border-estate-gold/50'
      }`}>
        {/* Media & Header */}
        <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
          <Link to={`/units/${unit.id}`} className="block w-full h-full">
            <img
              src={unitImage}
              alt={`Unit ${unit.unit_number}`}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              onError={(e) => {
                e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
          </Link>

          {/* Unit Number & Status Badges */}
          <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-none">
            <span className="px-3 py-1 rounded-full text-xs font-black tracking-wider bg-estate-dark text-white border border-slate-700 shadow">
              {unit.unit_number}
            </span>
            <UnitStatusBadge status={unit.status} className="shadow-sm" />
          </div>

          {/* Favorite Button */}
          {!isSold && (
            <button
              onClick={handleFavoriteClick}
              className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-sm z-10 ${
                isSaved 
                  ? 'bg-rose-500 text-white' 
                  : 'bg-white/80 text-slate-700 hover:bg-white hover:text-rose-500'
              }`}
              title={isSaved ? 'Remove from favorites' : 'Save favorite'}
            >
              <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
            </button>
          )}

          {/* Floor & Building Tag */}
          <Link to={`/units/${unit.id}`} className="absolute bottom-3 left-3 text-white hover:opacity-90">
            <span className="text-[11px] font-medium text-slate-300 block">
              {unit.building_name || 'Building'} • {unit.floor_name || `Floor ${unit.floor_number}`}
            </span>
            <span className="text-lg font-bold font-serif-title text-white drop-shadow">
              {formatPrice(unit.price, unit.currency)}
            </span>
          </Link>
        </div>

        {/* Card Body */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            {/* Specs Grid */}
            <div className="grid grid-cols-3 gap-2 py-2 px-3 bg-slate-50 rounded-xl text-center mb-4 text-xs font-medium text-slate-700 border border-slate-100">
              <div className="flex flex-col items-center">
                <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <Bed className="w-3 h-3 text-estate-gold" /> Bed
                </span>
                <span className="font-bold text-slate-900 mt-0.5">{unit.bedrooms}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <Bath className="w-3 h-3 text-estate-gold" /> Bath
                </span>
                <span className="font-bold text-slate-900 mt-0.5">{unit.bathrooms}</span>
              </div>
              <div className="flex flex-col items-center">
                <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                  <Maximize2 className="w-3 h-3 text-estate-gold" /> Area
                </span>
                <span className="font-bold text-slate-900 mt-0.5">{unit.area_sqm} m²</span>
              </div>
            </div>

            <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
              {unit.description || `${unit.bedrooms} Bedroom luxury residence with modern kitchen and high-grade finishes.`}
            </p>
          </div>

          {/* Action Row */}
          <div className="pt-3 border-t border-slate-100 space-y-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPlan(true)}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold transition-colors"
              >
                <FileText className="w-3.5 h-3.5 text-estate-gold" />
                <span>Floor Plan</span>
              </button>

              <Link
                to={`/units/${unit.id}`}
                className="flex-1 inline-flex items-center justify-center gap-1 px-3 py-2 rounded-xl border border-slate-200 hover:border-slate-800 text-slate-800 text-xs font-semibold transition-colors hover:bg-slate-800 hover:text-white"
              >
                <Eye className="w-3.5 h-3.5" />
                <span>Details</span>
              </Link>
            </div>

            {isAvailable ? (
              <button
                type="button"
                onClick={() => onContactClick && onContactClick(unit)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white text-xs font-bold shadow-sm transition-all"
              >
                <span>Contact Agent</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : isSold ? (
              <div className="w-full py-2 text-center text-xs font-bold text-rose-600 bg-rose-50 rounded-xl border border-rose-100">
                Property Sold
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onContactClick && onContactClick(unit)}
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold shadow-sm transition-all"
              >
                <span>Inquire on Waitlist</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Floor Plan Viewer Lightbox */}
      <FloorPlanViewer
        isOpen={showPlan}
        onClose={() => setShowPlan(false)}
        floorPlanUrl={floorPlan}
        unitNumber={unit.unit_number}
        title={`${unit.bedrooms} Bedroom • ${unit.area_sqm} m²`}
      />
    </>
  );
};

export default UnitCard;
