import React, { useState, useEffect } from 'react';
import { 
  Settings, DollarSign, Building2, Phone, Mail, 
  MapPin, Clock, CheckCircle2, AlertCircle, Sparkles 
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';

const AdminSettings = () => {
  const { settings: currentSettings, refreshSettings } = useCurrency();

  const [formData, setFormData] = useState({
    company_name: '',
    company_currency: 'ETB',
    currency_symbol: 'ETB',
    contact_phone: '',
    contact_email: '',
    company_address: '',
    working_hours: ''
  });
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (currentSettings) {
      setFormData({
        company_name: currentSettings.company_name || 'Apex Real Estate Developments',
        company_currency: currentSettings.company_currency || 'ETB',
        currency_symbol: currentSettings.currency_symbol || 'ETB',
        contact_phone: currentSettings.contact_phone || '+251 911 234 567',
        contact_email: currentSettings.contact_email || 'sales@apexrealestate.com',
        company_address: currentSettings.company_address || 'Bole Road, Mega Center 6th Floor, Addis Ababa, Ethiopia',
        working_hours: currentSettings.working_hours || 'Mon - Sat: 8:30 AM - 5:30 PM'
      });
    }
  }, [currentSettings]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSuccess(false);
    setError('');

    try {
      await apiClient.put('/settings', formData);
      await refreshSettings();
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to update system settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="border-b border-slate-200 pb-5">
        <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
          Super Admin Console
        </span>
        <h1 className="text-3xl font-bold font-serif-title text-slate-900">
          System Settings & Dynamic Currency Engine
        </h1>
        <p className="text-xs text-slate-500 mt-1">
          Configure the operating currency and corporate contact details distributed across the entire platform.
        </p>
      </div>

      {success && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2.5">
          <CheckCircle2 className="w-5 h-5 shrink-0 text-emerald-600" />
          <div>
            <span className="font-bold block">Settings saved and distributed successfully!</span>
            <span className="text-emerald-700">All pricing displays have updated to use the new company currency code.</span>
          </div>
        </div>
      )}

      {error && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-8">
        
        {/* Currency Section */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <DollarSign className="w-5 h-5 text-estate-gold" />
            <div>
              <h3 className="text-base font-bold font-serif-title text-slate-900">Currency Configuration</h3>
              <p className="text-xs text-slate-400">Controls the monetary symbol and ISO code across all property quotes</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Company Currency Code
              </label>
              <select
                value={formData.company_currency}
                onChange={(e) => {
                  const val = e.target.value;
                  const symbolMap = { ETB: 'ETB', USD: '$', EUR: '€', GBP: '£', AED: 'AED' };
                  setFormData({
                    ...formData,
                    company_currency: val,
                    currency_symbol: symbolMap[val] || val
                  });
                }}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-slate-50 font-bold text-sm text-slate-800 focus:ring-2 focus:ring-estate-gold focus:outline-none"
              >
                <option value="ETB">ETB — Ethiopian Birr</option>
                <option value="USD">USD — US Dollar ($)</option>
                <option value="EUR">EUR — Euro (€)</option>
                <option value="GBP">GBP — British Pound (£)</option>
                <option value="AED">AED — UAE Dirham</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Display Symbol / Prefix
              </label>
              <input
                type="text"
                value={formData.currency_symbol}
                onChange={(e) => setFormData({ ...formData, currency_symbol: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 font-bold text-sm text-slate-800 focus:ring-2 focus:ring-estate-gold focus:outline-none"
              />
            </div>
          </div>

          <p className="text-[11px] text-slate-400 bg-slate-50 p-3 rounded-xl border border-slate-100">
            ℹ️ Changing this updates the system globally. Real estate inventory prices, customer quotes, and inquiry price snapshots will format under this currency rule.
          </p>
        </div>

        {/* Corporate Profile Section */}
        <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200 shadow-sm space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center gap-2">
            <Building2 className="w-5 h-5 text-estate-gold" />
            <div>
              <h3 className="text-base font-bold font-serif-title text-slate-900">Corporate Details</h3>
              <p className="text-xs text-slate-400">Official business information rendered on public pages & invoices</p>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Registered Company Name
            </label>
            <input
              type="text"
              required
              value={formData.company_name}
              onChange={(e) => setFormData({ ...formData, company_name: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm font-semibold focus:ring-2 focus:ring-estate-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Sales Phone
              </label>
              <input
                type="text"
                required
                value={formData.contact_phone}
                onChange={(e) => setFormData({ ...formData, contact_phone: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-estate-gold focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
                Primary Contact Email
              </label>
              <input
                type="email"
                required
                value={formData.contact_email}
                onChange={(e) => setFormData({ ...formData, contact_email: e.target.value })}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-estate-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Headquarters Address
            </label>
            <input
              type="text"
              required
              value={formData.company_address}
              onChange={(e) => setFormData({ ...formData, company_address: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-estate-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1">
              Working Hours
            </label>
            <input
              type="text"
              required
              value={formData.working_hours}
              onChange={(e) => setFormData({ ...formData, working_hours: e.target.value })}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-300 text-sm focus:ring-2 focus:ring-estate-gold focus:outline-none"
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="submit"
            disabled={saving}
            className="px-8 py-3.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-sm shadow-md transition-all disabled:opacity-50"
          >
            {saving ? 'Saving Settings...' : 'Save System Settings'}
          </button>
        </div>

      </form>

    </div>
  );
};

export default AdminSettings;
