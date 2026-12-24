import React, { useState, useEffect } from 'react';
import { X, Send, Phone, Mail, User, CheckCircle2, AlertCircle, Building2 } from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useAuth } from '../../context/AuthContext';
import { useCurrency } from '../../context/CurrencyContext';

const ContactAgentModal = ({ isOpen, onClose, target }) => {
  const { user, isAuthenticated } = useAuth();
  const { formatPrice } = useCurrency();

  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    message: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        customerName: user.full_name || '',
        customerEmail: user.email || '',
        customerPhone: user.phone || ''
      }));
    }
  }, [user]);

  useEffect(() => {
    if (target) {
      const isUnit = !!target.unit_number;
      const title = isUnit 
        ? `Unit ${target.unit_number} (${target.bedrooms} Bedroom)` 
        : target.title;
      setFormData(prev => ({
        ...prev,
        message: `Hello, I am interested in ${title}. Please provide more information regarding payment options, construction progress, and site inspection.`
      }));
      setSuccess(false);
      setError('');
    }
  }, [target]);

  if (!isOpen || !target) return null;

  const isUnit = !!target.unit_number;
  const propertyTitle = isUnit 
    ? `${target.project_name || 'Project'} - ${target.building_name || 'Block'} - Unit ${target.unit_number}` 
    : target.title;
  const propertyPrice = target.price;
  const propertyCurrency = target.currency;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError('Please log in or create an account to submit an inquiry');
      return;
    }

    setSubmitting(true);
    setError('');

    try {
      const payload = {
        unitId: isUnit ? target.id : null,
        privatePropertyId: !isUnit ? target.id : null,
        customerName: formData.customerName,
        customerEmail: formData.customerEmail,
        customerPhone: formData.customerPhone,
        message: formData.message
      };

      await apiClient.post('/inquiries', payload);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to submit inquiry. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-100 overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-1.5 bg-estate-gold/20 rounded-lg text-estate-gold">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white font-serif-title">Inquire with Sales Agent</h3>
              <p className="text-xs text-slate-300">Direct consultation & verified property pricing</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Property Snapshot Banner */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-100 flex items-center justify-between text-xs">
          <div>
            <span className="text-slate-400 uppercase font-bold text-[10px] block">Selected Property</span>
            <span className="font-semibold text-slate-800 truncate block max-w-xs">{propertyTitle}</span>
          </div>
          <div className="text-right">
            <span className="text-slate-400 uppercase font-bold text-[10px] block">Listed Price</span>
            <span className="font-bold text-estate-dark text-sm">{formatPrice(propertyPrice, propertyCurrency)}</span>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          {success ? (
            <div className="text-center py-8 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-bold text-slate-900 font-serif-title">Inquiry Submitted Successfully!</h4>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Thank you for your interest. A dedicated sales agent has been notified and will reach out to you shortly via phone and email.
              </p>
              <div className="pt-4">
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 rounded-xl bg-estate-dark text-white font-medium text-sm hover:bg-slate-800 transition-all shadow"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    required
                    value={formData.customerName}
                    onChange={(e) => setFormData({ ...formData, customerName: e.target.value })}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                    placeholder="e.g. Dawit Kebede"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="email"
                      required
                      value={formData.customerEmail}
                      onChange={(e) => setFormData({ ...formData, customerEmail: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                      placeholder="you@domain.com"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="tel"
                      required
                      value={formData.customerPhone}
                      onChange={(e) => setFormData({ ...formData, customerPhone: e.target.value })}
                      className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                      placeholder="+251 9..."
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Inquiry Message</label>
                <textarea
                  rows={3}
                  required
                  value={formData.message}
                  onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none resize-none"
                />
              </div>

              <p className="text-[11px] text-slate-400">
                🔒 Your inquiry will record a verified price snapshot at the moment of submission to protect your negotiation quote.
              </p>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-semibold text-xs shadow-md transition-all disabled:opacity-50"
                >
                  <Send className="w-3.5 h-3.5" />
                  {submitting ? 'Sending Inquiry...' : 'Submit Inquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default ContactAgentModal;
