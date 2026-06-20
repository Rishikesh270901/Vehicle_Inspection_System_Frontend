import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehicleAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const VehicleModal = ({ vehicle, onClose, onSave }) => {
  const [form, setForm] = useState(vehicle || {
    registrationNumber: '', make: '', model: '', year: new Date().getFullYear(),
    color: '', vehicleType: 'CAR', ownerName: '', ownerPhone: '', ownerEmail: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      if (vehicle?.id) {
        await vehicleAPI.update(vehicle.id, form);
      } else {
        await vehicleAPI.create(form);
      }
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save vehicle');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">{vehicle?.id ? 'Edit Vehicle' : 'Add New Vehicle'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <div className="grid grid-cols-2 gap-4">
            {[
              { name: 'registrationNumber', label: 'Registration Number', placeholder: 'MH01AB1234' },
              { name: 'make', label: 'Make', placeholder: 'Toyota' },
              { name: 'model', label: 'Model', placeholder: 'Camry' },
              { name: 'year', label: 'Year', type: 'number', placeholder: '2022' },
              { name: 'color', label: 'Color', placeholder: 'White' },
              { name: 'ownerName', label: 'Owner Name', placeholder: 'John Doe' },
              { name: 'ownerPhone', label: 'Owner Phone', placeholder: '+91 9999999999' },
              { name: 'ownerEmail', label: 'Owner Email', type: 'email', placeholder: 'owner@email.com' },
            ].map(field => (
              <div key={field.name}>
                <label className="block text-sm font-medium text-gray-700 mb-1">{field.label}</label>
                <input
                  type={field.type || 'text'}
                  name={field.name}
                  value={form[field.name] || ''}
                  onChange={handleChange}
                  required
                  placeholder={field.placeholder}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                />
              </div>
            ))}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle Type</label>
              <select
                name="vehicleType"
                value={form.vehicleType}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              >
                {['CAR', 'TRUCK', 'MOTORCYCLE', 'BUS', 'VAN'].map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">
              Cancel
            </button>
            <button type="submit" disabled={loading} className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Saving...' : 'Save Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Vehicles() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editVehicle, setEditVehicle] = useState(null);
  const { isInspector, isAdmin } = useAuth();
  const navigate = useNavigate();

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = search
        ? await vehicleAPI.search(search)
        : await vehicleAPI.getAll();
      setVehicles(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchVehicles(); }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchVehicles();
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this vehicle? All its inspections will also be deleted.')) return;
    try {
      await vehicleAPI.delete(id);
      fetchVehicles();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Vehicles</h1>
          <p className="text-gray-500 text-sm mt-1">{vehicles.length} vehicles registered</p>
        </div>
        {isInspector() && (
          <button
            onClick={() => { setEditVehicle(null); setShowModal(true); }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium"
          >
            + Add Vehicle
          </button>
        )}
      </div>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex gap-3 mb-6">
        <input
          type="text"
          value={search}
          onChange={e => setSearch(e.target.value)}
          placeholder="Search by reg number, owner, make, model..."
          className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button type="submit" className="bg-gray-800 text-white px-5 py-2.5 rounded-lg hover:bg-gray-900">
          Search
        </button>
        {search && (
          <button type="button" onClick={() => { setSearch(''); fetchVehicles(); }} className="px-4 py-2.5 border border-gray-300 rounded-lg hover:bg-gray-50">
            Clear
          </button>
        )}
      </form>

      {/* Table */}
      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading vehicles...</div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🚗</p>
          <p>No vehicles found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Reg. Number', 'Make & Model', 'Year', 'Type', 'Owner', 'Actions'].map(h => (
                  <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase tracking-wider">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {vehicles.map(v => (
                <tr key={v.id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 font-mono font-semibold text-blue-600">{v.registrationNumber}</td>
                  <td className="px-6 py-4 text-gray-800">{v.make} {v.model}</td>
                  <td className="px-6 py-4 text-gray-600">{v.year}</td>
                  <td className="px-6 py-4">
                    <span className="px-2.5 py-1 bg-gray-100 text-gray-700 rounded-full text-xs font-medium">{v.vehicleType}</span>
                  </td>
                  <td className="px-6 py-4 text-gray-600">{v.ownerName}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/vehicles/${v.id}`)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">View</button>
                      {isInspector() && (
                        <button onClick={() => { setEditVehicle(v); setShowModal(true); }} className="text-green-600 hover:text-green-800 text-sm font-medium">Edit</button>
                      )}
                      {isAdmin() && (
                        <button onClick={() => handleDelete(v.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <VehicleModal
          vehicle={editVehicle}
          onClose={() => setShowModal(false)}
          onSave={() => { setShowModal(false); fetchVehicles(); }}
        />
      )}
    </div>
  );
}
