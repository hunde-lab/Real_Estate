import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Building2, Users, DollarSign, Briefcase, Activity, 
  Settings, FileText, CheckCircle2, Shield, ArrowUpRight, TrendingUp, Layers 
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import { InquiryStatusBadge } from '../../components/common/StatusBadge';

const AdminDashboard = () => {
  const { formatPrice, currencyCode } = useCurrency();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/admin/dashboard');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to load admin stats:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { units, counts, users, inquiries, projects, recentLogs, recentInquiries } = stats || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-10">
      
      {/* Top Banner & Quick Management Links */}
      <div className="bg-gradient-to-r from-estate-dark via-slate-900 to-slate-800 text-white rounded-3xl p-8 sm:p-10 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-estate-gold/20 text-estate-gold text-xs font-bold uppercase tracking-wider">
            <Shield className="w-3.5 h-3.5" /> Super Administrator Portal
          </div>
          <h1 className="text-3xl font-bold font-serif-title">Executive Operations Dashboard</h1>
          <p className="text-xs text-slate-300 max-w-xl">
            Real-time portfolio analytics, sales funnel conversions, staff accountability, and dynamic currency configuration.
          </p>
        </div>

        {/* Quick Nav Buttons */}
        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            to="/admin/users"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all flex items-center gap-1.5"
          >
            <Users className="w-3.5 h-3.5 text-estate-gold" />
            <span>Staff & Users</span>
          </Link>
          <Link
            to="/admin/settings"
            className="px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs border border-white/20 transition-all flex items-center gap-1.5"
          >
            <Settings className="w-3.5 h-3.5 text-estate-gold" />
            <span>Currency & Settings</span>
          </Link>
          <Link
            to="/admin/reports"
            className="px-4 py-2 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-xs shadow-md transition-all flex items-center gap-1.5"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Business Reports</span>
          </Link>
        </div>
      </div>

      {/* Financial & Inventory KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Total Inventory Value */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Portfolio Value</span>
            <DollarSign className="w-5 h-5 text-estate-gold" />
          </div>
          <span className="text-2xl font-bold font-serif-title text-slate-900 block">
            {formatPrice(units?.total_inventory_value)}
          </span>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
            <span>Sold: {formatPrice(units?.sold_value)}</span>
          </div>
        </div>

        {/* Total Units & Breakdown */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Apartment Units</span>
            <Building2 className="w-5 h-5 text-estate-gold" />
          </div>
          <span className="text-2xl font-bold font-serif-title text-slate-900 block">
            {units?.total_units || 0} Units
          </span>
          <div className="flex items-center gap-3 text-xs pt-2 border-t border-slate-100">
            <span className="text-emerald-600 font-bold">{units?.available_units || 0} Avail</span>
            <span className="text-amber-600 font-bold">{units?.reserved_units || 0} Res</span>
            <span className="text-rose-600 font-bold">{units?.sold_units || 0} Sold</span>
          </div>
        </div>

        {/* Customer Inquiries & Leads */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Inquiries</span>
            <Briefcase className="w-5 h-5 text-estate-gold" />
          </div>
          <span className="text-2xl font-bold font-serif-title text-slate-900 block">
            {inquiries?.total_inquiries || 0} Leads
          </span>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
            <span className="text-blue-600 font-bold">{inquiries?.new_inquiries || 0} New</span>
            <span className="text-emerald-600 font-bold">{inquiries?.interested_inquiries || 0} Interested</span>
          </div>
        </div>

        {/* User Accounts Overview */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-slate-400">
            <span className="text-[11px] font-bold uppercase tracking-wider">Registered Accounts</span>
            <Users className="w-5 h-5 text-estate-gold" />
          </div>
          <span className="text-2xl font-bold font-serif-title text-slate-900 block">
            {users?.total_users || 0} Users
          </span>
          <div className="flex items-center justify-between text-xs pt-2 border-t border-slate-100 text-slate-500">
            <span>{users?.total_customers || 0} Customers</span>
            <span className="font-bold text-estate-dark">{users?.total_agents || 0} Agents</span>
          </div>
        </div>

      </div>

      {/* Projects Inventory Table & Recent Leads */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Project Breakdown on Left */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold font-serif-title text-slate-900">Project Inventory Breakdown</h3>
              <p className="text-xs text-slate-500">Total vs Available apartments per development</p>
            </div>
            <Link to="/manager/dashboard" className="text-xs font-bold text-estate-gold hover:underline">
              Manage Inventory →
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {projects && projects.map(proj => (
              <div key={proj.id} className="py-3.5 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm font-serif-title">{proj.name}</h4>
                  <span className="text-[11px] text-slate-400">{proj.status}</span>
                </div>

                <div className="flex items-center gap-6 text-right">
                  <div>
                    <span className="text-[10px] uppercase font-bold text-slate-400 block">Total Units</span>
                    <span className="font-bold text-slate-800">{proj.total_units}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-emerald-600 block">Available</span>
                    <span className="font-bold text-emerald-600">{proj.available_units}</span>
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold text-rose-600 block">Sold</span>
                    <span className="font-bold text-rose-600">{proj.sold_units}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Inquiries on Right */}
        <div className="lg:col-span-5 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="text-lg font-bold font-serif-title text-slate-900">Recent Customer Inquiries</h3>
              <p className="text-xs text-slate-500">Incoming inquiries awaiting follow-up</p>
            </div>
          </div>

          <div className="space-y-3">
            {recentInquiries && recentInquiries.map(inq => (
              <div key={inq.id} className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-900">{inq.customer_name}</span>
                  <InquiryStatusBadge status={inq.status} />
                </div>
                <p className="text-slate-600 text-[11px] truncate">{inq.property_summary_snapshot}</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-1 border-t border-slate-200/60">
                  <span>Price: {formatPrice(inq.price_snapshot, inq.currency_snapshot)}</span>
                  <span>Agent: {inq.assigned_agent_name || 'Unassigned'}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* System Activity Logs Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-lg font-bold font-serif-title text-slate-900">Security & Operational Audit Trail</h3>
            <p className="text-xs text-slate-500">Logged actions by administrators, property managers, and sales agents</p>
          </div>
          <div className="flex items-center gap-1.5 text-xs text-estate-gold font-bold">
            <Activity className="w-4 h-4" /> Real-time System Audit
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-2.5 px-3">Timestamp</th>
                <th className="py-2.5 px-3">Actor</th>
                <th className="py-2.5 px-3">Action</th>
                <th className="py-2.5 px-3">Entity Type</th>
                <th className="py-2.5 px-3">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {recentLogs && recentLogs.map(log => (
                <tr key={log.id} className="hover:bg-slate-50/80">
                  <td className="py-2.5 px-3 text-slate-400 font-mono text-[11px]">
                    {new Date(log.created_at).toLocaleString()}
                  </td>
                  <td className="py-2.5 px-3 font-semibold text-slate-900">
                    {log.user_name}
                  </td>
                  <td className="py-2.5 px-3">
                    <span className="font-mono text-[11px] font-bold text-estate-dark bg-slate-100 px-2 py-0.5 rounded">
                      {log.action}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-slate-600 font-medium">
                    {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                  </td>
                  <td className="py-2.5 px-3 text-slate-500 font-mono text-[11px] max-w-xs truncate">
                    {log.details || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default AdminDashboard;
