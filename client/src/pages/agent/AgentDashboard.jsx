import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Briefcase, User, Clock, MessageSquare, CheckCircle2, 
  Search, Filter, Phone, Mail, ArrowUpRight, Plus, X,
  Info, Home, Building2, Bed, Bath, Maximize2, Tag, 
  ShieldCheck, Sparkles, ExternalLink, HelpCircle
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';
import { InquiryStatusBadge, UnitStatusBadge } from '../../components/common/StatusBadge';

const AgentDashboard = () => {
  const { user } = useAuth();
  const { formatPrice } = useCurrency();

  const [inquiries, setInquiries] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [leadScope, setLeadScope] = useState('assigned'); // 'assigned' | 'unassigned' | 'all'
  const [searchQuery, setSearchQuery] = useState('');

  // Modals state
  const [actionModalOpen, setActionModalOpen] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [newNote, setNewNote] = useState('');
  const [newStatus, setNewStatus] = useState('');
  const [updating, setUpdating] = useState(false);

  // Property info preview modal
  const [propertyModalOpen, setPropertyModalOpen] = useState(false);
  const [propertyPreviewData, setPropertyPreviewData] = useState(null);

  // Customer info preview modal
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [customerPreviewData, setCustomerPreviewData] = useState(null);

  // Claiming state
  const [claimingId, setClaimingId] = useState(null);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [inqRes, statsRes] = await Promise.all([
        apiClient.get('/inquiries', {
          params: {
            scope: leadScope,
            status: statusFilter !== 'ALL' ? statusFilter : undefined,
            search: searchQuery.trim() || undefined
          }
        }),
        apiClient.get('/inquiries/stats')
      ]);

      setInquiries(inqRes.data || []);
      setStats(statsRes.data || null);
    } catch (err) {
      console.error('Failed to load agent workspace:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [leadScope, statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchDashboardData();
  };

  const openActionModal = async (inq) => {
    try {
      const res = await apiClient.get(`/inquiries/${inq.id}`);
      setSelectedInquiry(res.data || inq);
    } catch (e) {
      setSelectedInquiry(inq);
    }
    setNewStatus(inq.status);
    setNewNote('');
    setActionModalOpen(true);
  };

  const openPropertyModal = (inq) => {
    setPropertyPreviewData(inq);
    setPropertyModalOpen(true);
  };

  const openCustomerModal = (inq) => {
    setCustomerPreviewData(inq);
    setCustomerModalOpen(true);
  };

  const handleClaimLead = async (inquiryId) => {
    setClaimingId(inquiryId);
    try {
      await apiClient.put(`/inquiries/${inquiryId}/claim`);
      await fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to claim inquiry');
    } finally {
      setClaimingId(null);
    }
  };

  const handleUpdateInquiry = async (e) => {
    e.preventDefault();
    if (!selectedInquiry) return;
    setUpdating(true);

    try {
      if (newStatus && newStatus !== selectedInquiry.status) {
        await apiClient.put(`/inquiries/${selectedInquiry.id}/status`, { status: newStatus });
      }

      if (newNote.trim()) {
        await apiClient.post(`/inquiries/${selectedInquiry.id}/notes`, { note: newNote });
      }

      setActionModalOpen(false);
      await fetchDashboardData();
    } catch (err) {
      alert(err.message || 'Failed to update inquiry');
    } finally {
      setUpdating(false);
    }
  };

  const filteredInquiries = inquiries.filter(i => {
    if (statusFilter !== 'ALL' && i.status !== statusFilter) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = i.customer_name?.toLowerCase().includes(q);
      const matchEmail = i.customer_email?.toLowerCase().includes(q);
      const matchPhone = i.customer_phone?.toLowerCase().includes(q);
      const matchProp = i.property_summary_snapshot?.toLowerCase().includes(q);
      if (!matchName && !matchEmail && !matchPhone && !matchProp) return false;
    }
    return true;
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
            Sales & Advisory Center
          </span>
          <h1 className="text-3xl font-bold font-serif-title text-slate-900">
            Sales Agent Workspace
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Logged in as <strong className="text-slate-800">{user?.full_name}</strong> ({user?.email}) • Manage buyer inquiries, claim open leads, and log consultation notes.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="px-4 py-2 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-sm transition-all flex items-center gap-1.5 self-start sm:self-auto"
        >
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>Refresh Leads</span>
        </button>
      </div>

      {/* KPI Stats Bar */}
      {stats && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          <div 
            onClick={() => { setLeadScope('assigned'); setStatusFilter('ALL'); }}
            className={`cursor-pointer p-4 rounded-2xl border shadow-sm transition-all ${
              leadScope === 'assigned' 
                ? 'bg-slate-900 text-white border-slate-900 shadow-md ring-2 ring-estate-gold/40' 
                : 'bg-white hover:bg-slate-50 border-slate-200'
            }`}
          >
            <span className={`text-[10px] uppercase font-bold block ${leadScope === 'assigned' ? 'text-estate-gold' : 'text-slate-400'}`}>
              My Assigned
            </span>
            <span className="text-2xl font-bold font-serif-title mt-1 block">
              {stats.total_inquiries || 0}
            </span>
            <span className="text-[10px] opacity-75 mt-0.5 block">Click to view my leads</span>
          </div>

          <div 
            onClick={() => { setLeadScope('unassigned'); setStatusFilter('ALL'); }}
            className={`cursor-pointer p-4 rounded-2xl border shadow-sm transition-all relative overflow-hidden ${
              leadScope === 'unassigned'
                ? 'bg-amber-600 text-white border-amber-600 ring-2 ring-amber-400'
                : 'bg-amber-50/70 border-amber-200 hover:bg-amber-100/60 text-amber-900'
            }`}
          >
            {stats.unassigned_inquiries > 0 && (
              <span className="absolute top-2 right-2 w-2 h-2 rounded-full bg-rose-500 animate-ping"></span>
            )}
            <span className="text-[10px] uppercase font-bold block">
              Open Pool
            </span>
            <span className="text-2xl font-bold font-serif-title mt-1 block">
              {stats.unassigned_inquiries || 0}
            </span>
            <span className="text-[10px] opacity-85 mt-0.5 block">Awaiting agent claim</span>
          </div>

          <div className="bg-blue-50/70 p-4 rounded-2xl border border-blue-200 shadow-sm text-blue-950">
            <span className="text-[10px] uppercase font-bold text-blue-600 block">New Leads</span>
            <span className="text-2xl font-bold font-serif-title text-blue-950 mt-1 block">
              {stats.new_inquiries || 0}
            </span>
            <span className="text-[10px] text-blue-700 mt-0.5 block">Requires first contact</span>
          </div>

          <div className="bg-purple-50/70 p-4 rounded-2xl border border-purple-200 shadow-sm text-purple-950">
            <span className="text-[10px] uppercase font-bold text-purple-700 block">Contacted</span>
            <span className="text-2xl font-bold font-serif-title text-purple-950 mt-1 block">
              {stats.contacted_inquiries || 0}
            </span>
            <span className="text-[10px] text-purple-700 mt-0.5 block">Initial outreach done</span>
          </div>

          <div className="bg-emerald-50/70 p-4 rounded-2xl border border-emerald-200 shadow-sm text-emerald-950">
            <span className="text-[10px] uppercase font-bold text-emerald-700 block">Interested</span>
            <span className="text-2xl font-bold font-serif-title text-emerald-950 mt-1 block">
              {stats.interested_inquiries || 0}
            </span>
            <span className="text-[10px] text-emerald-700 mt-0.5 block">Ready for site tour</span>
          </div>

          <div className="bg-slate-100 p-4 rounded-2xl border border-slate-200 shadow-sm text-slate-800">
            <span className="text-[10px] uppercase font-bold text-slate-500 block">Closed Deals</span>
            <span className="text-2xl font-bold font-serif-title text-slate-900 mt-1 block">
              {stats.closed_inquiries || 0}
            </span>
            <span className="text-[10px] text-slate-500 mt-0.5 block">Completed contracts</span>
          </div>
        </div>
      )}

      {/* Scope Navigation Tabs (My Assigned vs Open Pool vs All Team) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-50 p-2 sm:p-2.5 rounded-2xl border border-slate-200">
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setLeadScope('assigned')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              leadScope === 'assigned'
                ? 'bg-estate-dark text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <User className="w-3.5 h-3.5 text-estate-gold" />
            <span>My Assigned Inquiries</span>
            <span className={`px-1.5 py-0.2 rounded-full text-[10px] ${leadScope === 'assigned' ? 'bg-estate-gold text-slate-900 font-black' : 'bg-slate-200 text-slate-700'}`}>
              {stats?.total_inquiries || inquiries.filter(i => i.assigned_agent_id === user?.id).length}
            </span>
          </button>

          <button
            onClick={() => setLeadScope('unassigned')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              leadScope === 'unassigned'
                ? 'bg-amber-600 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-amber-50 hover:text-amber-800 border border-slate-200'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            <span>Unassigned Pool</span>
            {stats?.unassigned_inquiries > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-rose-500 text-white font-black animate-pulse">
                {stats.unassigned_inquiries} new
              </span>
            )}
          </button>

          <button
            onClick={() => setLeadScope('all')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              leadScope === 'all'
                ? 'bg-slate-800 text-white shadow-sm'
                : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-slate-400" />
            <span>All Company Inquiries</span>
          </button>
        </div>

        {/* Quick Search Input */}
        <form onSubmit={handleSearchSubmit} className="relative min-w-[240px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search buyer, unit, phone..."
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
          />
        </form>
      </div>

      {/* Filter Tabs by Status */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-[10px] uppercase font-bold text-slate-400 mr-1 flex items-center gap-1">
          <Filter className="w-3 h-3" /> Stage:
        </span>
        {['ALL', 'NEW', 'CONTACTED', 'FOLLOW_UP', 'INTERESTED', 'NOT_INTERESTED', 'CLOSED'].map(st => (
          <button
            key={st}
            onClick={() => setStatusFilter(st)}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all whitespace-nowrap text-xs ${
              statusFilter === st
                ? 'bg-slate-900 text-white shadow-sm'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {st === 'ALL' ? 'All Stages' : st.replace('_', ' ')}
          </button>
        ))}
      </div>

      {/* Inquiries Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
        {loading ? (
          <div className="py-24 text-center space-y-3">
            <div className="w-8 h-8 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mx-auto"></div>
            <p className="text-xs text-slate-500 font-medium">Loading inquiries feed...</p>
          </div>
        ) : filteredInquiries.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Lead & Customer (Clickable)</th>
                  <th className="py-3 px-4">Property Snapshot (Click for specs)</th>
                  <th className="py-3 px-4">Locked Price</th>
                  <th className="py-3 px-4">Contact Buyer</th>
                  <th className="py-3 px-4">Assigned Agent</th>
                  <th className="py-3 px-4">Stage</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredInquiries.map(inq => {
                  const isAssignedToMe = inq.assigned_agent_id === user?.id;
                  const isUnassigned = !inq.assigned_agent_id;

                  return (
                    <tr key={inq.id} className="hover:bg-slate-50/90 transition-colors group">
                      
                      {/* Customer Column - Clickable for full info */}
                      <td className="py-3.5 px-4">
                        <button
                          onClick={() => openCustomerModal(inq)}
                          className="text-left group/cust hover:opacity-85 transition-opacity"
                          title="Click to view complete buyer dossier & message"
                        >
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className="text-[10px] font-bold text-slate-400">#{inq.id}</span>
                            <span className="font-bold text-slate-900 group-hover/cust:text-estate-gold flex items-center gap-1">
                              {inq.customer_name}
                              <Info className="w-3 h-3 text-slate-400 group-hover/cust:text-estate-gold" />
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 block">
                            {new Date(inq.created_at).toLocaleDateString()} at {new Date(inq.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </button>
                      </td>

                      {/* Property Snapshot Column - Clickable for details */}
                      <td className="py-3.5 px-4 max-w-xs">
                        <button
                          onClick={() => openPropertyModal(inq)}
                          className="text-left group/prop hover:opacity-85 transition-opacity block w-full"
                          title="Click to view property blueprint, photos & technical specs"
                        >
                          <div className="flex items-center gap-1 text-slate-900 font-semibold group-hover/prop:text-estate-gold truncate">
                            <Home className="w-3.5 h-3.5 text-estate-gold shrink-0" />
                            <span className="truncate">{inq.property_summary_snapshot}</span>
                          </div>
                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-400">
                            <span>Click for specs & photos</span>
                            {inq.notes_count > 0 && (
                              <span className="text-amber-700 font-bold bg-amber-50 px-1.5 py-0.2 rounded border border-amber-200">
                                {inq.notes_count} note{inq.notes_count > 1 ? 's' : ''}
                              </span>
                            )}
                          </div>
                        </button>
                      </td>

                      {/* Locked Price Column */}
                      <td className="py-3.5 px-4 font-bold text-estate-dark whitespace-nowrap">
                        <span>{formatPrice(inq.price_snapshot, inq.currency_snapshot)}</span>
                        <span className="block text-[9px] text-slate-400 font-normal">Price Locked</span>
                      </td>

                      {/* Contact Info */}
                      <td className="py-3.5 px-4 space-y-0.5 whitespace-nowrap">
                        <a 
                          href={`tel:${inq.customer_phone}`} 
                          className="flex items-center gap-1.5 text-slate-800 hover:text-estate-gold font-medium"
                          title="Call customer directly"
                        >
                          <Phone className="w-3 h-3 text-estate-gold" /> {inq.customer_phone}
                        </a>
                        <a 
                          href={`mailto:${inq.customer_email}`} 
                          className="flex items-center gap-1.5 text-slate-500 hover:underline text-[11px]"
                          title="Send email to customer"
                        >
                          <Mail className="w-3 h-3 text-slate-400" /> {inq.customer_email}
                        </a>
                      </td>

                      {/* Assigned Agent */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {isUnassigned ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <Sparkles className="w-2.5 h-2.5" /> Unassigned
                          </span>
                        ) : isAssignedToMe ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <User className="w-2.5 h-2.5" /> Assigned to You
                          </span>
                        ) : (
                          <span className="text-slate-600 font-medium text-[11px] block">
                            {inq.assigned_agent_name || 'Team Agent'}
                          </span>
                        )}
                      </td>

                      {/* Status Badge */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <InquiryStatusBadge status={inq.status} />
                      </td>

                      {/* Actions Column */}
                      <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                        
                        {/* Quick Info Button */}
                        <button
                          onClick={() => openPropertyModal(inq)}
                          className="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:border-slate-400 bg-white text-slate-700 font-semibold text-[11px] transition-all inline-flex items-center gap-1 shadow-xs"
                          title="View property and buyer details"
                        >
                          <Info className="w-3 h-3 text-slate-400" />
                          <span>Info</span>
                        </button>

                        {/* Claim Lead Button (if unassigned or not assigned to me) */}
                        {isUnassigned ? (
                          <button
                            onClick={() => handleClaimLead(inq.id)}
                            disabled={claimingId === inq.id}
                            className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[11px] transition-all inline-flex items-center gap-1 shadow-sm disabled:opacity-50"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>{claimingId === inq.id ? 'Claiming...' : 'Claim Lead'}</span>
                          </button>
                        ) : null}

                        {/* Update & Notes Button */}
                        <button
                          onClick={() => openActionModal(inq)}
                          className="px-3 py-1.5 rounded-lg bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-[11px] shadow-sm transition-all inline-flex items-center gap-1"
                        >
                          <MessageSquare className="w-3 h-3" />
                          <span>Update & Notes</span>
                        </button>

                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-24 text-center text-slate-400 space-y-3">
            <Briefcase className="w-12 h-12 text-slate-300 mx-auto" />
            <h4 className="text-base font-bold text-slate-700 font-serif-title">
              {leadScope === 'unassigned' 
                ? 'No Unassigned Leads Right Now' 
                : 'No Inquiries Found'}
            </h4>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              {leadScope === 'unassigned'
                ? 'All incoming customer inquiries have been successfully assigned to sales agents.'
                : 'There are no customer inquiries matching your selected stage or search criteria.'}
            </p>
            {leadScope === 'unassigned' && (
              <button
                onClick={() => setLeadScope('assigned')}
                className="mt-2 px-4 py-2 bg-estate-dark text-white rounded-xl text-xs font-bold"
              >
                Back to My Assigned Leads
              </button>
            )}
          </div>
        )}
      </div>

      {/* MODAL 1: Property Details & Blueprint Quick Preview Modal */}
      {propertyModalOpen && propertyPreviewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            
            {/* Modal Header */}
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Building2 className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Property Specification & Buyer Snapshot</h3>
                  <p className="text-xs text-slate-300">Lead #{propertyPreviewData.id} • {propertyPreviewData.customer_name}</p>
                </div>
              </div>
              <button 
                onClick={() => setPropertyModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-6 max-h-[80vh] overflow-y-auto text-xs">
              
              {/* Image & Key Info Banner */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                <div className="aspect-[16/10] rounded-xl overflow-hidden bg-slate-200 border border-slate-200 relative">
                  <img
                    src={propertyPreviewData.unit_primary_image || propertyPreviewData.property_primary_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'}
                    alt="Property Preview"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
                    }}
                  />
                  {propertyPreviewData.unit_number && (
                    <span className="absolute top-2 left-2 px-2.5 py-1 rounded-md text-[10px] font-black bg-estate-dark text-white">
                      Unit {propertyPreviewData.unit_number}
                    </span>
                  )}
                </div>

                <div className="space-y-3 flex flex-col justify-between">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-estate-gold block">
                      {propertyPreviewData.project_name ? `${propertyPreviewData.project_name} • ${propertyPreviewData.building_name}` : 'Private Property'}
                    </span>
                    <h4 className="text-base font-bold text-slate-900 font-serif-title mt-0.5">
                      {propertyPreviewData.property_summary_snapshot}
                    </h4>
                  </div>

                  <div className="space-y-1 bg-white p-3 rounded-xl border border-slate-200">
                    <span className="text-[10px] text-slate-400 uppercase font-bold block">Inquired Selling Price</span>
                    <span className="text-xl font-bold font-serif-title text-estate-dark block">
                      {formatPrice(propertyPreviewData.price_snapshot, propertyPreviewData.currency_snapshot)}
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold block">
                      ✓ Direct Developer Verified Price
                    </span>
                  </div>

                  {/* Public Link */}
                  {propertyPreviewData.unit_id ? (
                    <Link
                      to={`/units/${propertyPreviewData.unit_id}`}
                      target="_blank"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-sm"
                    >
                      <span>Open Full Public Unit Page</span>
                      <ExternalLink className="w-3.5 h-3.5 text-estate-gold" />
                    </Link>
                  ) : propertyPreviewData.private_property_id ? (
                    <Link
                      to={`/houses-villas/${propertyPreviewData.property_slug || propertyPreviewData.private_property_id}`}
                      target="_blank"
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-sm"
                    >
                      <span>Open Full Villa Listing</span>
                      <ExternalLink className="w-3.5 h-3.5 text-estate-gold" />
                    </Link>
                  ) : null}
                </div>
              </div>

              {/* Specs & Dimensions */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Bedrooms</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center justify-center gap-1 mt-1">
                    <Bed className="w-3.5 h-3.5 text-estate-gold" />
                    {propertyPreviewData.unit_bedrooms || '2'} Bed
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Bathrooms</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center justify-center gap-1 mt-1">
                    <Bath className="w-3.5 h-3.5 text-estate-gold" />
                    {propertyPreviewData.unit_bathrooms || '2'} Bath
                  </span>
                </div>
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-center">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Usable Area</span>
                  <span className="text-sm font-bold text-slate-900 flex items-center justify-center gap-1 mt-1">
                    <Maximize2 className="w-3.5 h-3.5 text-estate-gold" />
                    {propertyPreviewData.unit_area_sqm || '110'} m²
                  </span>
                </div>
              </div>

              {/* Customer Inquiry Message */}
              <div className="space-y-1.5 bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
                <span className="text-[10px] uppercase font-bold text-amber-900 flex items-center gap-1">
                  <MessageSquare className="w-3 h-3 text-amber-700" />
                  Buyer's Submitted Message:
                </span>
                <p className="text-slate-800 italic leading-relaxed text-xs">
                  "{propertyPreviewData.message}"
                </p>
                <div className="pt-2 flex items-center gap-4 text-[11px] text-amber-800 font-medium border-t border-amber-200/60 mt-2">
                  <span>Buyer: <strong>{propertyPreviewData.customer_name}</strong></span>
                  <span>Phone: <a href={`tel:${propertyPreviewData.customer_phone}`} className="underline font-bold">{propertyPreviewData.customer_phone}</a></span>
                </div>
              </div>

            </div>

            <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <span className="text-[11px] text-slate-400">
                Recorded into lead database on {new Date(propertyPreviewData.created_at).toLocaleString()}
              </span>
              <button
                onClick={() => setPropertyModalOpen(false)}
                className="px-4 py-2 bg-estate-dark text-white rounded-xl font-bold text-xs"
              >
                Close Preview
              </button>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: Customer Dossier Modal */}
      {customerModalOpen && customerPreviewData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <User className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Customer Dossier</h3>
                  <p className="text-xs text-slate-300">Lead #{customerPreviewData.id}</p>
                </div>
              </div>
              <button 
                onClick={() => setCustomerModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-5 text-xs">
              <div className="flex items-center gap-3.5 pb-4 border-b border-slate-100">
                <div className="w-12 h-12 rounded-2xl bg-estate-gold/20 text-estate-gold flex items-center justify-center font-bold text-lg">
                  {customerPreviewData.customer_name?.charAt(0) || 'C'}
                </div>
                <div>
                  <h4 className="text-base font-bold text-slate-900">{customerPreviewData.customer_name}</h4>
                  <span className="text-[11px] text-slate-400">Verified Platform Customer</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Phone className="w-3.5 h-3.5 text-estate-gold" /> Phone:
                  </span>
                  <a 
                    href={`tel:${customerPreviewData.customer_phone}`}
                    className="font-bold text-estate-dark hover:underline"
                  >
                    {customerPreviewData.customer_phone}
                  </a>
                </div>

                <div className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <span className="text-slate-500 font-medium flex items-center gap-1.5">
                    <Mail className="w-3.5 h-3.5 text-estate-gold" /> Email:
                  </span>
                  <a 
                    href={`mailto:${customerPreviewData.customer_email}`}
                    className="font-bold text-slate-800 hover:underline"
                  >
                    {customerPreviewData.customer_email}
                  </a>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 space-y-1">
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Inquired Property</span>
                  <span className="font-semibold text-slate-900 block">
                    {customerPreviewData.property_summary_snapshot}
                  </span>
                </div>

                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/80 space-y-1">
                  <span className="text-amber-900 text-[10px] uppercase font-bold block">Inquired Message</span>
                  <p className="text-slate-700 italic leading-relaxed">
                    "{customerPreviewData.message}"
                  </p>
                </div>
              </div>

              <div className="pt-2 flex items-center gap-2">
                <a
                  href={`tel:${customerPreviewData.customer_phone}`}
                  className="flex-1 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-center transition-all shadow-sm"
                >
                  Call Now
                </a>
                <a
                  href={`mailto:${customerPreviewData.customer_email}`}
                  className="flex-1 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-center transition-all shadow-sm"
                >
                  Send Email
                </a>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Update Status & Notes Modal */}
      {actionModalOpen && selectedInquiry && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-serif-title">Update Lead #{selectedInquiry.id}</h3>
                <p className="text-xs text-slate-300">{selectedInquiry.customer_name} • {selectedInquiry.property_summary_snapshot}</p>
              </div>
              <button onClick={() => setActionModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleUpdateInquiry} className="p-6 space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Inquiry Status / Sales Pipeline Stage
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                >
                  <option value="NEW">NEW - Uncontacted Lead</option>
                  <option value="CONTACTED">CONTACTED - Initial call or email sent</option>
                  <option value="FOLLOW_UP">FOLLOW UP - Price proposal / consultation scheduled</option>
                  <option value="INTERESTED">INTERESTED - Buyer interested, site visit requested</option>
                  <option value="NOT_INTERESTED">NOT INTERESTED - Buyer declined or budget mismatch</option>
                  <option value="CLOSED">CLOSED - Deal completed & contract signed</option>
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Add Follow-Up Note (Timestamped with your signature)
                </label>
                <textarea
                  rows={3}
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="e.g. Spoke with client regarding payment terms on Floor 8. Client requested contract draft by Thursday..."
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none resize-none"
                />
              </div>

              {/* Existing Notes Timeline */}
              {selectedInquiry.notes && selectedInquiry.notes.length > 0 && (
                <div className="space-y-2 pt-2 border-t border-slate-200">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider">
                    Previous Consultation History ({selectedInquiry.notes.length})
                  </label>
                  <div className="max-h-40 overflow-y-auto space-y-2 pr-1">
                    {selectedInquiry.notes.map(n => (
                      <div key={n.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                        <div className="flex items-center justify-between text-[10px] text-slate-400">
                          <span className="font-bold text-slate-700">{n.author_name}</span>
                          <span>{new Date(n.created_at).toLocaleString()}</span>
                        </div>
                        <p className="text-slate-700 text-xs leading-relaxed">{n.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setActionModalOpen(false)}
                  className="px-4 py-2 font-bold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updating}
                  className="px-5 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  {updating ? 'Saving...' : 'Save Update & Note'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default AgentDashboard;
