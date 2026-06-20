import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { inspectionAPI, vehicleAPI, userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const Badge = ({ status }) => {
  const colors = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    PASSED: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100'}`}>
      {status}
    </span>
  );
};

const CreateInspectionModal = ({ onClose, onSave }) => {
  const [form, setForm] = useState({ vehicleId: '', inspectorId: '', scheduledDate: '', inspectionFee: '', remarks: '' });
  const [vehicles, setVehicles] = useState([]);
  const [inspectors, setInspectors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([vehicleAPI.getAll(), userAPI.getInspectors()])
      .then(([vRes, iRes]) => { setVehicles(vRes.data); setInspectors(iRes.data); })
      .catch(console.error);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await inspectionAPI.create({
        ...form,
        vehicleId: Number(form.vehicleId),
        inspectorId: form.inspectorId ? Number(form.inspectorId) : null,
        inspectionFee: form.inspectionFee ? Number(form.inspectionFee) : null,
      });
      onSave();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create inspection');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-xl font-bold text-gray-800">Schedule Inspection</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-2xl">×</button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">{error}</div>}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Vehicle *</label>
            <select
              value={form.vehicleId}
              onChange={e => setForm({ ...form, vehicleId: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">Select a vehicle</option>
              {vehicles.map(v => (
                <option key={v.id} value={v.id}>{v.registrationNumber} — {v.make} {v.model}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Assign Inspector</label>
            <select
              value={form.inspectorId}
              onChange={e => setForm({ ...form, inspectorId: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            >
              <option value="">Unassigned</option>
              {inspectors.map(i => (
                <option key={i.id} value={i.id}>{i.fullName}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Scheduled Date *</label>
            <input
              type="date"
              value={form.scheduledDate}
              onChange={e => setForm({ ...form, scheduledDate: e.target.value })}
              required
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Inspection Fee (₹)</label>
            <input
              type="number"
              value={form.inspectionFee}
              onChange={e => setForm({ ...form, inspectionFee: e.target.value })}
              placeholder="500"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
            <textarea
              value={form.remarks}
              onChange={e => setForm({ ...form, remarks: e.target.value })}
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              placeholder="Optional notes..."
            />
          </div>
          <div className="flex gap-3 justify-end pt-2">
            <button type="button" onClick={onClose} className="px-5 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={loading} className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50">
              {loading ? 'Scheduling...' : 'Schedule'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function Inspections() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const { isInspector, isAdmin } = useAuth();
  const navigate = useNavigate();

  const fetchInspections = async () => {
    setLoading(true);
    try {
      const res = filter === 'ALL'
        ? await inspectionAPI.getAll()
        : await inspectionAPI.getByStatus(filter);
      setInspections(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInspections(); }, [filter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this inspection?')) return;
    try {
      await inspectionAPI.delete(id);
      fetchInspections();
    } catch (err) {
      alert(err.response?.data?.message || 'Delete failed');
    }
  };

  const statuses = ['ALL', 'PENDING', 'IN_PROGRESS', 'PASSED', 'FAILED', 'CANCELLED'];

  return (
    <div className="p-8">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">Inspections</h1>
          <p className="text-gray-500 text-sm mt-1">{inspections.length} inspections found</p>
        </div>
        {isInspector() && (
          <button onClick={() => setShowModal(true)} className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg font-medium">
            + Schedule Inspection
          </button>
        )}
      </div>

      {/* Status Filter */}
      <div className="flex gap-2 mb-6 flex-wrap">
        {statuses.map(s => (
          <button
            key={s}
            onClick={() => setFilter(s)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              filter === s ? 'bg-blue-600 text-white' : 'bg-white text-gray-600 border border-gray-300 hover:bg-gray-50'
            }`}
          >
            {s}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading inspections...</div>
      ) : inspections.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          <p className="text-4xl mb-3">🔍</p>
          <p>No inspections found</p>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow overflow-hidden">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Vehicle', 'Inspector', 'Scheduled Date', 'Status', 'Fee', 'Actions'].map(h => (
                  <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {inspections.map(insp => (
                <tr key={insp.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <p className="font-mono font-semibold text-blue-600">{insp.registrationNumber}</p>
                    <p className="text-gray-500 text-xs">{insp.vehicleMake} {insp.vehicleModel}</p>
                  </td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{insp.inspectorName}</td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{insp.scheduledDate}</td>
                  <td className="px-6 py-4"><Badge status={insp.status} /></td>
                  <td className="px-6 py-4 text-gray-600 text-sm">{insp.inspectionFee ? `₹${insp.inspectionFee}` : '—'}</td>
                  <td className="px-6 py-4">
                    <div className="flex gap-2">
                      <button onClick={() => navigate(`/inspections/${insp.id}`)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">View</button>
                      {isAdmin() && (
                        <button onClick={() => handleDelete(insp.id)} className="text-red-600 hover:text-red-800 text-sm font-medium">Delete</button>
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
        <CreateInspectionModal onClose={() => setShowModal(false)} onSave={() => { setShowModal(false); fetchInspections(); }} />
      )}
    </div>
  );
}
