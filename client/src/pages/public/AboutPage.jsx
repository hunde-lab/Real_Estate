import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, ShieldCheck, Award, Users, CheckCircle2, MapPin } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

const AboutPage = () => {
  const { settings } = useCurrency();

  return (
    <div className="space-y-20 pb-20">
      
      {/* Hero */}
      <section className="bg-estate-dark text-white py-20 px-4 sm:px-8">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
            About Apex Real Estate
          </span>
          <h1 className="text-4xl sm:text-6xl font-bold font-serif-title">
            Redefining Urban Living in East Africa
          </h1>
          <p className="text-base text-slate-300 max-w-2xl mx-auto font-light leading-relaxed">
            Founded with a vision of architectural excellence and absolute transparency. We develop landmark residential towers and private villa estates built to endure generations.
          </p>
        </div>
      </section>

      {/* Pillars */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-estate-gold/10 text-estate-gold flex items-center justify-center">
              <ShieldCheck className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-serif-title text-slate-900">Guaranteed Title Deeds</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every apartment unit and private parcel comes with verified municipal title clearance, ensuring 100% legal security for homeowners and diaspora investors.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-estate-gold/10 text-estate-gold flex items-center justify-center">
              <Award className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-serif-title text-slate-900">Engineering Standards</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Constructed with high-strength C35/45 reinforced concrete, seismic design compliance, sound-insulating glazing, and independent backup generators.
            </p>
          </div>

          <div className="bg-white p-8 rounded-3xl border border-slate-200/80 shadow-sm space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-estate-gold/10 text-estate-gold flex items-center justify-center">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold font-serif-title text-slate-900">Dedicated Sales Advisory</h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our licensed sales consultants guide you through flexible milestone installments, construction site inspections, and customized finish selections.
            </p>
          </div>
        </div>
      </section>

      {/* Vision & Headquarters */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="bg-slate-50 rounded-3xl p-8 sm:p-14 border border-slate-200 grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
          <div className="space-y-4">
            <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
              Corporate Headquarters
            </span>
            <h2 className="text-3xl font-bold font-serif-title text-slate-900">
              Visit Our Sales Gallery
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              Our flagship presentation gallery is located at {settings.company_address || 'Bole Mega Center, 6th Floor, Addis Ababa'}. Meet with architects, explore physical scale models, and review material finish samples.
            </p>
            <div className="pt-2">
              <Link
                to="/contact"
                className="px-6 py-3 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-bold text-xs shadow-md transition-all inline-block"
              >
                Schedule Appointment
              </Link>
            </div>
          </div>

          <div className="relative aspect-[4/3] rounded-2xl overflow-hidden shadow-lg border border-slate-200">
            <img
              src="https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1000&q=80"
              alt="Apex Headquarters"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      </section>

    </div>
  );
};

export default AboutPage;
