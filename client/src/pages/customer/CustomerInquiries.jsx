import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Briefcase, User, Clock, ArrowRight, MessageSquare, 
  ShieldCheck, CheckCircle2, AlertCircle, Home, 
  ExternalLink, Info, HelpCircle, X, Sparkles, Building2
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import { InquiryStatusBadge } from '../../components/common/StatusBadge';

const CustomerInquiries = () => {
  const { formatPrice } = useCurrency();
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [priceGuaranteeModalOpen, setPriceGuaranteeModalOpen] = useState(false);

  useEffect(() => {
    const fetchInquiries = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/inquiries/my-inquiries');
        setInquiries(res.data || []);
        if (res.data && res.data.length > 0) {
          const firstDetail = await apiClient.get(`/inquiries/${res.data[0].id}`);
          setSelectedInquiry(firstDetail.data);
        }
      } catch (err) {
        console.error('Failed to load customer inquiries:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchInquiries();
  }, []);

  const handleSelectInquiry = async (id) => {
    try {
      const res = await apiClient.get(`/inquiries/${id}`);
      setSelectedInquiry(res.data);
    } catch (err) {
      console.error('Failed to load inquiry details:', err);
    }
  };

  const getPropertyLink = (inq) => {
    if (!inq) return '/projects';
    if (inq.unit_id) return `/units/${inq.unit_id}`;
    if (inq.private_property_id) return `/houses-villas/${inq.property_slug || inq.private_property_id}`;
    return '/projects';
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
          Customer Portal
        </span>
        <h1 className="text-3xl font-bold font-serif-title text-slate-900">
          My Inquiries & Sales Follow-ups
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Review your submitted property inquiries, track agent follow-ups, and inspect locked price snapshots.
        </p>
      </div>

      {loading ? (
        <div className="py-24 text-center">
          <div className="w-10 h-10 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-slate-500 font-medium">Loading inquiry history...</p>
        </div>
      ) : inquiries.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          
          {/* Inquiry List on Left */}
          <div className="lg:col-span-5 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-2">
              All Inquiries ({inquiries.length})
            </h3>
            {inquiries.map(inq => {
              const isSelected = selectedInquiry?.id === inq.id;
              return (
                <button
                  key={inq.id}
                  onClick={() => handleSelectInquiry(inq.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all ${
                    isSelected 
                      ? 'border-estate-gold bg-amber-50/40 shadow-sm ring-1 ring-estate-gold/30' 
                      : 'border-slate-200 bg-white hover:border-slate-300'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase">
                      Inquiry #{inq.id}
                    </span>
                    <InquiryStatusBadge status={inq.status} />
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 font-serif-title truncate mb-1">
                    {inq.property_summary_snapshot}
                  </h4>

                  <div className="flex items-center justify-between text-xs pt-1 border-t border-slate-100">
                    <span className="font-bold text-estate-dark">
                      {formatPrice(inq.price_snapshot, inq.currency_snapshot)}
                    </span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(inq.created_at).toLocaleDateString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Inquiry Details and Notes on Right */}
          <div className="lg:col-span-7">
            {selectedInquiry ? (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
                
                {/* Header with Clickable Property Link */}
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-100 pb-5">
                  <div className="space-y-1">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest block">
                      Inquiry #{selectedInquiry.id} Details
                    </span>
                    
                    {/* Clickable Property Title */}
                    <Link
                      to={getPropertyLink(selectedInquiry)}
                      className="group inline-flex items-center gap-1.5 text-xl font-bold font-serif-title text-slate-900 hover:text-estate-gold transition-colors"
                      title="Click to view full home listing"
                    >
                      <Home className="w-5 h-5 text-estate-gold shrink-0" />
                      <span>{selectedInquiry.property_summary_snapshot}</span>
                      <ExternalLink className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity text-estate-gold" />
                    </Link>

                    <p className="text-xs text-slate-400">
                      Submitted on {new Date(selectedInquiry.created_at).toLocaleString()}
                    </p>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end gap-2">
                    <InquiryStatusBadge status={selectedInquiry.status} />
                    <Link
                      to={getPropertyLink(selectedInquiry)}
                      className="px-3 py-1.5 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-bold text-[11px] transition-all inline-flex items-center gap-1 shadow-sm"
                    >
                      <span>View Home Page</span>
                      <ExternalLink className="w-3 h-3 text-estate-gold" />
                    </Link>
                  </div>
                </div>

                {/* Price Snapshot Banner with Clickable Info Button */}
                <div className="p-4 rounded-2xl bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">
                      Guaranteed Direct Selling Price Snapshot
                    </span>
                    <span className="text-2xl font-bold font-serif-title text-estate-gold">
                      {formatPrice(selectedInquiry.price_snapshot, selectedInquiry.currency_snapshot)}
                    </span>
                  </div>
                  <button
                    onClick={() => setPriceGuaranteeModalOpen(true)}
                    className="self-start sm:self-auto px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-slate-200 text-xs font-semibold border border-white/20 transition-all flex items-center gap-1.5"
                    title="Click for price lock terms"
                  >
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Price Guarantee Info</span>
                  </button>
                </div>

                {/* Customer Message */}
                <div className="space-y-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                    Your Inquired Message:
                  </span>
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-xs text-slate-700 leading-relaxed italic">
                    "{selectedInquiry.message}"
                  </div>
                </div>

                {/* Assigned Sales Agent Contact Card */}
                <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-amber-900 block">
                    Dedicated Sales Advisor
                  </span>
                  {selectedInquiry.assigned_agent_name ? (
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                      <div>
                        <span className="font-bold text-slate-900 block text-sm">
                          {selectedInquiry.assigned_agent_name}
                        </span>
                        <span className="text-slate-600 block">
                          {selectedInquiry.assigned_agent_email}
                        </span>
                        {selectedInquiry.assigned_agent_phone && (
                          <span className="text-slate-600 block text-[11px] font-medium mt-0.5">
                            Direct: {selectedInquiry.assigned_agent_phone}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        {selectedInquiry.assigned_agent_phone && (
                          <a
                            href={`tel:${selectedInquiry.assigned_agent_phone}`}
                            className="px-3.5 py-2 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all"
                          >
                            Call Advisor
                          </a>
                        )}
                        <a
                          href={`mailto:${selectedInquiry.assigned_agent_email}`}
                          className="px-3.5 py-2 rounded-xl bg-white border border-slate-300 hover:border-slate-500 text-slate-800 font-bold text-xs transition-all shadow-xs"
                        >
                          Email
                        </a>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2 text-xs text-amber-800">
                      <Clock className="w-4 h-4 text-amber-600 shrink-0" />
                      <span>
                        Your inquiry is currently in the open pool. A licensed real estate agent will be assigned shortly.
                      </span>
                    </div>
                  )}
                </div>

                {/* Follow-up Notes Timeline */}
                <div className="space-y-3 pt-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                    <MessageSquare className="w-3.5 h-3.5" />
                    Agent Follow-up Consultation Notes ({selectedInquiry.notes?.length || 0})
                  </h4>

                  {selectedInquiry.notes && selectedInquiry.notes.length > 0 ? (
                    <div className="space-y-2">
                      {selectedInquiry.notes.map(note => (
                        <div key={note.id} className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs space-y-1">
                          <div className="flex items-center justify-between text-[11px] text-slate-400">
                            <span className="font-bold text-slate-700">{note.author_name} ({note.author_role})</span>
                            <span>{new Date(note.created_at).toLocaleString()}</span>
                          </div>
                          <p className="text-slate-700 leading-relaxed">{note.note}</p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 italic">No notes logged yet by the sales agent.</p>
                  )}
                </div>

              </div>
            ) : (
              <div className="py-20 text-center bg-white rounded-3xl border border-slate-200 p-8 text-slate-400">
                Select an inquiry from the list to view its complete timeline.
              </div>
            )}
          </div>

        </div>
      ) : (
        <div className="py-24 text-center bg-white rounded-3xl border border-slate-200 p-8 space-y-4">
          <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
          <h3 className="text-lg font-bold text-slate-800">No Inquiries Submitted</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            When you contact an agent on an apartment unit or villa, your inquiry and price quote will appear here.
          </p>
          <Link
            to="/projects"
            className="inline-block px-5 py-2.5 bg-estate-gold hover:bg-estate-gold-dark text-white rounded-xl text-xs font-bold shadow-md transition-all"
          >
            Explore Projects
          </Link>
        </div>
      )}

      {/* Price Guarantee Policy Modal */}
      {priceGuaranteeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-estate-gold" />
                <h3 className="text-base font-bold font-serif-title">Guaranteed Price Snapshot Policy</h3>
              </div>
              <button 
                onClick={() => setPriceGuaranteeModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-amber-950 space-y-1">
                <span className="font-bold text-sm block">Direct Developer Price Protection</span>
                <p className="text-xs leading-relaxed text-amber-900">
                  When you submit an inquiry through our platform, the exact selling price is locked in our database at that timestamp.
                </p>
              </div>

              <div className="space-y-3">
                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-slate-800">No Broker Markups</strong>
                    <span className="text-slate-600">All prices originate directly from the real estate company with 0% intermediate broker commissions.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-slate-800">14-Day Price Hold During Negotiation</strong>
                    <span className="text-slate-600">Should construction progress trigger a general price revision, your locked quote will be honored during your initial 14-day consultation period.</span>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block text-slate-800">Individual Title Deed Transfer</strong>
                    <span className="text-slate-600">The price covers the complete apartment/villa and standard developer transfer documentation.</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setPriceGuaranteeModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark text-white rounded-xl font-bold text-xs shadow-sm hover:bg-slate-800"
                >
                  Understood
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default CustomerInquiries;
