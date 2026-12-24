import React, { useState } from 'react';
import { Mail, Phone, MapPin, Clock, Send, CheckCircle2, MessageSquare } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

const ContactPage = () => {
  const { settings } = useCurrency();
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    interest: 'Apartment Projects',
    message: ''
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-12 space-y-12">
      
      {/* Header */}
      <div className="max-w-3xl space-y-3">
        <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
          Get in Touch
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold font-serif-title text-slate-900">
          Contact Our Sales Advisory Team
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Whether inquiring about off-plan apartments, customized payment structures, or private villa tours, our consultants are ready to assist.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        
        {/* Contact Info Card */}
        <div className="lg:col-span-5 bg-estate-dark text-white p-8 sm:p-10 rounded-3xl space-y-8 flex flex-col justify-between">
          <div className="space-y-6">
            <h3 className="text-2xl font-bold font-serif-title text-estate-gold">
              Sales & Corporate Office
            </h3>

            <div className="space-y-5 text-xs text-slate-300">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-estate-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Headquarters</strong>
                  <span>{settings.company_address || 'Bole Road, Mega Center 6th Floor, Addis Ababa, Ethiopia'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="w-5 h-5 text-estate-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Direct Sales Line</strong>
                  <span>{settings.contact_phone || '+251 911 234 567'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-estate-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Official Email</strong>
                  <span>{settings.contact_email || 'sales@apexrealestate.com'}</span>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-estate-gold shrink-0 mt-0.5" />
                <div>
                  <strong className="block text-white text-sm">Working Hours</strong>
                  <span>{settings.working_hours || 'Mon - Sat: 8:30 AM - 5:30 PM'}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-slate-800 text-xs text-slate-400">
            📍 Complimentary visitor parking available at Mega Center basement.
          </div>
        </div>

        {/* Contact Form */}
        <div className="lg:col-span-7 bg-white p-8 sm:p-10 rounded-3xl border border-slate-200 shadow-sm">
          {submitted ? (
            <div className="text-center py-12 space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="text-2xl font-bold font-serif-title text-slate-900">Message Received!</h3>
              <p className="text-sm text-slate-600 max-w-sm mx-auto">
                Thank you for contacting Apex. A sales consultant has been notified and will call you back within 2 business hours.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              <h3 className="text-xl font-bold font-serif-title text-slate-900 mb-2">Send an Official Inquiry</h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Your Full Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                    placeholder="e.g. Sara Mengistu"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                    placeholder="name@email.com"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                    placeholder="+251 9..."
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Interested Category</label>
                  <select
                    value={form.interest}
                    onChange={(e) => setForm({ ...form, interest: e.target.value })}
                    className="w-full px-3 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none"
                  >
                    <option value="Apartment Projects">Apartment Developments</option>
                    <option value="Luxury Villas">Luxury Villas & Estates</option>
                    <option value="Commercial Spaces">Commercial Investment</option>
                    <option value="Site Tour">Book Physical Site Tour</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Message</label>
                <textarea
                  rows={4}
                  required
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  placeholder="How can our sales advisors assist you?"
                  className="w-full p-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-estate-gold focus:outline-none resize-none"
                />
              </div>

              <button
                type="submit"
                className="inline-flex items-center gap-2 px-8 py-3.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-xs shadow-md transition-all"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Send Sales Inquiry</span>
              </button>
            </form>
          )}
        </div>

      </div>

    </div>
  );
};

export default ContactPage;
