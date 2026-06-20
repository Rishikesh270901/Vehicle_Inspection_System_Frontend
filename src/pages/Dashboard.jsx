import { useEffect, useState } from 'react';
import { inspectionAPI } from '../services/api';
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { useAuth } from '../context/AuthContext';

const StatCard = ({ label, value, color, icon }) => (
  <div className="bg-white rounded-xl shadow p-6 flex items-center gap-4">
    <div className={`w-14 h-14 rounded-full flex items-center justify-center text-2xl ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-gray-500 text-sm">{label}</p>
      <p className="text-3xl font-bold text-gray-800">{value ?? 0}</p>
    </div>
  </div>
);

const COLORS = ['#3b82f6', '#22c55e', '#ef4444', '#f59e0b'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    inspectionAPI.getDashboardStats()
      .then(res => setStats(res.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  const chartData = stats ? [
    { name: 'Pending', value: Number(stats.pendingInspections) },
    { name: 'Passed', value: Number(stats.passedInspections) },
    { name: 'Failed', value: Number(stats.failedInspections) },
    { name: 'In Progress', value: Number(stats.inProgressInspections) },
  ] : [];

  return (
    <div className="p-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-800">
          Welcome back, {user?.fullName?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-500 mt-1">Here's what's happening with your vehicle inspections</p>
      </div>

      {loading ? (
        <div className="text-center py-20 text-gray-500">Loading dashboard...</div>
      ) : (
        <>
          {/* Stat Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
            <StatCard label="Total Vehicles" value={stats?.totalVehicles} color="bg-blue-100" icon="🚘" />
            <StatCard label="Total Inspections" value={stats?.totalInspections} color="bg-purple-100" icon="📋" />
            <StatCard label="Pending" value={stats?.pendingInspections} color="bg-yellow-100" icon="⏳" />
            <StatCard label="In Progress" value={stats?.inProgressInspections} color="bg-orange-100" icon="🔄" />
            <StatCard label="Passed" value={stats?.passedInspections} color="bg-green-100" icon="✅" />
            <StatCard label="Failed" value={stats?.failedInspections} color="bg-red-100" icon="❌" />
          </div>

          {/* Chart */}
          {stats?.totalInspections > 0 && (
            <div className="bg-white rounded-xl shadow p-6">
              <h2 className="text-lg font-semibold text-gray-800 mb-4">Inspection Status Overview</h2>
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={chartData.filter(d => d.value > 0)}
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    dataKey="value"
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </>
      )}
    </div>
  );
}
