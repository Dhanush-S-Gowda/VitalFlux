import { Users, Search, Filter, Eye, Edit, Trash2, UserPlus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InsightBanner } from './InsightBanner';

interface Patient {
  id: number;
  first_name: string;
  last_name: string;
  dob: string;
  gender: string;
  phone: string;
  email: string;
  city: string;
  state: string;
  diagnosed_disease?: string;
  symptoms?: string;
}

export default function PatientsManagement() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [genderFilter, setGenderFilter] = useState('all');
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      const response = await fetch('http://localhost:8000/hospitals/1/patients/');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();
      setPatients(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch patients:', err);
      setError('Unable to load patients. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = 
      patient.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      patient.email?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesGender = genderFilter === 'all' || patient.gender === genderFilter;
    return matchesSearch && matchesGender;
  });

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <p className="font-helvetica text-neutral-black">Loading patients...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-white p-8">
        <div className="max-w-4xl mx-auto">
          <div className="bg-red-50 rounded-xl p-8 border border-red-200">
            <h2 className="font-coolvetica text-red-900 text-xl mb-2">Error Loading Patients</h2>
            <p className="font-helvetica text-red-700 mb-4">{error}</p>
            <button
              onClick={fetchPatients}
              className="px-4 py-2 bg-red-600 text-white rounded-lg font-coolvetica hover:bg-red-700"
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-playfair text-neutral-black mb-2">Patient Management</h1>
            <p className="font-helvetica text-neutral-black opacity-70">View and manage all patient records</p>
          </div>
          <button className="px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica flex items-center gap-2 hover:bg-bright-blue/90 transition">
            <UserPlus className="w-5 h-5" />
            Add New Patient
          </button>
        </div>

        <InsightBanner
          endpoint="/hospitals/1/insights/patients"
          title="Patient Flow AI Insight"
          description="Cohort imbalances, triage priorities, and proactive follow-ups"
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">Total Patients</h3>
            <p className="font-coolvetica text-bright-blue text-2xl">{patients.length}</p>
          </div>
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">Male</h3>
            <p className="font-coolvetica text-aqua-blue text-2xl">
              {patients.filter(p => p.gender === 'Male').length}
            </p>
          </div>
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">Female</h3>
            <p className="font-coolvetica text-neon-orange text-2xl">
              {patients.filter(p => p.gender === 'Female').length}
            </p>
          </div>
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <h3 className="font-coolvetica text-neutral-black mb-1">This Month</h3>
            <p className="font-coolvetica text-bright-blue text-2xl">+24</p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-black opacity-50" />
              <input
                type="text"
                placeholder="Search by name or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
              />
            </div>
            <div className="flex gap-2">
              <select
                value={genderFilter}
                onChange={(e) => setGenderFilter(e.target.value)}
                className="px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
              >
                <option value="all">All Genders</option>
                <option value="Male">Male</option>
                <option value="Female">Female</option>
                <option value="Other">Other</option>
              </select>
            </div>
          </div>
        </div>

        {/* Patients Table */}
        <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white border-b border-titanium">
                <tr>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">ID</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Name</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Gender</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">DOB</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Contact</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Location</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredPatients.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center font-helvetica text-neutral-black opacity-70">
                      No patients found
                    </td>
                  </tr>
                ) : (
                  filteredPatients.map(patient => (
                    <tr key={patient.id} className="border-b border-titanium hover:bg-white/50 transition">
                      <td className="px-6 py-4 font-helvetica text-neutral-black">{patient.id}</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        {patient.first_name} {patient.last_name}
                      </td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">{patient.gender}</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        {new Date(patient.dob).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        <div>{patient.phone}</div>
                        <div className="text-sm opacity-70">{patient.email}</div>
                      </td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        {patient.city}, {patient.state}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button
                            onClick={() => setSelectedPatient(patient)}
                            className="p-2 hover:bg-bright-blue/10 rounded-lg transition"
                            title="View Details"
                          >
                            <Eye className="w-4 h-4 text-bright-blue" />
                          </button>
                          <button
                            className="p-2 hover:bg-aqua-blue/10 rounded-lg transition"
                            title="Edit"
                          >
                            <Edit className="w-4 h-4 text-aqua-blue" />
                          </button>
                          <button
                            className="p-2 hover:bg-neon-orange/10 rounded-lg transition"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4 text-neon-orange" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Patient Detail Modal */}
        {selectedPatient && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair text-neutral-black text-2xl">Patient Details</h2>
                <button
                  onClick={() => setSelectedPatient(null)}
                  className="text-neutral-black opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Full Name</p>
                  <p className="font-helvetica text-neutral-black opacity-70">
                    {selectedPatient.first_name} {selectedPatient.last_name}
                  </p>
                </div>
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Gender</p>
                  <p className="font-helvetica text-neutral-black opacity-70">{selectedPatient.gender}</p>
                </div>
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Date of Birth</p>
                  <p className="font-helvetica text-neutral-black opacity-70">
                    {new Date(selectedPatient.dob).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Phone</p>
                  <p className="font-helvetica text-neutral-black opacity-70">{selectedPatient.phone}</p>
                </div>
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Email</p>
                  <p className="font-helvetica text-neutral-black opacity-70">{selectedPatient.email}</p>
                </div>
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Location</p>
                  <p className="font-helvetica text-neutral-black opacity-70">
                    { [selectedPatient.city, selectedPatient.state].filter(Boolean).join(', ') || 'Not recorded' }
                  </p>
                </div>
                <div>
                  <p className="font-coolvetica text-neutral-black mb-1">Diagnosed Condition</p>
                  <p className="font-helvetica text-neutral-black opacity-70">
                    {selectedPatient.diagnosed_disease || 'Not recorded'}
                  </p>
                </div>
                <div className="md:col-span-2">
                  <p className="font-coolvetica text-neutral-black mb-1">Reported Symptoms</p>
                  <p className="font-helvetica text-neutral-black opacity-70 whitespace-pre-line">
                    {selectedPatient.symptoms || 'Not recorded'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
