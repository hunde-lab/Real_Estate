import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Building, Home, ArrowRight, Layers } from 'lucide-react';
import { useCurrency } from '../../context/CurrencyContext';
import { ProjectStatusBadge } from '../common/StatusBadge';

const ProjectCard = ({ project }) => {
  const { formatPrice } = useCurrency();

  const mainImage = project.main_image || '/images/projects/bole-residence-main.jpg';

  return (
    <div className="group bg-white rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-estate-gold/40 transition-all duration-300 flex flex-col">
      {/* Card Header & Media */}
      <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
        <img
          src={mainImage}
          alt={project.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            e.target.src = 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>

        {/* Top Badges */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <ProjectStatusBadge status={project.status} className="shadow-sm" />
        </div>

        {/* Starting Price Overlay */}
        <div className="absolute bottom-3 left-3 text-white">
          <span className="text-[11px] uppercase tracking-wider text-slate-300 font-medium block">Starting From</span>
          <span className="text-xl font-bold font-serif-title text-white drop-shadow">
            {formatPrice(project.starting_price)}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="p-6 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 mb-2">
            <MapPin className="w-3.5 h-3.5 text-estate-gold" />
            <span className="truncate">{project.location}</span>
          </div>

          <h3 className="text-xl font-bold text-slate-900 group-hover:text-estate-gold transition-colors font-serif-title mb-2">
            {project.name}
          </h3>

          <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed mb-4">
            {project.description || 'Premium residential development featuring modern finishes and lifestyle amenities.'}
          </p>
        </div>

        {/* Inventory Summary Metrics */}
        <div className="pt-4 border-t border-slate-100">
          <div className="grid grid-cols-3 gap-2 py-2 mb-4 bg-slate-50 rounded-xl px-3 text-center">
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Blocks</span>
              <span className="text-sm font-bold text-slate-800 flex items-center justify-center gap-1">
                <Building className="w-3.5 h-3.5 text-estate-gold" />
                {project.total_buildings || project.building_count || 1}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Units</span>
              <span className="text-sm font-bold text-slate-800 flex items-center justify-center gap-1">
                <Home className="w-3.5 h-3.5 text-slate-400" />
                {project.total_units || 0}
              </span>
            </div>
            <div>
              <span className="text-[10px] uppercase font-bold text-slate-400 block">Available</span>
              <span className="text-sm font-bold text-emerald-600">
                {project.available_units || 0}
              </span>
            </div>
          </div>

          <Link
            to={`/projects/${project.slug || project.id}`}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-medium text-sm transition-all group-hover:bg-estate-gold group-hover:text-estate-dark"
          >
            <span>Explore Development</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ProjectCard;
