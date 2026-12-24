import React from 'react';
import { Link } from 'react-router-dom';
import { Building2, Mail, Phone, MapPin, ShieldCheck, Clock, Award } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';

const Footer = () => {
  const { settings } = useCurrency();

  return (
    <footer className="bg-estate-dark text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand & Vision */}
          <div className="lg:col-span-2 space-y-4">
            <Link to="/" className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 flex items-center justify-center text-white">
                <Building2 className="w-5 h-5 text-estate-gold" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white font-serif-title">
                APEX <span className="text-estate-gold text-sm tracking-widest font-sans font-semibold">DEVELOPMENTS</span>
              </span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              Ethiopia's premier luxury residential developer. We craft modern high-rise apartments, architectural villas, and sustainable urban communities with transparent unit pricing and verified engineering standards.
            </p>
            <div className="flex items-center gap-4 text-xs text-estate-gold pt-2">
              <span className="flex items-center gap-1.5"><ShieldCheck className="w-4 h-4" /> 100% Verified Title Deeds</span>
              <span className="flex items-center gap-1.5"><Award className="w-4 h-4" /> ISO Quality Standards</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-bold text-white mb-4">Properties</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/projects" className="hover:text-estate-gold transition-colors">Residential Projects</Link>
              </li>
              <li>
                <Link to="/projects/bole-residence" className="hover:text-estate-gold transition-colors">Bole Residence</Link>
              </li>
              <li>
                <Link to="/projects/cmc-heights" className="hover:text-estate-gold transition-colors">CMC Heights</Link>
              </li>
              <li>
                <Link to="/houses-villas" className="hover:text-estate-gold transition-colors">Luxury Villas & Houses</Link>
              </li>
              <li>
                <Link to="/projects" className="hover:text-estate-gold transition-colors">Interactive Elevation View</Link>
              </li>
            </ul>
          </div>

          {/* Corporate Links */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-bold text-white mb-4">Company</h4>
            <ul className="space-y-2.5 text-sm text-slate-400">
              <li>
                <Link to="/about" className="hover:text-estate-gold transition-colors">About Apex</Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-estate-gold transition-colors">Contact Sales</Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-estate-gold transition-colors">Customer Portal</Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-estate-gold transition-colors">Create Account</Link>
              </li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h4 className="text-xs uppercase tracking-widest font-bold text-white mb-4">Headquarters</h4>
            <div className="space-y-3 text-sm text-slate-400">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-estate-gold shrink-0 mt-0.5" />
                <span>{settings.company_address || 'Bole Road, Mega Center 6th Floor, Addis Ababa, Ethiopia'}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-estate-gold shrink-0" />
                <span>{settings.contact_phone || '+251 911 234 567'}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-estate-gold shrink-0" />
                <span>{settings.contact_email || 'sales@apexrealestate.com'}</span>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-estate-gold shrink-0" />
                <span>{settings.working_hours || 'Mon - Sat: 8:30 AM - 5:30 PM'}</span>
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Copyright */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© {new Date().getFullYear()} {settings.company_name || 'Apex Real Estate Developments'}. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
            <span>Security Architecture</span>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
