import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useNavigate, useLocation, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import HospitalDashboard from './components/HospitalDashboard';
import DepartmentDashboard from './components/DepartmentDashboard';
import NewAdmissionForm from './components/NewAdmissionForm';
import PatientsManagement from './components/PatientsManagement';
import StaffManagement from './components/StaffManagement';
import InventoryManagement from './components/InventoryManagement';
import EnvironmentalData from './components/EnvironmentalData';
import RegionalData from './components/RegionalData';
import CityDashboard from './components/CityDashboard';
import AlertsCenter from './components/AlertsCenter';
import { Activity, AlertTriangle, Building2, FileText, Globe2, MapPin, Package, Users, Wind, UserCog } from 'lucide-react';

function AppContent() {
  const [isLoggedIn, setIsLoggedIn] = useState(() => {
    return localStorage.getItem('isLoggedIn') === 'true';
  });
  const [cityName, setCityName] = useState<string>('Detecting location...');
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isLoggedIn && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const { latitude, longitude } = position.coords;
          
          // Reverse geocoding using OpenStreetMap Nominatim API
          try {
            const response = await fetch(
              `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
            );
            const data = await response.json();
            
            // Extract city name from the address
            const city = data.address?.city || 
                        data.address?.town || 
                        data.address?.village || 
                        data.address?.state || 
                        'Unknown Location';
            setCityName(city);
          } catch (error) {
            console.error('Error fetching location:', error);
            setCityName('Location unavailable');
          }
        },
        (error) => {
          console.error('Geolocation error:', error);
          setCityName('Location unavailable');
        }
      );
    }
  }, [isLoggedIn]);

  const handleLogin = () => {
    setIsLoggedIn(true);
    localStorage.setItem('isLoggedIn', 'true');
    navigate('/hospital-dashboard');
  };

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const handleLogout = () => {
    setIsLoggedIn(false);
    localStorage.removeItem('isLoggedIn');
    navigate('/login');
  };

  if (!isLoggedIn) {
    return (
      <Routes>
        <Route path="*" element={<LoginPage onLogin={handleLogin} />} />
      </Routes>
    );
  }

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen bg-white flex">
      {/* Sidebar */}
      <aside className="w-64 bg-soft-gray border-r border-titanium flex flex-col fixed h-screen overflow-y-auto">
        <div className="p-6">
          <h1 className="font-playfair text-neutral-black">VitalFlux</h1>
        </div>
        
        <nav className="flex-1 px-3">
          <button
            onClick={() => navigate('/hospital-dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/hospital-dashboard') || isActive('/')
                ? 'bg-soft-gray text-neon-orange'
                : 'text-neutral-black hover:bg-soft-gray'
            }`}
          >
            <Activity className="w-5 h-5" />
            <span className="font-helvetica">Hospital Dashboard</span>
          </button>
          
          <button
            onClick={() => navigate('/department-dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/department-dashboard')
                ? 'bg-soft-gray text-neon-orange'
                : 'text-neutral-black hover:bg-soft-gray'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span className="font-helvetica">Departments</span>
          </button>
          
          <button
            onClick={() => navigate('/new-admission')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/new-admission')
                ? 'bg-soft-gray text-neon-orange'
                : 'text-neutral-black hover:bg-soft-gray'
            }`}
          >
            <FileText className="w-5 h-5" />
            <span className="font-helvetica">New Admission</span>
          </button>
          
          <button
            onClick={() => navigate('/patients')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/patients')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <Users className="w-5 h-5" />
            <span className="font-helvetica">Patients</span>
          </button>

          <button
            onClick={() => navigate('/staff')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/staff')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <UserCog className="w-5 h-5" />
            <span className="font-helvetica">Staff</span>
          </button>

          <button
            onClick={() => navigate('/inventory')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/inventory')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <Package className="w-5 h-5" />
            <span className="font-helvetica">Inventory</span>
          </button>
          
          <button
            onClick={() => navigate('/environmental-data')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/environmental-data')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <Wind className="w-5 h-5" />
            <span className="font-helvetica">Environmental Data</span>
          </button>
          
          <button
            onClick={() => navigate('/regional-data')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/regional-data')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <Globe2 className="w-5 h-5" />
            <span className="font-helvetica">AI Analytics</span>
          </button>
          
          <button
            onClick={() => navigate('/city-dashboard')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/city-dashboard')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <Building2 className="w-5 h-5" />
            <span className="font-helvetica">City Dashboard</span>
          </button>
          
          <button
            onClick={() => navigate('/alerts')}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg mb-1 transition-colors ${
              isActive('/alerts')
                ? 'bg-white text-neon-orange'
                : 'text-neutral-black hover:bg-white/50'
            }`}
          >
            <AlertTriangle className="w-5 h-5" />
            <span className="font-helvetica">Alerts</span>
          </button>
        </nav>

        {/* Location Display */}
        <div className="px-3 py-4 border-t border-soft-gray">
          <div className="flex items-center gap-2 text-neutral-black opacity-70">
            <MapPin className="w-4 h-4" />
            <span className="font-helvetica text-sm">{cityName}</span>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 overflow-auto ml-64">
        <Routes>
          <Route path="/" element={<Navigate to="/hospital-dashboard" replace />} />
          <Route path="/hospital-dashboard" element={<HospitalDashboard />} />
          <Route path="/department-dashboard" element={<DepartmentDashboard />} />
          <Route path="/new-admission" element={<NewAdmissionForm />} />
          <Route path="/patients" element={<PatientsManagement />} />
          <Route path="/staff" element={<StaffManagement />} />
          <Route path="/inventory" element={<InventoryManagement />} />
          <Route path="/environmental-data" element={<EnvironmentalData />} />
          <Route path="/regional-data" element={<RegionalData />} />
          <Route path="/city-dashboard" element={<CityDashboard />} />
          <Route path="/alerts" element={<AlertsCenter />} />
          <Route path="*" element={<Navigate to="/hospital-dashboard" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}