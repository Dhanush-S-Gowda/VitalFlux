import { MapPin, Users, Building2, Activity, AlertTriangle, TrendingUp, Package, Heart } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useEffect, useState } from 'react';

export default function CityDashboard() {
  const [cityStats, setCityStats] = useState<any>(null);
  const [trending, setTrending] = useState<any[]>([]);
  const [admissionTrends, setAdmissionTrends] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any>(null);
  const [shortages, setShortages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cityName] = useState('Mumbai'); // Default city

  useEffect(() => {
    fetchCityData();
  }, []);

  const fetchCityData = async () => {
    try {
      // Fetch aggregated stats
      const statsRes = await fetch(`http://localhost:8000/cities/${cityName}/analytics/aggregated`);
      if (!statsRes.ok) throw new Error('Failed to fetch city stats');
      const statsData = await statsRes.json();
      setCityStats(statsData);

      // Fetch trending diagnoses
      const trendingRes = await fetch(`http://localhost:8000/cities/${cityName}/analytics/trending-diagnoses`);
      if (trendingRes.ok) {
        const trendingData = await trendingRes.json();
        setTrending(trendingData);
      }

      // Fetch admission trends
      const admissionsRes = await fetch(`http://localhost:8000/cities/${cityName}/analytics/admission-trends`);
      if (admissionsRes.ok) {
        const admissionsData = await admissionsRes.json();
        setAdmissionTrends(admissionsData);
      }

      // Fetch alerts summary
      const alertsRes = await fetch(`http://localhost:8000/cities/${cityName}/analytics/alerts-summary`);
      if (alertsRes.ok) {
        const alertsData = await alertsRes.json();
        setAlerts(alertsData);
      }

      // Fetch medicine shortages
      const shortagesRes = await fetch(`http://localhost:8000/cities/${cityName}/analytics/medicine-shortages`);
      if (shortagesRes.ok) {
        const shortagesData = await shortagesRes.json();
        setShortages(shortagesData);
      }

      setError(null);
    } catch (err) {
      console.error('Failed to fetch city data:', err);
      setError('Unable to load city data. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <div className="text-center">
          <Building2 className="w-16 h-16 mx-auto mb-4 text-bright-blue animate-pulse" />
          <p className="font-helvetica text-neutral-black">Loading city-wide data...</p>
        </div>
      </div>
    );
  }

  if (error || !cityStats) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 rounded-xl p-8 border border-red-200">
            <h2 className="font-coolvetica text-red-900 text-xl mb-2">Error Loading City Data</h2>
            <p className="font-helvetica text-red-700 mb-4">{error || 'No data available'}</p>
            <button
              onClick={fetchCityData}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-coolvetica hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const alertsData = alerts ? [
    { name: 'Critical', value: alerts.critical, color: '#EF4444' },
    { name: 'Warning', value: alerts.warning, color: '#F59E0B' },
    { name: 'Info', value: alerts.info, color: '#3B82F6' },
  ].filter(a => a.value > 0) : [];

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Building2 className="w-8 h-8 text-bright-blue" />
            <h1 className="font-playfair text-neutral-black">{cityName} City-Wide Health Dashboard</h1>
          </div>
          <p className="font-helvetica text-neutral-black opacity-70">
            Comprehensive analytics across {cityStats.total_hospitals} hospitals in the {cityName} region
          </p>
        </div>

        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-gradient-to-br from-blue-50 to-white rounded-xl p-6 border border-blue-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Building2 className="w-10 h-10 text-blue-600" />
              <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-bold">
                Facilities
              </span>
            </div>
            <h3 className="font-helvetica text-gray-600 text-sm mb-1">Total Hospitals</h3>
            <p className="font-coolvetica text-4xl text-blue-900 font-bold">{cityStats.total_hospitals}</p>
          </div>

          <div className="bg-gradient-to-br from-green-50 to-white rounded-xl p-6 border border-green-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Users className="w-10 h-10 text-green-600" />
              <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-bold">
                Patients
              </span>
            </div>
            <h3 className="font-helvetica text-gray-600 text-sm mb-1">Total Patients</h3>
            <p className="font-coolvetica text-4xl text-green-900 font-bold">{cityStats.total_patients}</p>
          </div>

          <div className="bg-gradient-to-br from-purple-50 to-white rounded-xl p-6 border border-purple-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Activity className="w-10 h-10 text-purple-600" />
              <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-bold">
                {cityStats.occupancy_rate}%
              </span>
            </div>
            <h3 className="font-helvetica text-gray-600 text-sm mb-1">Bed Occupancy</h3>
            <p className="font-coolvetica text-2xl text-purple-900 font-bold">
              {cityStats.occupied_beds} / {cityStats.total_beds}
            </p>
          </div>

          <div className="bg-gradient-to-br from-orange-50 to-white rounded-xl p-6 border border-orange-200 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <Heart className="w-10 h-10 text-orange-600" />
              <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                cityStats.health_score >= 70 ? 'bg-green-100 text-green-800' :
                cityStats.health_score >= 50 ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {cityStats.health_score >= 70 ? 'Good' : cityStats.health_score >= 50 ? 'Fair' : 'Poor'}
              </span>
            </div>
            <h3 className="font-helvetica text-gray-600 text-sm mb-1">City Health Score</h3>
            <p className="font-coolvetica text-4xl text-orange-900 font-bold">{cityStats.health_score}/100</p>
          </div>
        </div>

        {/* Charts Row */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Trending Diagnoses */}
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h2 className="font-coolvetica text-neutral-black mb-4 flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-bright-blue" />
              Trending Diagnoses (Last 7 Days)
            </h2>
            {trending.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={trending}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="diagnosis" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#60A5FA" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p className="font-helvetica">No diagnosis data available</p>
              </div>
            )}
          </div>

          {/* Alerts Distribution */}
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h2 className="font-coolvetica text-neutral-black mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-neon-orange" />
              City-Wide Alerts Distribution
            </h2>
            {alertsData.length > 0 ? (
              <div className="flex items-center justify-center">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={alertsData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {alertsData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-64 flex items-center justify-center text-gray-500">
                <p className="font-helvetica">No active alerts</p>
              </div>
            )}
          </div>
        </div>

        {/* Admission Trends */}
        {admissionTrends.length > 0 && (
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-8">
            <h2 className="font-coolvetica text-neutral-black mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5 text-bright-blue" />
              City-Wide Admission Trends (Last 30 Days)
            </h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={admissionTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="admissions" stroke="#60A5FA" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Medicine Shortages */}
        {shortages.length > 0 && (
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h2 className="font-coolvetica text-neutral-black mb-4 flex items-center gap-2">
              <Package className="w-5 h-5 text-neon-orange" />
              Critical Medicine Shortages Across City
            </h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-titanium">
                    <th className="px-4 py-3 text-left font-coolvetica text-neutral-black">Medicine</th>
                    <th className="px-4 py-3 text-left font-coolvetica text-neutral-black">Category</th>
                    <th className="px-4 py-3 text-left font-coolvetica text-neutral-black">Current Stock</th>
                    <th className="px-4 py-3 text-left font-coolvetica text-neutral-black">Required</th>
                    <th className="px-4 py-3 text-left font-coolvetica text-neutral-black">Shortage</th>
                    <th className="px-4 py-3 text-left font-coolvetica text-neutral-black">Hospital ID</th>
                  </tr>
                </thead>
                <tbody>
                  {shortages.slice(0, 10).map((shortage, index) => (
                    <tr key={index} className="border-b border-titanium hover:bg-white">
                      <td className="px-4 py-3 font-helvetica text-neutral-black">{shortage.medicine_name}</td>
                      <td className="px-4 py-3 font-helvetica text-neutral-black">{shortage.category}</td>
                      <td className="px-4 py-3 font-helvetica text-red-600 font-bold">{shortage.quantity}</td>
                      <td className="px-4 py-3 font-helvetica text-neutral-black">{shortage.reorder_level}</td>
                      <td className="px-4 py-3 font-helvetica text-neon-orange font-bold">{shortage.shortage}</td>
                      <td className="px-4 py-3 font-helvetica text-neutral-black">#{shortage.hospital_id}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
