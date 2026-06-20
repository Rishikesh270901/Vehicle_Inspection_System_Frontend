import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { inspectionAPI } from '../services/api';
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
    <span className={`px-3 py-1 rounded-full text-sm font-medium ${colors[status] || 'bg-gray-100'}`}>
      {status}
    </span>
  );
};

const CheckItem = ({ label, value, onChange, disabled }) => (
  <div className="flex items-center justify-between p-3 rounded-lg border border-gray-200">
    <span className="text-sm text-gray-700 font-medium">{label}</span>
    <div className="flex gap-3">
      {[true, false].map(val => (
        <label key={String(val)} className="flex items-center gap-1.5 cursor-pointer">
          <input
            type="radio"
            checked={value === val}
            onChange={() => onChange(val)}
            disabled={disabled}
            className="accent-blue-600"
          />
          <span className={`text-xs font-medium ${val ? 'text-green-600' : 'text-red-500'}`}>
            {val ? 'Pass' : 'Fail'}
          </span>
        </label>
      ))}
    </div>
  </div>
);

export default function InspectionDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isInspector } = useAuth();

  const [inspection, setInspection] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [form, setForm] = useState({
    status: '',
    completedDate: '',
    engineCondition: null,
    brakesCondition: null,
    tiresCondition: null,
    lightsCondition: null,
    steeringCondition: null,
    exhaustCondition: null,
    bodyCondition: null,
    interiorCondition: null,
    remarks: '',
    failureReason: '',
  });

  useEffect(() => {
    inspectionAPI.getById(id)
      .then(res => {
        const d = res.data;
        setInspection(d);
        setForm({
          status: d.status || 'PENDING',
          completedDate: d.completedDate || '',
          engineCondition: d.engineCondition,
          brakesCondition: d.brakesCondition,
          tiresCondition: d.tiresCondition,
          lightsCondition: d.lightsCondition,
          steeringCondition: d.steeringCondition,
          exhaustCondition: d.exhaustCondition,
          bodyCondition: d.bodyCondition,
          interiorCondition: d.interiorCondition,
          remarks: d.remarks || '',
          failureReason: d.failureReason || '',
        });
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleSave = async () => {
    setSaving(true);
    setMessage('');
    try {
      const res = await inspectionAPI.update(id, form);
      setInspection(res.data);
      setMessage('✅ Inspection updated successfully!');
    } catch (err) {
      setMessage('❌ ' + (err.response?.data?.message || 'Update failed'));
    } finally {
      setSaving(false);
    }
  };

  const checkFields = [
    { key: 'engineCondition', label: '🔧 Engine' },
    { key: 'brakesCondition', label: '🛑 Brakes' },
    { key: 'tiresCondition', label: '🔵 Tires' },
    { key: 'lightsCondition', label: '💡 Lights' },
    { key: 'steeringCondition', label: '🎯 Steering' },
    { key: 'exhaustCondition', label: '💨 Exhaust' },
    { key: 'bodyCondition', label: '🚗 Body' },
    { key: 'interiorCondition', label: '🪑 Interior' },
  ];

  const canEdit = isInspector() && inspection?.status !== 'PASSED' && inspection?.status !== 'CANCELLED';

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!inspection) return <div className="p-8 text-center text-gray-500">Inspection not found</div>;

  return (
    <div className="p-8 max-w-3xl">
      <button onClick={() => navigate('/inspections')} className="text-blue-600 hover:text-blue-800 text-sm mb-6">
        ← Back to Inspections
      </button>

      {/* Header */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-xl font-bold text-gray-800">Inspection #{inspection.id}</h1>
            <p className="text-gray-500 mt-1 font-mono">{inspection.registrationNumber} — {inspection.vehicleMake} {inspection.vehicleModel}</p>
          </div>
          <Badge status={inspection.status} />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4 text-sm">
          <div><p className="text-gray-500">Inspector</p><p className="font-medium">{inspection.inspectorName}</p></div>
          <div><p className="text-gray-500">Scheduled</p><p className="font-medium">{inspection.scheduledDate}</p></div>
          <div><p className="text-gray-500">Completed</p><p className="font-medium">{inspection.completedDate || '—'}</p></div>
          <div><p className="text-gray-500">Fee</p><p className="font-medium">{inspection.inspectionFee ? `₹${inspection.inspectionFee}` : '—'}</p></div>
        </div>
      </div>

      {/* Update Form */}
      {canEdit && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Update Inspection</h2>

          {message && (
            <div className={`px-4 py-3 rounded-lg mb-4 text-sm ${message.startsWith('✅') ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-600'}`}>
              {message}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
              <select
                value={form.status}
                onChange={e => setForm({ ...form, status: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {['PENDING', 'IN_PROGRESS', 'PASSED', 'FAILED', 'CANCELLED'].map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Completed Date</label>
              <input
                type="date"
                value={form.completedDate}
                onChange={e => setForm({ ...form, completedDate: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <h3 className="text-sm font-semibold text-gray-700 mb-3 uppercase tracking-wide">Inspection Checklist</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-6">
            {checkFields.map(({ key, label }) => (
              <CheckItem
                key={key}
                label={label}
                value={form[key]}
                onChange={val => setForm({ ...form, [key]: val })}
                disabled={false}
              />
            ))}
          </div>

          <div className="space-y-4 mb-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
              <textarea
                value={form.remarks}
                onChange={e => setForm({ ...form, remarks: e.target.value })}
                rows={2}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="General observations..."
              />
            </div>
            {(form.status === 'FAILED') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Failure Reason</label>
                <textarea
                  value={form.failureReason}
                  onChange={e => setForm({ ...form, failureReason: e.target.value })}
                  rows={2}
                  className="w-full px-3 py-2 border border-red-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-red-400"
                  placeholder="Describe why the vehicle failed..."
                />
              </div>
            )}
          </div>

          <button
            onClick={handleSave}
            disabled={saving}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors disabled:opacity-50"
          >
            {saving ? 'Saving...' : 'Save Inspection Report'}
          </button>
        </div>
      )}

      {/* Read-only checklist if not editable */}
      {!canEdit && (
        <div className="bg-white rounded-xl shadow p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Inspection Checklist</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mb-4">
            {checkFields.map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between p-3 rounded-lg border border-gray-200">
                <span className="text-sm text-gray-700">{label}</span>
                {inspection[key] === null || inspection[key] === undefined ? (
                  <span className="text-gray-400 text-xs">Not checked</span>
                ) : inspection[key] ? (
                  <span className="text-green-600 font-medium text-sm">✅ Pass</span>
                ) : (
                  <span className="text-red-500 font-medium text-sm">❌ Fail</span>
                )}
              </div>
            ))}
          </div>
          {inspection.remarks && <p className="text-sm text-gray-600 mt-2"><strong>Remarks:</strong> {inspection.remarks}</p>}
          {inspection.failureReason && <p className="text-sm text-red-600 mt-2"><strong>Failure Reason:</strong> {inspection.failureReason}</p>}
        </div>
      )}
    </div>
  );
}
