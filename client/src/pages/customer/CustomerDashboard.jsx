import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Heart, Briefcase, User, Building, ArrowRight, 
  Clock, ShieldCheck, PhoneCall, Sparkles 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { useFavorites } from '../../context/FavoritesContext';
import apiClient from '../../services/apiClient';
import { InquiryStatusBadge } from '../../components/common/StatusBadge';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const { formatPrice } = useCurrency();
  const { favorites, favoritesCount } = useFavorites();

  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchInquiries = async () => {
      try {
        const res = await apiClient.get('/inquiries/my-inquiries?limit=5');
        setInquiries(res.data || []);
      } catch (err) {
        console.error('Failed to load inquiries:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-10">
      
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-estate-dark via-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-10 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6 border border-slate-800">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-estate-gold/20 text-estate-gold text-xs font-bold uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5" /> Customer Portal
          </div>
          <h1 className="text-3xl font-bold font-serif-title">
            Welcome back, {user?.full_name}!
          </h1>
          <p className="text-sm text-slate-300 max-w-lg">
            Track your property inquiries, review price snapshots, and manage your saved units all in one place.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            to="/projects"
            className="px-5 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-xs shadow-md transition-all"
          >
            Explore Projects
          </Link>
          <Link
            to="/houses-villas"
            className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all"
          >
            Villas & Houses
          </Link>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Saved Favorites</span>
            <span className="text-3xl font-bold font-serif-title text-slate-900 mt-1 block">
              {favoritesCount}
            </span>
            <Link to="/dashboard/favorites" className="text-xs font-bold text-estate-gold hover:underline mt-2 inline-block">
              View saved units →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-50 text-rose-500 flex items-center justify-center">
            <Heart className="w-6 h-6 fill-rose-500/20" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Submitted Inquiries</span>
            <span className="text-3xl font-bold font-serif-title text-slate-900 mt-1 block">
              {inquiries.length}
            </span>
            <Link to="/dashboard/inquiries" className="text-xs font-bold text-estate-gold hover:underline mt-2 inline-block">
              View inquiry timeline →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Briefcase className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-sm flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Verified Account</span>
            <span className="text-base font-bold text-slate-900 mt-1 block truncate max-w-[160px]">
              {user?.email}
            </span>
            <Link to="/dashboard/profile" className="text-xs font-bold text-estate-gold hover:underline mt-2 inline-block">
              Edit profile settings →
            </Link>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Recent Inquiries Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden space-y-4 p-6 sm:p-8">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold font-serif-title text-slate-900">Recent Inquiries & Status</h2>
            <p className="text-xs text-slate-500">Track assigned sales agents and response stages</p>
          </div>
          <Link to="/dashboard/inquiries" className="text-xs font-bold text-estate-gold hover:underline">
            View All ({inquiries.length})
          </Link>
        </div>

        {loading ? (
          <div className="py-12 text-center text-xs text-slate-500">Loading inquiries...</div>
        ) : inquiries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Property (Clickable)</th>
                  <th className="py-3 px-4">Price Snapshot</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Assigned Agent</th>
                  <th className="py-3 px-4">Submitted Date</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inquiries.map(inq => {
                  const propertyUrl = inq.unit_id 
                    ? `/units/${inq.unit_id}` 
                    : inq.private_property_id 
                      ? `/houses-villas/${inq.property_slug || inq.private_property_id}` 
                      : '/projects';

                  return (
                    <tr key={inq.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 max-w-xs">
                        <Link 
                          to={propertyUrl}
                          className="font-semibold text-slate-900 hover:text-estate-gold truncate block transition-colors"
                          title="Click to view home details"
                        >
                          {inq.property_summary_snapshot}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                        {formatPrice(inq.price_snapshot, inq.currency_snapshot)}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <InquiryStatusBadge status={inq.status} />
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium whitespace-nowrap">
                        {inq.assigned_agent_name ? (
                          <span className="flex items-center gap-1.5 text-slate-800">
                            <User className="w-3.5 h-3.5 text-estate-gold" />
                            {inq.assigned_agent_name}
                          </span>
                        ) : (
                          <span className="text-amber-700 font-medium italic">Pending Assignment</span>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-slate-500 whitespace-nowrap">
                        {new Date(inq.created_at).toLocaleDateString()}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap space-x-1.5">
                        <Link
                          to={propertyUrl}
                          className="px-2.5 py-1 rounded-lg border border-slate-200 hover:border-slate-400 bg-white text-slate-700 font-semibold text-[11px] transition-all inline-block"
                        >
                          View Home
                        </Link>
                        <Link
                          to="/dashboard/inquiries"
                          className="px-2.5 py-1 rounded-lg bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-[11px] transition-all inline-block shadow-xs"
                        >
                          Timeline
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-12 text-center text-slate-500 space-y-2">
            <Briefcase className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-sm">You haven't submitted any property inquiries yet.</p>
            <Link to="/projects" className="text-xs font-bold text-estate-gold hover:underline inline-block">
              Explore apartments & contact an agent
            </Link>
          </div>
        )}
      </div>

      {/* Saved Favorites Preview */}
      {favorites.length > 0 && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold font-serif-title text-slate-900">Your Saved Properties ({favorites.length})</h2>
            <Link to="/dashboard/favorites" className="text-xs font-bold text-estate-gold hover:underline">
              Manage Favorites →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {favorites.slice(0, 3).map(fav => (
              <div key={fav.favorite_id} className="bg-white p-4 rounded-2xl border border-slate-200 flex gap-4 items-center">
                <img
                  src={fav.item.image || '/images/units/living-room-modern.jpg'}
                  alt="Saved property"
                  className="w-20 h-20 rounded-xl object-cover shrink-0 bg-slate-100"
                />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                    {fav.type === 'UNIT' ? `Unit ${fav.item.unit_number}` : fav.item.property_type}
                  </span>
                  <h4 className="text-sm font-bold text-slate-900 truncate font-serif-title">
                    {fav.type === 'UNIT' ? fav.item.project_name : fav.item.title}
                  </h4>
                  <span className="text-xs font-bold text-estate-gold block mt-0.5">
                    {formatPrice(fav.item.price, fav.item.currency)}
                  </span>
                  <Link
                    to={fav.type === 'UNIT' ? `/units/${fav.item.id}` : `/houses-villas/${fav.item.slug || fav.item.id}`}
                    className="text-[11px] font-bold text-slate-700 hover:text-estate-gold inline-flex items-center gap-1 mt-1"
                  >
                    <span>View Property</span>
                    <ArrowRight className="w-3 h-3" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerDashboard;
