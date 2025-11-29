import { Heart, Brain, Baby, Stethoscope, Activity, Users, Zap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { InsightBanner } from './InsightBanner';

const iconMap: any = {
  'Cardiology': Heart,
  'Neurology': Brain,
  'Pediatrics': Baby,
  'General Medicine': Stethoscope,
  'Emergency': Activity,
  'Pulmonology': Zap
};

export default function DepartmentDashboard() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [patients, setPatients] = useState<any[]>([]);

  useEffect(() => {
    // Fetch departments
    fetch('http://localhost:8000/hospitals/1/departments/')
      .then(res => res.json())
      .then(data => {
        const mapped = data.map((dept: any) => ({
          id: dept.id,
          name: dept.name,
          patients: Math.floor(Math.random() * dept.max_capacity * 0.8),
          capacity: dept.max_capacity,
          status: 'Normal',
          icon: iconMap[dept.name] || Stethoscope,
          color: 'bright-blue'
        }));
        setDepartments(mapped);
      })
      .catch(err => console.error(err));

    // Note: In real app, fetch admissions and patients separately
    setPatients([
      { id: 'P001', name: 'John Smith', department: 'Cardiology', condition: 'Stable', admissionDate: '2024-11-25', doctor: 'Dr. Sarah Johnson' },
      { id: 'P002', name: 'Emily Davis', department: 'Neurology', condition: 'Critical', admissionDate: '2024-11-27', doctor: 'Dr. Michael Chen' },
      { id: 'P003', name: 'Robert Wilson', department: 'Pediatrics', condition: 'Stable', admissionDate: '2024-11-26', doctor: 'Dr. Lisa Anderson' },
      { id: 'P004', name: 'Maria Garcia', department: 'ICU', condition: 'Critical', admissionDate: '2024-11-28', doctor: 'Dr. James Brown' },
      { id: 'P005', name: 'David Lee', department: 'General Medicine', condition: 'Improving', admissionDate: '2024-11-24', doctor: 'Dr. Patricia White' },
    ]);
  }, []);
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">Department Overview</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Monitor department capacity and patient distribution</p>
        </div>

        <InsightBanner
          endpoint="/hospitals/1/insights/departments"
          title="Operational AI Insight"
          description="Agent review of bottlenecks, surge probabilities, and safeguards"
        />

        {/* Department Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {departments.map((dept) => {
            const Icon = dept.icon;
            const occupancyRate = Math.round((dept.patients / dept.capacity) * 100);
            
            return (
              <div key={dept.id} className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className={`p-3 bg-white rounded-lg shadow-sm`}>
                    <Icon className={`w-6 h-6 text-${dept.color}`} />
                  </div>
                  <span className={`px-3 py-1 rounded-full font-coolvetica ${
                    dept.status === 'Critical' ? 'bg-neon-orange text-white' :
                    dept.status === 'High' ? 'bg-bright-blue text-white' :
                    'bg-white text-bright-blue border border-titanium'
                  }`}>
                    {dept.status}
                  </span>
                </div>
                
                <h3 className="font-coolvetica text-neutral-black mb-4">{dept.name}</h3>
                
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="font-helvetica text-neutral-black opacity-70">Patients</span>
                    <span className="font-helvetica text-neutral-black">{dept.patients}/{dept.capacity}</span>
                  </div>
                  
                  <div className="w-full bg-white rounded-full h-2 border border-titanium overflow-hidden">
                    <div 
                      className={`h-full ${occupancyRate > 90 ? 'bg-neon-orange' : 'bg-bright-blue'}`}
                      style={{ width: `${occupancyRate}%` }}
                    />
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span className="font-helvetica text-neutral-black opacity-70">Occupancy</span>
                    <span className={`font-coolvetica ${occupancyRate > 90 ? 'text-neon-orange' : 'text-bright-blue'}`}>
                      {occupancyRate}%
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Patients Table */}
        <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="p-6 border-b border-titanium bg-white">
            <div className="flex items-center justify-between">
              <h2 className="font-coolvetica text-neutral-black">Active Patients</h2>
              <div className="flex gap-3">
                <button className="px-4 py-2 bg-white border border-titanium rounded-lg font-coolvetica text-neutral-black hover:bg-soft-gray transition-colors">
                  Filter
                </button>
                <button className="px-4 py-2 gradient-orange text-white rounded-lg font-coolvetica hover:opacity-90 transition-opacity">
                  Export
                </button>
              </div>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-white border-b border-titanium">
                <tr>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Patient ID</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Name</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Department</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Condition</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Admission Date</th>
                  <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Attending Doctor</th>
                </tr>
              </thead>
              <tbody className="bg-soft-gray">
                {patients.map((patient) => (
                  <tr key={patient.id} className="border-b border-titanium last:border-0 hover:bg-white transition-colors">
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{patient.id}</td>
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{patient.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-3 py-1 bg-white rounded-full font-helvetica text-bright-blue border border-titanium">
                        {patient.department}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full font-coolvetica ${
                        patient.condition === 'Critical' ? 'bg-neon-orange text-white' :
                        patient.condition === 'Improving' ? 'bg-bright-blue text-white' :
                        'bg-white text-bright-blue border border-titanium'
                      }`}>
                        {patient.condition}
                      </span>
                    </td>
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{patient.admissionDate}</td>
                    <td className="px-6 py-4 font-helvetica text-neutral-black">{patient.doctor}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Department Stats */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Users className="w-6 h-6 text-neon-orange" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Total Capacity</h3>
            </div>
            <p className="font-coolvetica text-neon-orange">280 Beds</p>
            <p className="font-helvetica text-neutral-black opacity-70 mt-2">Across all departments</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Activity className="w-6 h-6 text-bright-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Avg. Stay Duration</h3>
            </div>
            <p className="font-coolvetica text-bright-blue">4.5 Days</p>
            <p className="font-helvetica text-neutral-black opacity-70 mt-2">Current average</p>
          </div>

          <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm">
            <div className="flex items-center gap-3 mb-4">
              <div className="p-3 bg-white rounded-lg shadow-sm">
                <Heart className="w-6 h-6 text-aqua-blue" />
              </div>
              <h3 className="font-coolvetica text-neutral-black">Recovery Rate</h3>
            </div>
            <p className="font-coolvetica text-aqua-blue">94.2%</p>
            <p className="font-helvetica text-neutral-black opacity-70 mt-2">Last 30 days</p>
          </div>
        </div>
      </div>
    </div>
  );
}
