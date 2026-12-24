import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Bed, Bath, Maximize2, Trees, Heart, ArrowRight } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { useFavorites } from '../../context/FavoritesContext';
import { UnitStatusBadge } from '../common/StatusBadge';

const PropertyCard = ({ property, onContactClick }) => {
  const { formatPrice } = useCurrency();
  const { isFavorited, toggleFavorite } = useFavorites();

  const isSaved = isFavorited({ privatePropertyId: property.id });

  const handleFavoriteClick = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleFavorite({ privatePropertyId: property.id });
    } catch (err) {
      alert(err.message || 'Please log in to save favorites');
    }
  };

  const mainImage = property.main_image || '/images/properties/villa-old-airport-main.jpg';

  const typeLabels = {
    VILLA: 'Contemporary Villa',
    LUXURY_VILLA: 'Luxury Diplomatic Villa',
    HOUSE: 'Private Residence',
    TOWNHOUSE: 'Urban Townhouse'
  };

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-estate-gold/40 transition-all duration-300 flex flex-col">
      {/* Media & Badges */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={mainImage}
          alt={property.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <UnitStatusBadge status={property.status} className="shadow-sm" />
          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/90 text-slate-800 backdrop-blur-sm shadow-sm">
            {typeLabels[property.property_type] || property.property_type}
          </span>
        </div>

        {/* Favorite Button */}
        <button
          onClick={handleFavoriteClick}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md transition-all shadow-sm ${
            isSaved 
              ? 'bg-rose-500 text-white' 
              : 'bg-white/80 text-slate-700 hover:bg-white hover:text-rose-500'
          }`}
          title={isSaved ? 'Remove from favorites' : 'Save favorite'}
        >
          <Heart className={`w-4 h-4 ${isSaved ? 'fill-current' : ''}`} />
        </button>

        {/* Price Tag */}
        <div className="absolute bottom-3 left-3 text-white">
          <span className="text-[11px] uppercase tracking-wider text-slate-300 font-medium block">Price</span>
          <span className="text-xl font-bold font-serif-title text-white drop-shadow">
            {formatPrice(property.price, property.currency)}
          </span>
        </div>
      </div>

      {/* Body Details */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
            <MapPin className="w-3.5 h-3.5 text-estate-gold shrink-0" />
            <span className="truncate">{property.location}</span>
          </div>

          <h3 className="text-lg font-bold text-slate-900 group-hover:text-estate-gold transition-colors font-serif-title mb-2 line-clamp-1">
            {property.title}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {property.description}
          </p>

          {/* Key Property Specs */}
          <div className="grid grid-cols-3 gap-2 py-2.5 px-3 bg-slate-50 rounded-xl text-center mb-4 text-xs font-medium text-slate-700">
            <div className="flex flex-col items-center">
              <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                <Bed className="w-3 h-3 text-estate-gold" /> Bed
              </span>
              <span className="font-bold text-slate-900 mt-0.5">{property.bedrooms}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                <Bath className="w-3 h-3 text-estate-gold" /> Bath
              </span>
              <span className="font-bold text-slate-900 mt-0.5">{property.bathrooms}</span>
            </div>
            <div className="flex flex-col items-center">
              <span className="text-slate-400 text-[10px] uppercase font-bold flex items-center gap-1">
                <Maximize2 className="w-3 h-3 text-estate-gold" /> Area
              </span>
              <span className="font-bold text-slate-900 mt-0.5">{property.building_area_sqm} m²</span>
            </div>
          </div>

          {/* Highlights tag */}
          <div className="flex items-center gap-3 text-xs text-slate-500 mb-4">
            {property.has_garden ? (
              <span className="flex items-center gap-1 text-emerald-600 font-medium">
                <Trees className="w-3.5 h-3.5" /> Private Garden
              </span>
            ) : null}
            {property.land_area_sqm > 0 && (
              <span className="text-slate-500">
                Land: {property.land_area_sqm} m²
              </span>
            )}
            {property.parking_spaces > 0 && (
              <span className="text-slate-500">
                {property.parking_spaces} Parking
              </span>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-4 border-t border-slate-100 flex items-center gap-2">
          <Link
            to={`/houses-villas/${property.slug || property.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl border border-slate-200 hover:border-slate-800 text-slate-800 hover:bg-slate-800 hover:text-white font-medium text-xs transition-all"
          >
            <span>View Details</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
          {property.status === 'AVAILABLE' && onContactClick && (
            <button
              onClick={() => onContactClick(property)}
              className="px-4 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-semibold text-xs shadow-sm transition-all"
            >
              Contact Agent
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default PropertyCard;
