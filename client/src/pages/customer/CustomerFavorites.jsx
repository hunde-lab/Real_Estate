import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Heart, Trash2, ArrowRight, Home, Building, Eye, PhoneCall } from 'lucide-react';
import { useFavorites } from '../../context/FavoritesContext';
import { useCurrency } from '../../context/CurrencyContext';
import { UnitStatusBadge } from '../../components/common/StatusBadge';
import ContactAgentModal from '../../components/property/ContactAgentModal';

const CustomerFavorites = () => {
  const { favorites, removeFavorite, loading } = useFavorites();
  const { formatPrice } = useCurrency();

  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState(null);

  const handleContactClick = (item) => {
    setSelectedTarget(item);
    setContactModalOpen(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
            Customer Dashboard
          </span>
          <h1 className="text-3xl font-bold font-serif-title text-slate-900">
            Saved Favorite Properties ({favorites.length})
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Review and compare saved apartment units and private residences.
          </p>
        </div>

        <Link
          to="/projects"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-estate-dark text-white text-xs font-bold hover:bg-slate-800 transition-all"
        >
          <span>Explore More Units</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Favorites List */}
      {loading ? (
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Loading saved properties...</p>
        </div>
      ) : favorites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {favorites.map(fav => {
            const isUnit = fav.type === 'UNIT';
            const item = fav.item;

            return (
              <div
                key={fav.favorite_id}
                className="bg-white rounded-2xl overflow-hidden border border-slate-200/90 shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/10] bg-slate-100 overflow-hidden">
                    <img
                      src={item.image || '/images/units/living-room-modern.jpg'}
                      alt="Property"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 left-3 flex items-center gap-1.5">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-estate-dark text-white">
                        {isUnit ? `Unit ${item.unit_number}` : item.property_type}
                      </span>
                      <UnitStatusBadge status={item.status} />
                    </div>

                    <button
                      onClick={() => removeFavorite(fav.favorite_id)}
                      className="absolute top-3 right-3 p-2 rounded-full bg-white/90 text-slate-600 hover:text-rose-600 hover:bg-white shadow transition-colors"
                      title="Remove from favorites"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-5 space-y-3">
                    <div>
                      <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">
                        {isUnit ? `${item.project_name} • ${item.building_name}` : item.location}
                      </span>
                      <h3 className="text-base font-bold text-slate-900 font-serif-title truncate">
                        {isUnit ? `Unit ${item.unit_number} (${item.bedrooms} Bedroom)` : item.title}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-600 py-2 border-y border-slate-100">
                      <span>{item.bedrooms} Bedrooms • {item.bathrooms} Bath</span>
                      <span>{item.area_sqm || item.building_area_sqm} m² Area</span>
                    </div>

                    <div className="flex items-baseline justify-between">
                      <span className="text-xs text-slate-400">Price:</span>
                      <span className="text-lg font-bold font-serif-title text-estate-dark">
                        {formatPrice(item.price, item.currency)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Card Actions */}
                <div className="p-5 pt-0 border-t border-slate-100 mt-2 flex items-center gap-2">
                  <Link
                    to={isUnit ? `/units/${item.id}` : `/houses-villas/${item.slug || item.id}`}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-slate-200 hover:border-slate-800 text-slate-800 text-xs font-bold transition-all hover:bg-slate-800 hover:text-white"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View</span>
                  </Link>
                  {item.status === 'AVAILABLE' && (
                    <button
                      onClick={() => handleContactClick(item)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white text-xs font-bold shadow-sm transition-all"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Contact</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <Heart className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">Your Favorites List is Empty</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            Click the heart icon on any apartment unit or villa to save and track it here.
          </p>
          <Link
            to="/projects"
            className="inline-block px-5 py-2.5 rounded-xl bg-estate-gold text-white text-xs font-bold shadow-sm"
          >
            Start Exploring Units
          </Link>
        </div>
      )}

      {/* Contact Modal */}
      <ContactAgentModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        target={selectedTarget}
      />

    </div>
  );
};

export default CustomerFavorites;
