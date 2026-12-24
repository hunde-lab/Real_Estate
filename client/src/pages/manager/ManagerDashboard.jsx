import React, { useState, useEffect } from 'react';
import { 
  Building2, Layers, Home, Plus, Edit2, Check, X, 
  Search, Filter, DollarSign, AlertCircle, Sparkles 
} from 'lucide-react';
import apiClient from '../../services/apiClient';
import { useCurrency } from '../../context/CurrencyContext';
import { UnitStatusBadge } from '../../components/common/StatusBadge';

const ManagerDashboard = () => {
  const { formatPrice, currencyCode } = useCurrency();
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [buildings, setBuildings] = useState([]);
  const [selectedBuildingId, setSelectedBuildingId] = useState(null);
  const [units, setUnits] = useState([]);
  const [loading, setLoading] = useState(true);

  // Unit Price & Status Quick Edit State
  const [editingUnitId, setEditingUnitId] = useState(null);
  const [editPrice, setEditPrice] = useState('');
  const [editStatus, setEditStatus] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  // New Unit Modal State
  const [modalOpen, setModalOpen] = useState(false);
  const [floors, setFloors] = useState([]);
  const [newUnit, setNewUnit] = useState({
    floor_id: '',
    unit_number: '',
    bedrooms: 2,
    bathrooms: 2,
    area_sqm: 100,
    price: 6000000,
    status: 'AVAILABLE',
    description: ''
  });
  const [creating, setCreating] = useState(false);

  // 1. Fetch Projects on Mount
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const res = await apiClient.get('/projects');
        setProjects(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedProjectId(res.data[0].id);
        }
      } catch (err) {
        console.error('Failed to load projects:', err);
      }
    };

    fetchProjects();
  }, []);

  // 2. Fetch Buildings when Project changes
  useEffect(() => {
    if (!selectedProjectId) return;
    const fetchBuildings = async () => {
      try {
        const res = await apiClient.get(`/projects/${selectedProjectId}/buildings`);
        setBuildings(res.data || []);
        if (res.data && res.data.length > 0) {
          setSelectedBuildingId(res.data[0].id);
        } else {
          setSelectedBuildingId(null);
          setUnits([]);
        }
      } catch (err) {
        console.error('Failed to load buildings:', err);
      }
    };

    fetchBuildings();
  }, [selectedProjectId]);

  // 3. Fetch Units & Floors when Building changes
  const fetchUnitsForBuilding = async () => {
    if (!selectedBuildingId) return;
    setLoading(true);
    try {
      const [unitsRes, floorsRes] = await Promise.all([
        apiClient.get(`/units?buildingId=${selectedBuildingId}&limit=50`),
        apiClient.get(`/buildings/${selectedBuildingId}/floors`)
      ]);
      setUnits(unitsRes.data || []);
      setFloors(floorsRes.data || []);
    } catch (err) {
      console.error('Failed to load building units/floors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnitsForBuilding();
  }, [selectedBuildingId]);

  const startEdit = (unit) => {
    setEditingUnitId(unit.id);
    setEditPrice(unit.price);
    setEditStatus(unit.status);
  };

  const cancelEdit = () => {
    setEditingUnitId(null);
  };

  const saveQuickEdit = async (unitId) => {
    setSavingEdit(true);
    try {
      await apiClient.put(`/units/${unitId}`, {
        price: parseFloat(editPrice),
        status: editStatus
      });
      setEditingUnitId(null);
      await fetchUnitsForBuilding();
    } catch (err) {
      alert(err.message || 'Failed to update unit');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleCreateUnit = async (e) => {
    e.preventDefault();
    setCreating(true);
    try {
      await apiClient.post('/units', {
        project_id: selectedProjectId,
        building_id: selectedBuildingId,
        ...newUnit,
        price: parseFloat(newUnit.price),
        area_sqm: parseFloat(newUnit.area_sqm)
      });
      setModalOpen(false);
      setNewUnit({
        floor_id: '',
        unit_number: '',
        bedrooms: 2,
        bathrooms: 2,
        area_sqm: 100,
        price: 6000000,
        status: 'AVAILABLE',
        description: ''
      });
      await fetchUnitsForBuilding();
    } catch (err) {
      alert(err.message || 'Failed to create unit');
    } finally {
      setCreating(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <span className="text-xs font-bold text-estate-gold uppercase tracking-widest block">
            Inventory & Asset Management
          </span>
          <h1 className="text-3xl font-bold font-serif-title text-slate-900">
            Property Manager Workspace
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Manage projects, buildings, floors, and individual apartment selling prices.
          </p>
        </div>

        <button
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-xs shadow-md transition-all"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Unit</span>
        </button>
      </div>

      {/* Project & Building Selectors */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Active Project / Location
            </label>
            <select
              value={selectedProjectId || ''}
              onChange={(e) => setSelectedProjectId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm text-slate-800 focus:ring-2 focus:ring-estate-gold focus:outline-none"
            >
              {projects.map(p => (
                <option key={p.id} value={p.id}>{p.name} ({p.location})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-1">
              Building / Block
            </label>
            <select
              value={selectedBuildingId || ''}
              onChange={(e) => setSelectedBuildingId(Number(e.target.value))}
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 font-bold text-sm text-slate-800 focus:ring-2 focus:ring-estate-gold focus:outline-none"
            >
              {buildings.map(b => (
                <option key={b.id} value={b.id}>{b.name} ({b.total_floors} Floors)</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Unit Pricing Table with Inline Editing */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-6 sm:p-8 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-xl font-bold font-serif-title text-slate-900">
              Units & Selling Price Management
            </h2>
            <p className="text-xs text-slate-500">
              Every unit has its own distinct selling price. Edit prices directly inline below.
            </p>
          </div>
          <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
            {units.length} Units on Record
          </span>
        </div>

        {loading ? (
          <div className="py-20 text-center text-xs text-slate-500">Loading units...</div>
        ) : units.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase text-[10px] tracking-wider border-b border-slate-200">
                <tr>
                  <th className="py-3 px-4">Unit #</th>
                  <th className="py-3 px-4">Level</th>
                  <th className="py-3 px-4">Config</th>
                  <th className="py-3 px-4">Area</th>
                  <th className="py-3 px-4">Individual Price ({currencyCode})</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {units.map(unit => {
                  const isEditing = editingUnitId === unit.id;

                  return (
                    <tr key={unit.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {unit.unit_number}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {unit.floor_name || `Floor ${unit.floor_number}`}
                      </td>
                      <td className="py-3.5 px-4 text-slate-600">
                        {unit.bedrooms} Bed • {unit.bathrooms} Bath
                      </td>
                      <td className="py-3.5 px-4 text-slate-600 font-medium">
                        {unit.area_sqm} m²
                      </td>

                      {/* Selling Price column: editable */}
                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <div className="flex items-center gap-1">
                            <span className="text-[10px] text-slate-400 font-bold">{currencyCode}</span>
                            <input
                              type="number"
                              value={editPrice}
                              onChange={(e) => setEditPrice(e.target.value)}
                              className="w-32 px-2 py-1 text-xs border border-estate-gold rounded-lg font-bold"
                            />
                          </div>
                        ) : (
                          <span className="font-bold text-slate-900 text-sm">
                            {formatPrice(unit.price, unit.currency)}
                          </span>
                        )}
                      </td>

                      {/* Status column: editable */}
                      <td className="py-3.5 px-4">
                        {isEditing ? (
                          <select
                            value={editStatus}
                            onChange={(e) => setEditStatus(e.target.value)}
                            className="px-2 py-1 text-xs border border-estate-gold rounded-lg font-bold"
                          >
                            <option value="AVAILABLE">AVAILABLE</option>
                            <option value="RESERVED">RESERVED</option>
                            <option value="SOLD">SOLD</option>
                          </select>
                        ) : (
                          <UnitStatusBadge status={unit.status} />
                        )}
                      </td>

                      {/* Action buttons */}
                      <td className="py-3.5 px-4 text-right">
                        {isEditing ? (
                          <div className="flex items-center justify-end gap-1.5">
                            <button
                              onClick={() => saveQuickEdit(unit.id)}
                              disabled={savingEdit}
                              className="p-1.5 rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm"
                              title="Save Changes"
                            >
                              <Check className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={cancelEdit}
                              className="p-1.5 rounded-lg bg-slate-200 text-slate-700 hover:bg-slate-300"
                              title="Cancel"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => startEdit(unit)}
                            className="inline-flex items-center gap-1 px-3 py-1 rounded-lg border border-slate-200 hover:border-slate-800 text-slate-700 text-xs font-semibold hover:bg-slate-800 hover:text-white transition-all"
                          >
                            <Edit2 className="w-3 h-3" />
                            <span>Edit Price</span>
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="py-16 text-center text-slate-400">
            No units found for this building. Click "Add New Unit" to initialize inventory.
          </div>
        )}
      </div>

      {/* Add Unit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
            <div className="px-6 py-4 bg-estate-dark text-white flex items-center justify-between">
              <div>
                <h3 className="text-base font-bold font-serif-title">Add Unit to Inventory</h3>
                <p className="text-xs text-slate-300">Assign unit-specific price and floor level</p>
              </div>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateUnit} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Floor Level</label>
                  <select
                    required
                    value={newUnit.floor_id}
                    onChange={(e) => setNewUnit({ ...newUnit, floor_id: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-estate-gold focus:outline-none"
                  >
                    <option value="">Select Floor...</option>
                    {floors.map(f => (
                      <option key={f.id} value={f.id}>{f.name} (Level {f.floor_number})</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Unit Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. A-805"
                    value={newUnit.unit_number}
                    onChange={(e) => setNewUnit({ ...newUnit, unit_number: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium focus:ring-2 focus:ring-estate-gold focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bedrooms</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newUnit.bedrooms}
                    onChange={(e) => setNewUnit({ ...newUnit, bedrooms: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Bathrooms</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newUnit.bathrooms}
                    onChange={(e) => setNewUnit({ ...newUnit, bathrooms: parseInt(e.target.value, 10) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Area (m²)</label>
                  <input
                    type="number"
                    step="0.5"
                    required
                    value={newUnit.area_sqm}
                    onChange={(e) => setNewUnit({ ...newUnit, area_sqm: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Selling Price ({currencyCode})</label>
                  <input
                    type="number"
                    step="1000"
                    required
                    value={newUnit.price}
                    onChange={(e) => setNewUnit({ ...newUnit, price: parseFloat(e.target.value) })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-bold text-estate-dark"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Initial Status</label>
                  <select
                    value={newUnit.status}
                    onChange={(e) => setNewUnit({ ...newUnit, status: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-xl font-medium"
                  >
                    <option value="AVAILABLE">AVAILABLE</option>
                    <option value="RESERVED">RESERVED</option>
                    <option value="SOLD">SOLD</option>
                  </select>
                </div>
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 font-bold text-slate-600 hover:text-slate-900"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-5 py-2.5 rounded-xl bg-estate-gold hover:bg-estate-gold-dark text-white font-bold text-xs shadow-md disabled:opacity-50"
                >
                  {creating ? 'Saving Unit...' : 'Create Unit'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};

export default ManagerDashboard;
