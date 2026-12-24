import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  MapPin, Building, Home, CheckCircle2, ArrowLeft, 
  Sparkles, Layers, ShieldCheck, PhoneCall, Calendar,
  Info, X, ChevronRight, Zap, Car, Dumbbell, Waves,
  Lock, Compass, FileText, CreditCard, Banknote, HelpCircle
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import { ProjectStatusBadge } from '../../components/common/StatusBadge';
import BuildingExplorer from '../../components/explorer/BuildingExplorer';
import ContactAgentModal from '../../components/property/ContactAgentModal';

// Helper knowledge-base for rich amenity details
const getAmenityDetails = (name) => {
  const n = (name || '').toLowerCase();
  
  if (n.includes('generator') || n.includes('power')) {
    return {
      title: name,
      category: 'Power & Infrastructure',
      icon: Zap,
      badge: 'Continuous 24/7 Power',
      description: 'Heavy-duty automatic standby Perkins/Cummins diesel generator system providing 100% full electrical backup for all residential apartments, high-speed elevators, booster water pumps, and emergency lighting.',
      specs: [
        'Automatic Transfer Switch (ATS) engaging in under 8 seconds',
        '100% full apartment appliance and lighting load capacity',
        'Dual fuel reserve tanks ensuring 7+ days continuous run time',
        'Acoustic soundproof enclosure compliant with residential noise limits'
      ],
      access: 'Fully automated 24/7 continuous monitoring with certified electrical maintenance technicians on-site.'
    };
  }

  if (n.includes('parking') || n.includes('garage')) {
    return {
      title: name,
      category: 'Transit & Parking',
      icon: Car,
      badge: 'Dedicated Allocated Parking',
      description: 'Multi-level secure underground parking facility with automated RFID barrier entry, wide driving ramps, dedicated vehicle slots per apartment, and electric vehicle (EV) charging conduits.',
      specs: [
        'Dedicated numbered parking space deeded to each residence',
        '24/7 CCTV surveillance coverage across all basement levels',
        'Automated fire sprinkler and carbon monoxide exhaust ventilation',
        'Direct elevator connection from basement parking to residential lobbies'
      ],
      access: '24/7 RFID keycard access for residents and designated visitor parking bays.'
    };
  }

  if (n.includes('gym') || n.includes('fitness')) {
    return {
      title: name,
      category: 'Health & Wellness',
      icon: Dumbbell,
      badge: 'Resident Exclusive Access',
      description: 'State-of-the-art cardiovascular and strength training fitness center outfitted with commercial Technogym/LifeFitness equipment, free weights, yoga studio, and climate control.',
      specs: [
        'Cardio treadmills, elliptical trainers, and stationary spin bikes',
        'Multi-station cable weight towers and Olympic free weights',
        'Mirrored aerobic and stretching studio with shock-absorbing floor',
        'Modern male and female changing rooms with sauna and rain showers'
      ],
      access: 'Open daily from 5:30 AM to 10:30 PM exclusively for building residents and registered guests.'
    };
  }

  if (n.includes('pool') || n.includes('swim')) {
    return {
      title: name,
      category: 'Leisure & Recreation',
      icon: Waves,
      badge: 'Temperature Controlled',
      description: 'Heated outdoor/indoor swimming pool featuring dedicated lap lanes, children’s splash pool, sun loungers, poolside beverage counter, and certified lifeguard supervision.',
      specs: [
        'Advanced continuous ozone and sand filtration hygiene system',
        'Year-round automated water temperature regulation (28°C / 82°F)',
        'Anti-slip ceramic deck tile surrounding with ergonomic loungers',
        'Children’s shallow wading area with certified safety depth barriers'
      ],
      access: 'Open Tuesday through Sunday 6:00 AM – 9:00 PM with lifeguard on duty.'
    };
  }

  if (n.includes('security') || n.includes('cctv') || n.includes('guard')) {
    return {
      title: name,
      category: 'Security & Safety',
      icon: Lock,
      badge: '24/7 Perimeter Protection',
      description: 'Comprehensive multi-tier security umbrella featuring licensed security officers, high-definition IP surveillance cameras, biometric access controls, and electronic visitor logging.',
      specs: [
        'Full perimeter and corridor surveillance with 90-day secure recording',
        'Gated access control booth with license plate verification',
        'Intercom connectivity linking security desk directly to each residence',
        'Centralized emergency response protocol with fire & police linkages'
      ],
      access: '24/7 on-duty physical security personnel and electronic gate management.'
    };
  }

  if (n.includes('elevator') || n.includes('lift')) {
    return {
      title: name,
      category: 'Building Systems',
      icon: Building,
      badge: 'High-Speed Modern Lifts',
      description: 'Heavy-duty Otis/Schindler passenger and stretcher/service elevators engineered for rapid vertical transit with smart dispatching and automatic rescue landing during outages.',
      specs: [
        'Elevator travel speed of 2.0 m/s with regenerative energy drive',
        'Automatic Rescue Device (ARD) lands at closest floor during power transitions',
        'High-capacity stretcher/furniture freight lift for easy move-in',
        'Smart RFID access control allowing access only to authorized resident floors'
      ],
      access: 'Continuous 24/7 service with bi-monthly preventive manufacturer maintenance.'
    };
  }

  // Default fallback for any other amenity
  return {
    title: name,
    category: 'Premium Resident Amenity',
    icon: Sparkles,
    badge: 'Premium Feature',
    description: `High-quality ${name} designed and maintained to the highest architectural standards for the comfort, security, and prestige of all residents in this development.`,
    specs: [
      'Engineered with premium commercial-grade materials',
      'Regular routine maintenance by professional facility management team',
      'Complies with national building codes and European safety norms',
      'Exclusive to homeowners and authorized tenants'
    ],
    access: 'Available according to facility operational guidelines and resident community bylaws.'
  };
};

const ProjectDetailPage = () => {
  const { id } = useParams();
  const { formatPrice, settings } = useCurrency();

  const [project, setProject] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [contactModalOpen, setContactModalOpen] = useState(false);
  const [selectedTarget, setSelectedTarget] = useState(null);

  // Informative Modals State
  const [selectedAmenity, setSelectedAmenity] = useState(null);
  const [constructionModalOpen, setConstructionModalOpen] = useState(false);
  const [paymentPlanModalOpen, setPaymentPlanModalOpen] = useState(false);
  const [commuteModalOpen, setCommuteModalOpen] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      setLoading(true);
      try {
        const res = await apiClient.get(`/projects/${id}`);
        if (res.data) {
          setProject(res.data);
          if (res.data.buildings && res.data.buildings.length > 0) {
            setSelectedBuildingId(res.data.buildings[0].id);
          }
        }
      } catch (err) {
        console.error('Failed to load project details:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const handleContactClick = (unitOrProp) => {
    setSelectedTarget(unitOrProp);
    setContactModalOpen(true);
  };

  if (loading) {
    return (
      <div className="py-32 text-center">
        <div className="w-12 h-12 border-4 border-estate-gold border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-xs uppercase tracking-widest text-slate-500 font-bold">Loading Development...</p>
      </div>
    );
  }

  if (!project) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-20 text-center">
        <h2 className="text-2xl font-bold font-serif-title text-slate-800 mb-2">Project Not Found</h2>
        <p className="text-sm text-slate-500 mb-6">The requested development could not be found or is no longer listed.</p>
        <Link to="/projects" className="px-5 py-2.5 bg-estate-dark text-white rounded-xl text-sm font-semibold">
          Return to Projects
        </Link>
      </div>
    );
  }

  let amenitiesList = [];
  try {
    amenitiesList = typeof project.amenities === 'string' ? JSON.parse(project.amenities) : (project.amenities || []);
  } catch (e) {
    amenitiesList = project.amenities ? [project.amenities] : [];
  }

  const buildings = project.buildings || [];
  const selectedBuilding = buildings.find(b => b.id === selectedBuildingId) || buildings[0];

  return (
    <div className="space-y-14 pb-20">
      
      {/* 1. Hero Header Banner */}
      <div className="relative min-h-[50vh] flex items-end bg-estate-dark overflow-hidden px-4 sm:px-8 pb-12">
        <div className="absolute inset-0 z-0">
          <img
            src={project.main_image || 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=1600&q=80'}
            alt={project.name}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-estate-dark via-estate-dark/60 to-transparent"></div>
        </div>

        <div className="relative z-10 max-w-7xl mx-auto w-full space-y-4">
          <Link
            to="/projects"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300 hover:text-estate-gold transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back to All Developments
          </Link>

          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <div className="flex flex-wrap items-center gap-2">
                
                {/* Clickable Status Badge */}
                <button
                  onClick={() => setConstructionModalOpen(true)}
                  className="group inline-flex items-center gap-1 cursor-pointer transition-transform hover:scale-105"
                  title="Click for construction milestone progress & inspection standards"
                >
                  <ProjectStatusBadge status={project.status} />
                  <span className="text-[10px] text-slate-300 group-hover:text-white underline ml-1">
                    Progress Specs ↗
                  </span>
                </button>

                {/* Clickable Developer Pricing Tag */}
                <button
                  onClick={() => setPaymentPlanModalOpen(true)}
                  className="px-2.5 py-1 rounded-full bg-estate-gold/20 hover:bg-estate-gold/30 text-estate-gold text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-1"
                  title="Click to view installment schedule & mortgage financing"
                >
                  <CreditCard className="w-3 h-3" />
                  <span>Direct Developer Pricing</span>
                  <HelpCircle className="w-3 h-3 text-estate-gold/70" />
                </button>
              </div>

              <h1 className="text-3xl sm:text-5xl font-bold font-serif-title text-white">
                {project.name}
              </h1>
              
              <p className="flex items-center gap-2 text-sm text-slate-300">
                <MapPin className="w-4 h-4 text-estate-gold shrink-0" />
                <span>{project.location}</span>
              </p>
            </div>

            {/* Clickable Starting Price Card */}
            <div 
              onClick={() => setPaymentPlanModalOpen(true)}
              className="bg-white/10 hover:bg-white/15 backdrop-blur-md rounded-2xl p-5 border border-white/20 text-white min-w-[240px] cursor-pointer transition-all hover:scale-[1.02] group shadow-xl"
              title="Click to view payment schedule & financing calculator"
            >
              <div className="flex items-center justify-between">
                <span className="text-[11px] uppercase tracking-wider text-slate-300 block">Starting From</span>
                <span className="text-[10px] text-estate-gold group-hover:underline flex items-center gap-0.5">
                  Payment Plans <ChevronRight className="w-3 h-3" />
                </span>
              </div>
              <span className="text-2xl sm:text-3xl font-bold font-serif-title text-estate-gold block mb-2">
                {formatPrice(project.starting_price)}
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs border-t border-white/15 pt-2">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Buildings</span>
                  <span className="font-bold">{buildings.length} Blocks</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase">Available</span>
                  <span className="font-bold text-emerald-400">{project.available_units || 0} Units</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Overview & Clickable Amenities Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          
          {/* Description & Interactive Amenities */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h2 className="text-2xl font-bold font-serif-title text-slate-900 mb-3">About {project.name}</h2>
              <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {/* Clickable Amenities Checklist */}
            {amenitiesList.length > 0 && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-estate-gold" /> Modern Amenities & Infrastructure
                  </h3>
                  <span className="text-[11px] text-slate-400 font-medium">Click any amenity for technical specifications</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {amenitiesList.map((item, idx) => {
                    const info = getAmenityDetails(item);
                    const IconComp = info.icon || Sparkles;

                    return (
                      <button
                        key={idx}
                        onClick={() => setSelectedAmenity(info)}
                        className="group flex items-center justify-between text-xs text-slate-800 bg-white hover:bg-amber-50/50 p-3 rounded-2xl border border-slate-200 hover:border-estate-gold/60 shadow-xs transition-all text-left"
                        title="Click to view technical specs & capacity"
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          <div className="w-8 h-8 rounded-xl bg-slate-100 group-hover:bg-estate-gold/20 text-slate-700 group-hover:text-estate-gold flex items-center justify-center shrink-0 transition-colors">
                            <IconComp className="w-4 h-4" />
                          </div>
                          <div className="truncate">
                            <span className="font-bold text-slate-900 block truncate group-hover:text-estate-gold transition-colors">
                              {item}
                            </span>
                            <span className="text-[10px] text-slate-400 block">
                              {info.category}
                            </span>
                          </div>
                        </div>

                        <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 group-hover:bg-estate-dark group-hover:text-white text-slate-600 transition-colors shrink-0 ml-2">
                          Specs ↗
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Location & Nearby landmarks with Clickable Commute Guide */}
          <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 space-y-5 h-fit shadow-xs">
            <h3 className="text-base font-bold text-slate-900 font-serif-title flex items-center gap-2">
              <MapPin className="w-4 h-4 text-estate-gold" /> Location & Connectivity
            </h3>
            
            <p className="text-xs text-slate-600 leading-relaxed">
              <strong className="block text-slate-800 mb-1">Development Address:</strong>
              {project.location}
            </p>

            {project.nearby_locations && (
              <div className="border-t border-slate-200 pt-4">
                <span className="text-[11px] font-bold uppercase tracking-wider text-slate-500 block mb-2">Nearby Landmarks:</span>
                <p className="text-xs text-slate-700 leading-relaxed bg-white p-3 rounded-xl border border-slate-200">
                  {project.nearby_locations}
                </p>
              </div>
            )}

            <button
              onClick={() => setCommuteModalOpen(true)}
              className="w-full py-2.5 rounded-xl bg-estate-dark hover:bg-slate-800 text-white font-bold text-xs transition-all shadow-sm flex items-center justify-center gap-1.5"
            >
              <Compass className="w-3.5 h-3.5 text-estate-gold" />
              <span>Explore Commute & Neighborhood Guide</span>
            </button>

            <div className="border-t border-slate-200 pt-4 text-xs space-y-2">
              <div className="flex items-center justify-between text-slate-600">
                <span>Construction Status:</span>
                <button
                  onClick={() => setConstructionModalOpen(true)}
                  className="font-bold text-slate-900 underline hover:text-estate-gold"
                >
                  {project.status} ↗
                </button>
              </div>
              <div className="flex items-center justify-between text-slate-600">
                <span>Total Project Units:</span>
                <span className="font-semibold text-slate-900">{project.total_units || 0}</span>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 3. Building Selector Tabs & Interactive Elevation Explorer */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 space-y-8">
        <div className="border-b border-slate-200 pb-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block mb-1">
                Visual Building Navigation
              </span>
              <h2 className="text-2xl sm:text-3xl font-bold font-serif-title text-slate-900">
                Select a Building / Block to Explore
              </h2>
            </div>

            {/* Building Switcher Pills */}
            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {buildings.map(b => (
                <button
                  key={b.id}
                  onClick={() => setSelectedBuildingId(b.id)}
                  className={`px-5 py-2.5 rounded-xl font-bold text-xs flex items-center gap-2 transition-all whitespace-nowrap ${
                    selectedBuildingId === b.id
                      ? 'bg-estate-dark text-white shadow-md'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                  }`}
                >
                  <Building className="w-3.5 h-3.5 text-estate-gold" />
                  <span>{b.name}</span>
                  <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px]">
                    {b.total_floors} Floors
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Interactive Building Explorer for the Active Building */}
        {selectedBuildingId && (
          <BuildingExplorer
            buildingId={selectedBuildingId}
            onContactClick={handleContactClick}
          />
        )}
      </section>

      {/* MODAL 1: Amenity Specification Modal */}
      {selectedAmenity && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-xl bg-estate-gold/20 text-estate-gold">
                  {React.createElement(selectedAmenity.icon || Sparkles, { className: 'w-5 h-5' })}
                </div>
                <div>
                  <h3 className="text-base font-bold font-serif-title">{selectedAmenity.title}</h3>
                  <p className="text-xs text-slate-300">{selectedAmenity.category} • {project.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedAmenity(null)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[11px]">
                  {selectedAmenity.badge}
                </span>
                <span className="text-slate-400 font-medium">Standard Developer Specification</span>
              </div>

              <p className="text-slate-700 leading-relaxed text-xs">
                {selectedAmenity.description}
              </p>

              <div className="space-y-2 bg-slate-50 p-4 rounded-2xl border border-slate-100">
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Engineering & System Details:</span>
                <ul className="space-y-1.5">
                  {selectedAmenity.specs.map((spec, i) => (
                    <li key={i} className="flex items-start gap-2 text-slate-700">
                      <CheckCircle2 className="w-3.5 h-3.5 text-estate-gold shrink-0 mt-0.5" />
                      <span>{spec}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/70 text-slate-800">
                <strong className="block text-amber-900 mb-0.5">Access & Operations:</strong>
                <span>{selectedAmenity.access}</span>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setSelectedAmenity(null)}
                  className="px-5 py-2.5 bg-estate-dark hover:bg-slate-800 text-white rounded-xl font-bold text-xs shadow-sm"
                >
                  Close Specification
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: Construction Timeline & Standards Modal */}
      {constructionModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Layers className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Construction Timeline & Standards</h3>
                  <p className="text-xs text-slate-300">{project.name} • Status: {project.status}</p>
                </div>
              </div>
              <button 
                onClick={() => setConstructionModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 text-blue-950 space-y-1">
                <span className="font-bold text-sm block">Current Phase: {project.status.replace('_', ' ')}</span>
                <p className="text-xs text-blue-900 leading-relaxed">
                  Every structural phase undergoes certified third-party structural engineering audits and municipal quality inspections prior to concrete pours.
                </p>
              </div>

              <div className="space-y-3">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-estate-gold text-white flex items-center justify-center font-bold shrink-0 text-xs">1</div>
                  <div>
                    <strong className="block text-slate-900">Seismic Reinforced Foundation</strong>
                    <span className="text-slate-600">Engineered with high-tensile Grade 60 steel rebar and waterproof membrane tanking.</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-estate-gold text-white flex items-center justify-center font-bold shrink-0 text-xs">2</div>
                  <div>
                    <strong className="block text-slate-900">Soundproof & Thermal Insulation</strong>
                    <span className="text-slate-600">Double-glazed European aluminum windows and acoustic party-wall construction.</span>
                  </div>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-estate-gold text-white flex items-center justify-center font-bold shrink-0 text-xs">3</div>
                  <div>
                    <strong className="block text-slate-900">Comprehensive Pre-Handover Snagging</strong>
                    <span className="text-slate-600">14-day client walkthrough period prior to final key exchange and warranty activation.</span>
                  </div>
                </div>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setConstructionModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark hover:bg-slate-800 text-white rounded-xl font-bold text-xs"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Developer Payment Plan & Financing Calculator Modal */}
      {paymentPlanModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-xl bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Banknote className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Developer Payment Plan & Financing</h3>
                  <p className="text-xs text-slate-300">Milestone installment schedule for {project.name}</p>
                </div>
              </div>
              <button 
                onClick={() => setPaymentPlanModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="p-4 bg-slate-900 text-white rounded-2xl flex items-center justify-between">
                <div>
                  <span className="text-[10px] uppercase font-bold text-slate-400 block">Starting Development Price</span>
                  <span className="text-2xl font-bold font-serif-title text-estate-gold">
                    {formatPrice(project.starting_price)}
                  </span>
                </div>
                <span className="text-right text-[11px] text-emerald-400 font-semibold block">
                  ✓ 0% Broker Commission
                </span>
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 block">
                  Standard 5-Tier Milestone Installment Schedule:
                </span>
                
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-2xl overflow-hidden">
                  <div className="p-3 bg-white flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">1. Reservation & Contract Signing</strong>
                      <span className="text-slate-500 text-[11px]">Locks apartment unit & unit-specific price</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">15%</span>
                  </div>

                  <div className="p-3 bg-slate-50 flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">2. Substructure & Foundation Completion</strong>
                      <span className="text-slate-500 text-[11px]">Certified basement slab engineering audit</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">20%</span>
                  </div>

                  <div className="p-3 bg-white flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">3. Structural Frame Top-Out</strong>
                      <span className="text-slate-500 text-[11px]">Complete concrete superstructure and roof slab</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">25%</span>
                  </div>

                  <div className="p-3 bg-slate-50 flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">4. Internal Finishing & MEP Installations</strong>
                      <span className="text-slate-500 text-[11px]">Flooring, cabinetry, sanitary and electrical fixtures</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">20%</span>
                  </div>

                  <div className="p-3 bg-white flex items-center justify-between">
                    <div>
                      <strong className="block text-slate-800">5. Handover & Title Deed Transfer</strong>
                      <span className="text-slate-500 text-[11px]">Keys handed over, individual title deed issued</span>
                    </div>
                    <span className="font-bold text-estate-dark text-sm">20%</span>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/70 text-slate-800 space-y-1">
                <strong className="block text-amber-900 text-xs">Mortgage & Diaspora Financing Options:</strong>
                <p className="text-[11px] leading-relaxed text-slate-700">
                  Partner bank mortgage arrangements available with flexible multi-year repayment periods. Foreign currency incentives apply for diaspora buyers paying via direct SWIFT transfer.
                </p>
              </div>

              <div className="pt-2 text-right">
                <button
                  onClick={() => setPaymentPlanModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark hover:bg-slate-800 text-white rounded-xl font-bold text-xs"
                >
                  Close Financing Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: Commute & Neighborhood Guide Modal */}
      {commuteModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Compass className="w-5 h-5 text-estate-gold" />
                <div>
                  <h3 className="text-base font-bold font-serif-title">Neighborhood & Transit Guide</h3>
                  <p className="text-xs text-slate-300">{project.name} • {project.location}</p>
                </div>
              </div>
              <button 
                onClick={() => setCommuteModalOpen(false)} 
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4 text-xs">
              <div className="space-y-2.5">
                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-estate-gold" />
                    <div>
                      <strong className="block text-slate-900">Bole International Airport</strong>
                      <span className="text-slate-500 text-[11px]">Direct express arterial highway route</span>
                    </div>
                  </div>
                  <span className="font-bold text-estate-dark">8 - 12 mins</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Building className="w-4 h-4 text-estate-gold" />
                    <div>
                      <strong className="block text-slate-900">International Schools & Academies</strong>
                      <span className="text-slate-500 text-[11px]">Top accredited bilingual institutions</span>
                    </div>
                  </div>
                  <span className="font-bold text-estate-dark">5 - 10 mins</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Home className="w-4 h-4 text-estate-gold" />
                    <div>
                      <strong className="block text-slate-900">Shopping Malls & Supermarkets</strong>
                      <span className="text-slate-500 text-[11px]">Dining, luxury boutiques, cinema & banks</span>
                    </div>
                  </div>
                  <span className="font-bold text-estate-dark">4 - 6 mins</span>
                </div>

                <div className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-estate-gold" />
                    <div>
                      <strong className="block text-slate-900">Hospitals & Specialty Clinics</strong>
                      <span className="text-slate-500 text-[11px]">24/7 trauma centers & private health networks</span>
                    </div>
                  </div>
                  <span className="font-bold text-estate-dark">7 mins</span>
                </div>
              </div>

              {project.nearby_locations && (
                <div className="p-3 bg-amber-50 rounded-xl border border-amber-200/70 text-slate-800">
                  <strong className="block text-amber-900 mb-1">Local Landmarks:</strong>
                  <span className="text-slate-700 leading-relaxed">{project.nearby_locations}</span>
                </div>
              )}

              <div className="pt-2 text-right">
                <button
                  onClick={() => setCommuteModalOpen(false)}
                  className="px-5 py-2.5 bg-estate-dark hover:bg-slate-800 text-white rounded-xl font-bold text-xs"
                >
                  Close Guide
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Contact Agent Modal */}
      <ContactAgentModal
        isOpen={contactModalOpen}
        onClose={() => setContactModalOpen(false)}
        target={selectedTarget}
      />

    </div>
  );
};

export default ProjectDetailPage;
