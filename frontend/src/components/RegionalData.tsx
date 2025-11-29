import { MapPin, TrendingUp, Users, Activity, BrainCircuit, AlertOctagon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { useEffect, useState } from 'react';

const regionalData = [
  { region: 'North', patients: 320, beds: 400, occupancy: 80 },
  { region: 'South', patients: 285, beds: 350, occupancy: 81 },
  { region: 'East', patients: 410, beds: 450, occupancy: 91 },
  { region: 'West', patients: 268, beds: 380, occupancy: 71 },
  { region: 'Central', patients: 395, beds: 420, occupancy: 94 },
];

const admissionTrend = [
  { month: 'Jun', north: 320, south: 280, east: 390, west: 260, central: 360 },
  { month: 'Jul', north: 340, south: 295, east: 405, west: 275, central: 375 },
  { month: 'Aug', north: 360, south: 305, east: 420, west: 290, central: 390 },
  { month: 'Sep', north: 370, south: 310, east: 430, west: 300, central: 395 },
  { month: 'Oct', north: 380, south: 320, east: 440, west: 310, central: 405 },
  { month: 'Nov', north: 395, south: 330, east: 455, west: 320, central: 415 }
];

export default function RegionalData() {
  const [prediction, setPrediction] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Fetch prediction from backend (assuming Hospital ID 1 for demo)
    fetch('http://localhost:8000/hospitals/1/analytics/surge-prediction')
      .then(res => {
        if (!res.ok) throw new Error('Failed to fetch');
        return res.json();
      })
      .then(data => {
        setPrediction(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch prediction", err);
        setError('Unable to load AI predictions. Please ensure the backend server is running.');
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">Regional Healthcare Data & AI Insights</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Hospital network performance and Agentic AI predictions</p>
        </div>

        {/* Loading/Error States */}
        {loading && (
          <div className="bg-soft-gray rounded-xl p-8 border border-titanium mb-8">
            <div className="text-center text-gray-500">
              <BrainCircuit className="w-12 h-12 mx-auto mb-4 animate-pulse text-bright-blue" />
              <p className="font-helvetica">Loading AI predictions...</p>
            </div>
          </div>
        )}

        {error && (
          <div className="bg-red-50 rounded-xl p-6 border border-red-200 mb-8">
            <div className="flex items-center gap-3 text-red-700">
              <AlertOctagon className="w-6 h-6" />
              <p className="font-helvetica">{error}</p>
            </div>
          </div>
        )}

        {/* AI Prediction Card */}
        {!loading && !error && prediction && (
          <div className="bg-gradient-to-r from-soft-gray to-white rounded-xl p-6 border border-bright-blue shadow-md mb-8 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <BrainCircuit className="w-32 h-32 text-bright-blue" />
            </div>
            <div className="relative z-10">
              <div className="flex items-center gap-3 mb-4">
                <div className="p-2 bg-bright-blue rounded-lg">
                  <BrainCircuit className="w-6 h-6 text-white" />
                </div>
                <h2 className="font-coolvetica text-xl text-neutral-black">Agentic AI Surge Prediction</h2>
                <span className={`px-3 py-1 rounded-full text-sm font-bold ${
                  prediction.risk_level === 'High' || prediction.risk_level === 'Critical' 
                    ? 'bg-neon-orange text-white' 
                    : 'bg-green-500 text-white'
                }`}>
                  Risk Level: {prediction.risk_level}
                </span>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <p className="text-sm text-gray-500 font-helvetica mb-1">Predicted Impact Area</p>
                  <p className="text-lg font-coolvetica text-neutral-black">{prediction.predicted_surge_department}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-helvetica mb-1">Confidence Score</p>
                  <p className="text-lg font-coolvetica text-neutral-black">{(prediction.confidence_score * 100).toFixed(0)}%</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 font-helvetica mb-1">Reasoning</p>
                  <p className="text-sm font-helvetica text-neutral-black">{prediction.reasoning}</p>
                </div>
              </div>

              <div className="mt-4 p-4 bg-white/50 rounded-lg border border-titanium">
                <div className="flex items-start gap-2">
                  <AlertOctagon className="w-5 h-5 text-bright-blue mt-0.5" />
                  <div>
                    <p className="font-coolvetica text-neutral-black mb-1">AI Recommendation</p>
                    <p className="font-helvetica text-neutral-black">{prediction.recommendation}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Regional Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 mb-8">
          {regionalData.map((region) => (
            <div key={region.region} className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 bg-white rounded-lg shadow-sm">
                  <MapPin className={`w-6 h-6 ${region.occupancy > 90 ? 'text-neon-orange' : 'text-bright-blue'}`} />
                </div>
                <span className={`px-3 py-1 rounded-full font-coolvetica ${
                  region.occupancy > 90 
                    ? 'bg-neon-orange text-white' 
                    : 'bg-bright-blue text-white'
                }`}>
                  {region.occupancy}%
                </span>
              </div>
              
              <h3 className="font-coolvetica text-neutral-black mb-4">{region.region} Region</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="font-helvetica text-neutral-black opacity-70">Patients</span>
                  <span className="font-helvetica text-neutral-black">{region.patients}</span>
                </div>
                
                <div className="w-full bg-white rounded-full h-2 border border-titanium overflow-hidden">
                  <div 
                    className={`h-full ${region.occupancy > 90 ? 'bg-neon-orange' : 'bg-bright-blue'}`}
                    style={{ width: `${region.occupancy}%` }}
                  />
                </div>
                
                <div className="flex justify-between items-center">
                  <span className="font-helvetica text-neutral-black opacity-70">Total Beds</span>
                  <span className={`font-coolvetica ${region.occupancy > 90 ? 'text-neon-orange' : 'text-bright-blue'}`}>
                    {region.beds}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Occupancy Comparison */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-coolvetica text-neutral-black">Regional Occupancy Comparison</h2>
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-bright-blue" />
              <span className="font-helvetica text-neutral-black opacity-70">Current Status</span>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={regionalData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#C4C5CF" opacity={0.3} />
              <XAxis dataKey="region" stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
              <YAxis stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #C4C5CF',
                  borderRadius: '8px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }} 
              />
              <Bar dataKey="patients" fill="#1673FF" radius={[8, 8, 0, 0]} name="Current Patients" />
              <Bar dataKey="beds" fill="#3BD2FF" radius={[8, 8, 0, 0]} name="Total Beds" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Admission Trends */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-coolvetica text-neutral-black">6-Month Admission Trends by Region</h2>
            <TrendingUp className="w-5 h-5 text-bright-blue" />
          </div>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={admissionTrend}>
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
              <Line type="monotone" dataKey="north" stroke="#1673FF" strokeWidth={2} dot={{ r: 4 }} name="North" />
              <Line type="monotone" dataKey="south" stroke="#3BD2FF" strokeWidth={2} dot={{ r: 4 }} name="South" />
              <Line type="monotone" dataKey="east" stroke="#FF6B1A" strokeWidth={2} dot={{ r: 4 }} name="East" />
              <Line type="monotone" dataKey="west" stroke="#D44900" strokeWidth={2} dot={{ r: 4 }} name="West" />
              <Line type="monotone" dataKey="central" stroke="#C4C5CF" strokeWidth={2} dot={{ r: 4 }} name="Central" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Regional Statistics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Users className="w-6 h-6 text-neon-orange" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Total Network Patients</h3>
            </div>
            <p className="font-coolvetica text-neon-orange mb-2">1,678</p>
            <p className="font-helvetica text-neutral-black opacity-70">Across all regions</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Activity className="w-6 h-6 text-bright-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Network Avg Occupancy</h3>
            </div>
            <p className="font-coolvetica text-bright-blue mb-2">83.4%</p>
            <p className="font-helvetica text-neutral-black opacity-70">+2.3% from last month</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <MapPin className="w-6 h-6 text-aqua-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Total Facilities</h3>
            </div>
            <p className="font-coolvetica text-aqua-blue mb-2">5 Regions</p>
            <p className="font-helvetica text-neutral-black opacity-70">2,000 total beds</p>
          </div>
        </div>

        {/* Regional Performance Table */}
        <div className="mt-8 bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="p-6 border-b border-titanium bg-white">
            <h2 className="font-coolvetica text-neutral-black">Detailed Regional Performance</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white border-b border-titanium">
                <tr>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Region</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Current Patients</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Total Beds</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Occupancy Rate</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Trend</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Status</th>
                </tr>
              </thead>
              <tbody className="bg-soft-gray">
                {regionalData.map((region) => (
                  <tr key={region.region} className="border-b border-titanium last:border-0 hover:bg-white transition-colors">
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{region.region} Region</td>
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{region.patients}</td>
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{region.beds}</td>
                    <td className="px-6 py-4 font-coolvetica text-bright-blue">{region.occupancy}%</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-bright-blue" />
                        <span className="font-helvetica text-bright-blue">+5%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full font-coolvetica ${
                        region.occupancy > 90 
                          ? 'bg-neon-orange text-white' 
                          : 'bg-bright-blue text-white'
                      }`}>
                        {region.occupancy > 90 ? 'High' : 'Normal'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
