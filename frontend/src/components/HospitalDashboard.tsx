import { Activity, Bed, Users, AlertTriangle, TrendingUp, Wind, Droplets, ThermometerSun, BrainCircuit } from 'lucide-react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useEffect, useState } from 'react';

// Generate current year occupancy data (last 6 months)
const generateOccupancyData = () => {
  const months = ['Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov'];
  const now = new Date();
  const currentMonth = now.getMonth(); // 0-11
  
  // Get last 6 months
  const occupancyData = [];
  for (let i = 5; i >= 0; i--) {
    const monthIndex = (currentMonth - i + 12) % 12;
    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    occupancyData.push({
      month: monthNames[monthIndex],
      rate: 75 + Math.floor(Math.random() * 20) // 75-95% occupancy
    });
  }
  return occupancyData;
};

const occupancyData = generateOccupancyData();

export default function HospitalDashboard() {
  const [admissionData, setAdmissionData] = useState<any[]>([]);
  const [envData, setEnvData] = useState<any>(null);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [aiAnalysis, setAiAnalysis] = useState<any>(null);
  const [stats, setStats] = useState({
    totalPatients: 0,
    bedOccupancy: '0/0',
    occupancyPercent: 0,
    activeStaff: 0,
    activeAlerts: 0
  });

  useEffect(() => {
    // Fetch weekly admissions
    fetch('http://localhost:8000/hospitals/1/analytics/weekly-admissions')
      .then(res => res.json())
      .then(data => {
        const mapped = data.map((item: any) => ({
          day: item.week,
          admissions: item.count
        }));
        setAdmissionData(mapped);
      })
      .catch(err => console.error('Weekly admissions error:', err));

    // Fetch patients count
    fetch('http://localhost:8000/hospitals/1/patients/')
      .then(res => res.json())
      .then(data => {
        setStats(prev => ({ ...prev, totalPatients: data.length }));
      })
      .catch(err => console.error('Patients error:', err));

    // Fetch admissions for bed occupancy
    fetch('http://localhost:8000/hospitals/1/admissions/')
      .then(res => res.json())
      .then(data => {
        const activeAdmissions = data.filter((a: any) => !a.discharge_time).length;
        const totalBeds = 480; // This could come from hospital config
        setStats(prev => ({ 
          ...prev, 
          bedOccupancy: `${activeAdmissions}/${totalBeds}`,
          occupancyPercent: Math.round((activeAdmissions / totalBeds) * 100)
        }));
      })
      .catch(err => console.error('Admissions error:', err));

    // Fetch staff count
    fetch('http://localhost:8000/hospitals/1/staff/')
      .then(res => res.json())
      .then(data => {
        const active = data.filter((s: any) => s.is_active).length;
        setStats(prev => ({ ...prev, activeStaff: active }));
      })
      .catch(err => console.error('Staff error:', err));

    // Fetch environmental data
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(`http://localhost:8000/env-data/live?lat=${latitude}&lon=${longitude}`);
            const data = await response.json();
            setEnvData(data);
          } catch (err) {
            console.error('Environmental data error:', err);
          }
        },
        (err) => console.error('Geolocation error:', err)
      );
    }

    // Fetch alerts
    fetch('http://localhost:8000/hospitals/1/alerts/')
      .then(res => res.json())
      .then(data => {
        const active = data.filter((a: any) => !a.resolved);
        setAlerts(data.slice(0, 3));
        setStats(prev => ({ ...prev, activeAlerts: active.length }));
      })
      .catch(err => console.error('Alerts error:', err));

    // Don't fetch Multi-Agent AI Analysis here - it should come from stored data
  }, []);
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">Hospital Dashboard</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Real-time overview of hospital operations</p>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Users className="w-6 h-6 text-neon-orange" />
              </div>
            </div>
            <h3 className="font-coolvetica text-neutral-black mb-1">Total Patients</h3>
            <p className="font-coolvetica text-neon-orange">{stats.totalPatients}</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Bed className="w-6 h-6 text-bright-blue" />
              </div>
              <span className="px-3 py-1 bg-white rounded-full font-coolvetica text-bright-blue">{stats.occupancyPercent}%</span>
            </div>
            <h3 className="font-coolvetica text-neutral-black mb-1">Bed Occupancy</h3>
            <p className="font-coolvetica text-bright-blue">{stats.bedOccupancy}</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Activity className="w-6 h-6 text-aqua-blue" />
              </div>
            </div>
            <h3 className="font-coolvetica text-neutral-black mb-1">Active Staff</h3>
            <p className="font-coolvetica text-aqua-blue">{stats.activeStaff}</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <AlertTriangle className="w-6 h-6 text-neon-orange" />
              </div>
              {stats.activeAlerts > 0 && (
                <span className="px-3 py-1 bg-neon-orange text-white rounded-full font-coolvetica">
                  {stats.activeAlerts} New
                </span>
              )}
            </div>
            <h3 className="font-coolvetica text-neutral-black mb-1">Active Alerts</h3>
            <p className="font-coolvetica text-neon-orange">{stats.activeAlerts}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Admissions Chart */}
          <div className="lg:col-span-2 bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-coolvetica text-neutral-black">Weekly Admissions</h2>
              <TrendingUp className="w-5 h-5 text-bright-blue" />
            </div>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={admissionData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C4C5CF" opacity={0.3} />
                <XAxis dataKey="day" stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
                <YAxis stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#FFFFFF', 
                    border: '1px solid #C4C5CF',
                    borderRadius: '8px',
                    fontFamily: 'Helvetica Neue, Arial, sans-serif'
                  }} 
                />
                <Bar dataKey="admissions" fill="#1673FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Environmental Widget */}
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h2 className="font-coolvetica text-neutral-black mb-6">Environmental Status</h2>
            <div className="space-y-4">
              <div className="bg-white rounded-lg p-4 border border-titanium">
                <div className="flex items-center gap-3 mb-2">
                  <Wind className="w-5 h-5 text-bright-blue" />
                  <span className="font-helvetica text-neutral-black">Air Quality</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-coolvetica text-bright-blue">{envData?.aqi < 50 ? 'Good' : envData?.aqi < 100 ? 'Moderate' : 'Unhealthy'}</span>
                  <span className="font-helvetica text-neutral-black opacity-70">AQI {envData?.aqi ?? 42}</span>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-titanium">
                <div className="flex items-center gap-3 mb-2">
                  <ThermometerSun className="w-5 h-5 text-neon-orange" />
                  <span className="font-helvetica text-neutral-black">Temperature</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-coolvetica text-neon-orange">{envData?.temperature ?? 22}°C</span>
                  <span className="font-helvetica text-neutral-black opacity-70">Optimal</span>
                </div>
              </div>

              <div className="bg-white rounded-lg p-4 border border-titanium">
                <div className="flex items-center gap-3 mb-2">
                  <Droplets className="w-5 h-5 text-aqua-blue" />
                  <span className="font-helvetica text-neutral-black">Humidity</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="font-coolvetica text-aqua-blue">{envData?.humidity ?? 45}%</span>
                  <span className="font-helvetica text-neutral-black opacity-70">Normal</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Occupancy Trend */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
          <h2 className="font-coolvetica text-neutral-black mb-6">Bed Occupancy Trend</h2>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={occupancyData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#C4C5CF" opacity={0.3} />
              <XAxis dataKey="month" stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
              <YAxis stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #C4C5CF',
                  borderRadius: '8px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }} 
              />
              <Line type="monotone" dataKey="rate" stroke="#1673FF" strokeWidth={3} dot={{ fill: '#FF6B1A', r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* AI Multi-Agent Analysis */}
        {aiAnalysis && (
          <div className="mt-8 bg-gradient-to-r from-bright-blue/10 to-aqua-blue/10 rounded-xl p-6 border border-bright-blue shadow-md">
            <div className="flex items-center gap-3 mb-4">
              <BrainCircuit className="w-6 h-6 text-bright-blue" />
              <h2 className="font-coolvetica text-neutral-black">Multi-Agent AI Analysis</h2>
              <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                aiAnalysis.overall_risk === 'Critical' ? 'bg-neon-orange text-white' :
                aiAnalysis.overall_risk === 'High' ? 'bg-bright-blue text-white' :
                'bg-green-500 text-white'
              }`}>
                Risk: {aiAnalysis.overall_risk}
              </span>
            </div>
            <p className="font-helvetica text-neutral-black mb-3">
              {aiAnalysis.synthesis?.alert_summary ?? 'Analyzing hospital-wide conditions...'}
            </p>
            {aiAnalysis.synthesis?.priority_departments && (
              <div className="bg-white/50 rounded-lg p-3">
                <p className="text-sm font-coolvetica text-neutral-black mb-1">Priority Departments:</p>
                <p className="text-sm font-helvetica">{aiAnalysis.synthesis.priority_departments.join(', ')}</p>
              </div>
            )}
          </div>
        )}

        {/* Recent Alerts */}
        <div className="mt-8 bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
          <h2 className="font-coolvetica text-neutral-black mb-4">Recent Alerts</h2>
          <div className="space-y-3">
            {alerts.length === 0 ? (
              <p className="text-center text-gray-500 font-helvetica">No alerts</p>
            ) : (
              alerts.map(alert => (
                <div key={alert.id} className={`bg-white rounded-lg p-4 border-l-4 ${
                  alert.severity === 'Critical' ? 'border-neon-orange' : 'border-bright-blue'
                } flex items-center justify-between`}>
                  <div className="flex items-center gap-3">
                    <AlertTriangle className={`w-5 h-5 ${
                      alert.severity === 'Critical' ? 'text-neon-orange' : 'text-bright-blue'
                    }`} />
                    <div>
                      <p className="font-helvetica text-neutral-black">{alert.message}</p>
                      <p className="font-helvetica text-neutral-black opacity-60">{new Date(alert.created_at).toLocaleString()}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full font-coolvetica ${
                    alert.severity === 'Critical' ? 'bg-neon-orange text-white' : 'bg-bright-blue text-white'
                  }`}>{alert.severity}</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
