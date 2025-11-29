import { Users, UserPlus, Search, Edit, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InsightBanner } from './InsightBanner';

interface Staff {
  id: number;
  first_name: string;
  last_name: string;
  role: string;
  department_id: number | null;
  is_active: boolean;
  shift_start: string | null;
  shift_end: string | null;
}

interface Department {
  id: number;
  name: string;
}

export default function StaffManagement() {
  const [staff, setStaff] = useState<Staff[]>([]);
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newStaff, setNewStaff] = useState({
    hospital_id: 1,
    first_name: '',
    last_name: '',
    role: 'Nurse',
    department_id: null as number | null,
    is_active: true,
    shift_start: '08:00',
    shift_end: '16:00'
  });

  useEffect(() => {
    fetchStaff();
    fetchDepartments();
  }, []);

  const fetchStaff = async () => {
    try {
      const response = await fetch('http://localhost:8000/hospitals/1/staff/');
      if (!response.ok) throw new Error('Failed to fetch staff');
      const data = await response.json();
      setStaff(data);
      setError(null);
    } catch (err) {
      console.error('Failed to fetch staff:', err);
      setError('Unable to load staff. Please ensure the backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await fetch('http://localhost:8000/hospitals/1/departments/');
      if (!response.ok) throw new Error('Failed to fetch departments');
      const data = await response.json();
      setDepartments(data);
    } catch (err) {
      console.error('Failed to fetch departments:', err);
    }
  };

  const addStaff = async () => {
    try {
      const response = await fetch('http://localhost:8000/hospitals/1/staff/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newStaff)
      });
      if (response.ok) {
        fetchStaff();
        setShowAddModal(false);
        setNewStaff({
          hospital_id: 1,
          first_name: '',
          last_name: '',
          role: 'Nurse',
          department_id: null,
          is_active: true,
          shift_start: '08:00',
          shift_end: '16:00'
        });
      }
    } catch (err) {
      console.error('Failed to add staff:', err);
    }
  };

  const filteredStaff = staff.filter(member => {
    const matchesSearch = 
      member.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.last_name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = roleFilter === 'all' || member.role === roleFilter;
    return matchesSearch && matchesRole;
  });

  const roleColors: { [key: string]: string } = {
    'Doctor': 'bg-bright-blue text-white',
    'Nurse': 'bg-aqua-blue text-white',
    'Admin': 'bg-neon-orange text-white',
    'Housekeeping': 'bg-gray-500 text-white',
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-8 flex items-center justify-center">
        <p className="font-helvetica text-neutral-black">Loading staff...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="font-playfair text-neutral-black mb-2">Staff Management</h1>
            <p className="font-helvetica text-neutral-black opacity-70">Manage hospital staff, doctors, nurses, and housekeeping</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica flex items-center gap-2 hover:bg-bright-blue/90 transition"
          >
            <UserPlus className="w-5 h-5" />
            Add Staff Member
          </button>
        </div>

        <InsightBanner
          endpoint="/hospitals/1/insights/staff"
          title="Clinical Workforce AI Insight"
          description="Utilization, burnout risks, and redeployment priorities"
        />

        {/* Stats Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          <div className="bg-soft-gray rounded-xl p-4 border border-titanium shadow-sm">
            <p className="font-helvetica text-neutral-black text-xs uppercase tracking-wide mb-1">Total Staff</p>
            <p className="font-coolvetica text-bright-blue text-xl">{staff.length}</p>
          </div>
          <div className="bg-soft-gray rounded-xl p-4 border border-titanium shadow-sm">
            <p className="font-helvetica text-neutral-black text-xs uppercase tracking-wide mb-1">Doctors</p>
            <p className="font-coolvetica text-bright-blue text-xl">
              {staff.filter(s => s.role === 'Doctor').length}
            </p>
          </div>
          <div className="bg-soft-gray rounded-xl p-4 border border-titanium shadow-sm">
            <p className="font-helvetica text-neutral-black text-xs uppercase tracking-wide mb-1">Nurses</p>
            <p className="font-coolvetica text-aqua-blue text-xl">
              {staff.filter(s => s.role === 'Nurse').length}
            </p>
          </div>
          <div className="bg-soft-gray rounded-xl p-4 border border-titanium shadow-sm">
            <p className="font-helvetica text-neutral-black text-xs uppercase tracking-wide mb-1">Admin</p>
            <p className="font-coolvetica text-neon-orange text-xl">
              {staff.filter(s => s.role === 'Admin').length}
            </p>
          </div>
          <div className="bg-soft-gray rounded-xl p-4 border border-titanium shadow-sm">
            <p className="font-helvetica text-neutral-black text-xs uppercase tracking-wide mb-1">Housekeeping</p>
            <p className="font-coolvetica text-neutral-black text-xl">
              {staff.filter(s => s.role === 'Housekeeping').length}
            </p>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neutral-black opacity-50" />
              <input
                type="text"
                placeholder="Search by name..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
              />
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
            >
              <option value="all">All Roles</option>
              <option value="Doctor">Doctor</option>
              <option value="Nurse">Nurse</option>
              <option value="Admin">Admin</option>
              <option value="Housekeeping">Housekeeping</option>
            </select>
          </div>
        </div>

        {/* Staff Table */}
        <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white border-b border-titanium">
                <tr>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">ID</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Name</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Role</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Department</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Shift</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Status</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredStaff.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center font-helvetica text-neutral-black opacity-70">
                      No staff members found
                    </td>
                  </tr>
                ) : (
                  filteredStaff.map(member => (
                    <tr key={member.id} className="border-b border-titanium hover:bg-white/50 transition">
                      <td className="px-6 py-4 font-helvetica text-neutral-black">{member.id}</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        {member.first_name} {member.last_name}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full font-coolvetica text-sm ${roleColors[member.role] || 'bg-gray-200'}`}>
                          {member.role}
                        </span>
                      </td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        {member.department_id ? departments.find(d => d.id === member.department_id)?.name : 'N/A'}
                      </td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">
                        {member.shift_start && member.shift_end ? `${member.shift_start} - ${member.shift_end}` : 'N/A'}
                      </td>
                      <td className="px-6 py-4">
                        {member.is_active ? (
                          <div className="flex items-center gap-2 text-green-600">
                            <CheckCircle className="w-4 h-4" />
                            <span className="font-helvetica">Active</span>
                          </div>
                        ) : (
                          <div className="flex items-center gap-2 text-gray-500">
                            <XCircle className="w-4 h-4" />
                            <span className="font-helvetica">Inactive</span>
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex gap-2">
                          <button className="p-2 hover:bg-aqua-blue/10 rounded-lg transition" title="Edit">
                            <Edit className="w-4 h-4 text-aqua-blue" />
                          </button>
                          <button className="p-2 hover:bg-neon-orange/10 rounded-lg transition" title="Delete">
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

        {/* Add Staff Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-md w-full">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-playfair text-neutral-black text-2xl">Add Staff Member</h2>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-neutral-black opacity-70 hover:opacity-100"
                >
                  ✕
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">First Name</label>
                  <input
                    type="text"
                    value={newStaff.first_name}
                    onChange={(e) => setNewStaff({ ...newStaff, first_name: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Last Name</label>
                  <input
                    type="text"
                    value={newStaff.last_name}
                    onChange={(e) => setNewStaff({ ...newStaff, last_name: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  />
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Role</label>
                  <select
                    value={newStaff.role}
                    onChange={(e) => setNewStaff({ ...newStaff, role: e.target.value })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  >
                    <option value="Doctor">Doctor</option>
                    <option value="Nurse">Nurse</option>
                    <option value="Admin">Admin</option>
                    <option value="Housekeeping">Housekeeping</option>
                  </select>
                </div>
                <div>
                  <label className="block font-coolvetica text-neutral-black mb-2">Department</label>
                  <select
                    value={newStaff.department_id || ''}
                    onChange={(e) => setNewStaff({ ...newStaff, department_id: e.target.value ? parseInt(e.target.value) : null })}
                    className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                  >
                    <option value="">No Department</option>
                    {departments.map(dept => (
                      <option key={dept.id} value={dept.id}>{dept.name}</option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-coolvetica text-neutral-black mb-2">Shift Start</label>
                    <input
                      type="time"
                      value={newStaff.shift_start || ''}
                      onChange={(e) => setNewStaff({ ...newStaff, shift_start: e.target.value })}
                      className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                    />
                  </div>
                  <div>
                    <label className="block font-coolvetica text-neutral-black mb-2">Shift End</label>
                    <input
                      type="time"
                      value={newStaff.shift_end || ''}
                      onChange={(e) => setNewStaff({ ...newStaff, shift_end: e.target.value })}
                      className="w-full px-4 py-2 border border-titanium rounded-lg font-helvetica focus:outline-none focus:border-bright-blue"
                    />
                  </div>
                </div>
                <button
                  onClick={addStaff}
                  className="w-full px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica hover:bg-bright-blue/90 transition"
                >
                  Add Staff Member
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
