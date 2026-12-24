import React, { useState, useEffect } from 'react';
import { FileText, Building2, Download, TrendingUp, Users, PieChart, Layers } from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';

const AdminReports = () => {
  const { formatPrice, currencyCode } = useCurrency();
  const [reports, setReports] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchReports = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get('/admin/reports');
        setReports(res.data);
      } catch (err) {
        console.error('Failed to load reports:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  const { projects = [], bedrooms = [], agents = [] } = reports || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-10">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
            Executive Analytics
          </span>
          <h1 className="text-3xl font-bold font-serif-title text-slate-900">
            Business & Inventory Reports
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Audited financial value breakdowns, sales agent performance, and inventory absorption metrics.
          </p>
        </div>

        <button
          onClick={() => window.print()}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-sm transition-all"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export / Print Report</span>
        </button>
      </div>

      {/* 1. Project Inventory Breakdown Table */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
        <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
          <Building2 className="w-5 h-5 text-estate-gold" />
          <div>
            <h2 className="text-lg font-bold font-serif-title text-slate-900">Project Portfolio & Valuation Report</h2>
            <p className="text-xs text-slate-400">Total units, availability status, and inventory asset valuation</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
              <tr>
                <th className="py-3 px-4">Development</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Blocks & Floors</th>
                <th className="py-3 px-4">Total Units</th>
                <th className="py-3 px-4 text-emerald-600">Available</th>
                <th className="py-3 px-4 text-amber-600">Reserved</th>
                <th className="py-3 px-4 text-rose-600">Sold</th>
                <th className="py-3 px-4 text-right">Total Valuation</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map(p => (
                <tr key={p.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4 font-bold text-slate-900 font-serif-title text-sm">
                    {p.project_name}
                  </td>
                  <td className="py-3.5 px-4 font-medium text-slate-600">
                    {p.project_status}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">
                    {p.building_count} Blocks • {p.floor_count} Levels
                  </td>
                  <td className="py-3.5 px-4 font-bold text-slate-900">
                    {p.unit_count}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-emerald-600">
                    {p.available_count}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-amber-600">
                    {p.reserved_count}
                  </td>
                  <td className="py-3.5 px-4 font-bold text-rose-600">
                    {p.sold_count}
                  </td>
                  <td className="py-3.5 px-4 text-right font-bold text-slate-900">
                    {formatPrice(p.total_value)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* 2. Bedroom Typology & Pricing Averages */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <PieChart className="w-5 h-5 text-estate-gold" />
            <div>
              <h3 className="text-base font-bold font-serif-title text-slate-900">Typology Distribution & Averages</h3>
              <p className="text-xs text-slate-400">Average price and square meter distribution</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {bedrooms.map(b => (
              <div key={b.bedrooms} className="py-3.5 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{b.bedrooms} Bedroom Units</h4>
                  <span className="text-[11px] text-slate-400">Average Area: {Math.round(b.average_area)} m²</span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-900 text-sm block">
                    {formatPrice(b.average_price)} avg
                  </span>
                  <span className="text-[11px] text-emerald-600 font-semibold">
                    {b.available_units} Available / {b.total_units} Total
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Sales Agent Conversion Rankings */}
        <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <Users className="w-5 h-5 text-estate-gold" />
            <div>
              <h3 className="text-base font-bold font-serif-title text-slate-900">Sales Agent Lead Conversion</h3>
              <p className="text-xs text-slate-400">Accountability and follow-up metrics</p>
            </div>
          </div>

          <div className="divide-y divide-slate-100">
            {agents.map(a => (
              <div key={a.id} className="py-3.5 flex items-center justify-between text-xs">
                <div>
                  <h4 className="font-bold text-slate-900 text-sm">{a.full_name}</h4>
                  <span className="text-[11px] text-slate-400">{a.email}</span>
                </div>
                <div className="text-right space-y-0.5">
                  <span className="font-bold text-estate-dark block">
                    {a.total_inquiries} Assigned Leads
                  </span>
                  <span className="text-[11px] text-emerald-600 font-bold">
                    {a.interested_inquiries || 0} Interested Deals
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

    </div>
  );
};

export default AdminReports;
