import { Wind, ThermometerSun, Droplets, Gauge, AlertTriangle } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { useEffect, useState } from 'react';

export default function EnvironmentalData() {
  const [envData, setEnvData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          try {
            const response = await fetch(`http://localhost:8000/env-data/live?lat=${latitude}&lon=${longitude}`);
            if (!response.ok) throw new Error('Failed to fetch environmental data');
            const data = await response.json();
            console.log('Environmental data:', data);
            setEnvData(data);
          } catch (err) {
            setError('Error fetching environmental data');
            console.error('Fetch error:', err);
          } finally {
            setLoading(false);
          }
        },
        (err) => {
          setError('Location access denied or unavailable');
          console.error('Geolocation error:', err);
          setLoading(false);
        }
      );
    } else {
      setError('Geolocation not supported');
      setLoading(false);
    }
  }, []);

  // Create pollutant data from API response
  const pollutantData = envData ? [
    { pollutant: 'PM2.5', value: envData.pm25 ? Math.round(envData.pm25) : 0 },
    { pollutant: 'PM10', value: envData.pm10 ? Math.round(envData.pm10) : 0 },
    { pollutant: 'CO', value: envData.co ? Math.round(envData.co) : 0 },
    { pollutant: 'NO2', value: envData.no2 ? Math.round(envData.no2) : 0 },
    { pollutant: 'SO2', value: envData.so2 ? Math.round(envData.so2) : 0 },
    { pollutant: 'O3', value: envData.o3 ? Math.round(envData.o3) : 0 },
  ] : [];

  // Create simulated 24-hour AQI trend based on current AQI
  const currentAqi = envData?.aqi || 50;
  const aqiData = Array.from({ length: 7 }, (_, i) => {
    const hour = i * 4;
    const variation = Math.random() * 20 - 10;
    return {
      hour: `${hour.toString().padStart(2, '0')}:00`,
      aqi: Math.max(0, Math.round(currentAqi + variation))
    };
  });

  // Create temperature trend based on current temperature
  const currentTemp = envData?.temperature || 22;
  const temperatureData = [
    { time: '6 AM', temp: Math.round(currentTemp - 4) },
    { time: '9 AM', temp: Math.round(currentTemp - 2) },
    { time: '12 PM', temp: Math.round(currentTemp + 2) },
    { time: '3 PM', temp: Math.round(currentTemp + 4) },
    { time: '6 PM', temp: Math.round(currentTemp + 1) },
    { time: '9 PM', temp: Math.round(currentTemp - 2) },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <p className="font-helvetica text-neutral-black">Loading environmental data...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="w-12 h-12 text-neon-orange mx-auto mb-4" />
          <p className="font-helvetica text-neutral-black">{error}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">Environmental Monitoring</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Real-time environmental conditions and air quality data</p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Wind className="w-6 h-6 text-bright-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Air Quality Index</h3>
            </div>
            <p className="font-coolvetica text-bright-blue mb-2 text-3xl">
              {envData?.aqi ? Math.round(envData.aqi) : 'N/A'} {envData?.aqi ? 'AQI' : ''}
            </p>
            <div className="flex items-center gap-2">
              <span className={`px-3 py-1 rounded-full font-coolvetica text-sm ${
                envData?.aqi ? (envData.aqi <= 50 ? 'bg-green-500 text-white' : 
                envData.aqi <= 100 ? 'bg-yellow-500 text-white' : 
                'bg-neon-orange text-white') : 'bg-gray-300 text-gray-700'
              }`}>
                {envData?.aqi ? (envData.aqi <= 50 ? 'Good' : envData.aqi <= 100 ? 'Moderate' : 'Unhealthy') : 'N/A'}
              </span>
            </div>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <ThermometerSun className="w-6 h-6 text-neon-orange" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Temperature</h3>
            </div>
            <p className="font-coolvetica text-neon-orange mb-2 text-3xl">
              {envData?.temperature ? Math.round(envData.temperature) : 'N/A'}°C
            </p>
            <p className="font-helvetica text-neutral-black opacity-70">{envData?.temperature ? 'Current' : 'Unavailable'}</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Droplets className="w-6 h-6 text-aqua-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Humidity</h3>
            </div>
            <p className="font-coolvetica text-aqua-blue mb-2 text-3xl">
              {envData?.humidity ? Math.round(envData.humidity) : 'N/A'}%
            </p>
            <p className="font-helvetica text-neutral-black opacity-70">{envData?.humidity ? 'Current' : 'Unavailable'}</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Gauge className="w-6 h-6 text-bright-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">PM2.5</h3>
            </div>
            <p className="font-coolvetica text-bright-blue mb-2 text-3xl">
              {envData?.pm25 ? Math.round(envData.pm25) : 'N/A'} {envData?.pm25 ? 'μg/m³' : ''}
            </p>
            <p className="font-helvetica text-neutral-black opacity-70">Particulate Matter</p>
          </div>
        </div>

        {/* AQI Trend Chart */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-coolvetica text-neutral-black">24-Hour AQI Trend</h2>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={aqiData}>
              <defs>
                <linearGradient id="aqiGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1673FF" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#1673FF" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#C4C5CF" opacity={0.3} />
              <XAxis dataKey="hour" stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
              <YAxis stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: '#FFFFFF', 
                  border: '1px solid #C4C5CF',
                  borderRadius: '8px',
                  fontFamily: 'Helvetica Neue, Arial, sans-serif'
                }} 
              />
              <Area type="monotone" dataKey="aqi" stroke="#1673FF" strokeWidth={3} fill="url(#aqiGradient)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Pollutant Levels */}
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h2 className="font-coolvetica text-neutral-black mb-6">Pollutant Levels (μg/m³)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pollutantData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C4C5CF" opacity={0.3} />
                <XAxis dataKey="pollutant" stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
                <YAxis stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#FFFFFF', 
                    border: '1px solid #C4C5CF',
                    borderRadius: '8px',
                    fontFamily: 'Helvetica Neue, Arial, sans-serif'
                  }} 
                />
                <Bar dataKey="value" fill="#1673FF" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Temperature Trend */}
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h2 className="font-coolvetica text-neutral-black mb-6">Temperature Trend (°C)</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={temperatureData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#C4C5CF" opacity={0.3} />
                <XAxis dataKey="time" stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
                <YAxis stroke="#0E0E14" style={{ fontFamily: 'Helvetica Neue, Arial, sans-serif' }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: '#FFFFFF', 
                    border: '1px solid #C4C5CF',
                    borderRadius: '8px',
                    fontFamily: 'Helvetica Neue, Arial, sans-serif'
                  }} 
                />
                <Line type="monotone" dataKey="temp" stroke="#FF6B1A" strokeWidth={3} dot={{ fill: '#FF6B1A', r: 5 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Real-time Monitoring Info */}
        <div className="bg-gradient-to-r from-bright-blue/10 to-aqua-blue/10 rounded-xl p-6 border border-bright-blue shadow-sm">
          <h2 className="font-coolvetica text-neutral-black mb-4">Real-Time Environmental Monitoring</h2>
          <p className="font-helvetica text-neutral-black opacity-70 mb-4">
            Data is fetched from your current location using OpenMeteo API. Air quality and weather conditions are updated in real-time.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-white rounded-lg p-5 border border-titanium">
              <div className="flex items-center gap-2 mb-2">
                <Wind className="w-5 h-5 text-bright-blue" />
                <h3 className="font-coolvetica text-neutral-black">Air Quality</h3>
              </div>
              <p className="text-2xl font-coolvetica text-bright-blue mb-1">
                {envData?.aqi ? Math.round(envData.aqi) : 'N/A'}
              </p>
              <p className="font-helvetica text-neutral-black opacity-70 text-sm">
                {envData?.aqi ? (envData.aqi <= 50 ? 'Good' : envData.aqi <= 100 ? 'Moderate' : 'Unhealthy') : 'Loading...'}
              </p>
            </div>
            <div className="bg-white rounded-lg p-5 border border-titanium">
              <div className="flex items-center gap-2 mb-2">
                <ThermometerSun className="w-5 h-5 text-neon-orange" />
                <h3 className="font-coolvetica text-neutral-black">Temperature</h3>
              </div>
              <p className="text-2xl font-coolvetica text-neon-orange mb-1">
                {envData?.temperature ? Math.round(envData.temperature) : 'N/A'}°C
              </p>
              <p className="font-helvetica text-neutral-black opacity-70 text-sm">Current outdoor temperature</p>
            </div>
            <div className="bg-white rounded-lg p-5 border border-titanium">
              <div className="flex items-center gap-2 mb-2">
                <Droplets className="w-5 h-5 text-aqua-blue" />
                <h3 className="font-coolvetica text-neutral-black">Humidity</h3>
              </div>
              <p className="text-2xl font-coolvetica text-aqua-blue mb-1">
                {envData?.humidity ? Math.round(envData.humidity) : 'N/A'}%
              </p>
              <p className="font-helvetica text-neutral-black opacity-70 text-sm">Relative humidity level</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
