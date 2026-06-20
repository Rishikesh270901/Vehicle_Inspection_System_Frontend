import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vehicleAPI, inspectionAPI } from '../services/api';

const Badge = ({ status }) => {
  const colors = {
    PENDING: 'bg-yellow-100 text-yellow-800',
    IN_PROGRESS: 'bg-blue-100 text-blue-800',
    PASSED: 'bg-green-100 text-green-800',
    FAILED: 'bg-red-100 text-red-800',
    CANCELLED: 'bg-gray-100 text-gray-800',
  };
  return (
    <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${colors[status] || 'bg-gray-100 text-gray-800'}`}>
      {status}
    </span>
  );
};

export default function VehicleDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [vehicle, setVehicle] = useState(null);
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      vehicleAPI.getById(id),
      inspectionAPI.getByVehicle(id)
    ]).then(([vRes, iRes]) => {
      setVehicle(vRes.data);
      setInspections(iRes.data);
    }).catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="p-8 text-center text-gray-500">Loading...</div>;
  if (!vehicle) return <div className="p-8 text-center text-gray-500">Vehicle not found</div>;

  return (
    <div className="p-8">
      <button onClick={() => navigate('/vehicles')} className="text-blue-600 hover:text-blue-800 text-sm mb-6 flex items-center gap-1">
        ← Back to Vehicles
      </button>

      {/* Vehicle Info */}
      <div className="bg-white rounded-xl shadow p-6 mb-6">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-800 font-mono">{vehicle.registrationNumber}</h1>
            <p className="text-gray-500 mt-1">{vehicle.make} {vehicle.model} • {vehicle.year}</p>
          </div>
          <span className="px-3 py-1.5 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">{vehicle.vehicleType}</span>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
          {[
            { label: 'Color', value: vehicle.color },
            { label: 'Owner', value: vehicle.ownerName },
            { label: 'Phone', value: vehicle.ownerPhone },
            { label: 'Email', value: vehicle.ownerEmail },
          ].map(item => (
            <div key={item.label}>
              <p className="text-gray-500">{item.label}</p>
              <p className="font-medium text-gray-800 mt-0.5">{item.value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Inspections */}
      <div className="bg-white rounded-xl shadow">
        <div className="p-6 border-b flex justify-between items-center">
          <h2 className="text-lg font-semibold text-gray-800">Inspection History ({inspections.length})</h2>
          <button
            onClick={() => navigate('/inspections')}
            className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm hover:bg-blue-700"
          >
            + Schedule Inspection
          </button>
        </div>

        {inspections.length === 0 ? (
          <div className="text-center py-12 text-gray-500">No inspections scheduled yet</div>
        ) : (
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                {['Scheduled Date', 'Completed Date', 'Inspector', 'Status', 'Fee', 'Actions'].map(h => (
                  <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-500 uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {inspections.map(insp => (
                <tr key={insp.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-gray-800">{insp.scheduledDate}</td>
                  <td className="px-6 py-4 text-gray-600">{insp.completedDate || '—'}</td>
                  <td className="px-6 py-4 text-gray-600">{insp.inspectorName}</td>
                  <td className="px-6 py-4"><Badge status={insp.status} /></td>
                  <td className="px-6 py-4 text-gray-600">{insp.inspectionFee ? `₹${insp.inspectionFee}` : '—'}</td>
                  <td className="px-6 py-4">
                    <button onClick={() => navigate(`/inspections/${insp.id}`)} className="text-blue-600 hover:text-blue-800 text-sm font-medium">
                      View
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
