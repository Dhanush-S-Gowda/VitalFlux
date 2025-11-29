import { useState } from 'react';
import { User, Activity, FileText, Clock, Heart, Pill } from 'lucide-react';

export default function PatientDetail() {
  const [activeTab, setActiveTab] = useState('overview');

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">Patient Details</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Complete patient medical records and information</p>
        </div>

        {/* Patient Info Card */}
        <div className="bg-soft-gray rounded-xl p-6 border border-titanium shadow-sm mb-6">
          <div className="flex items-start justify-between">
            <div className="flex gap-6">
              <div className="w-20 h-20 bg-white rounded-xl flex items-center justify-center border border-titanium">
                <User className="w-10 h-10 text-neon-orange" />
              </div>
              
              <div>
                <h2 className="font-coolvetica text-neutral-black mb-2">John Smith</h2>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                  <div>
                    <p className="font-helvetica text-neutral-black opacity-70">Patient ID</p>
                    <p className="font-helvetica text-neutral-black">P001234</p>
                  </div>
                  <div>
                    <p className="font-helvetica text-neutral-black opacity-70">Age / Gender</p>
                    <p className="font-helvetica text-neutral-black">45 Years / Male</p>
                  </div>
                  <div>
                    <p className="font-helvetica text-neutral-black opacity-70">Blood Type</p>
                    <p className="font-helvetica text-neutral-black">O+</p>
                  </div>
                  <div>
                    <p className="font-helvetica text-neutral-black opacity-70">Department</p>
                    <p className="font-helvetica text-neutral-black">Cardiology</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <span className="px-4 py-2 bg-bright-blue text-white rounded-lg font-coolvetica">Stable</span>
              <span className="px-4 py-2 bg-white text-neon-orange border border-titanium rounded-lg font-coolvetica">Active</span>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
          <div className="flex border-b border-titanium bg-white">
            <button
              onClick={() => setActiveTab('overview')}
              className={`px-6 py-4 font-coolvetica transition-colors relative ${
                activeTab === 'overview'
                  ? 'text-bright-blue'
                  : 'text-neutral-black hover:bg-soft-gray'
              }`}
            >
              Overview
              {activeTab === 'overview' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-bright-blue" />
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('vitals')}
              className={`px-6 py-4 font-coolvetica transition-colors relative ${
                activeTab === 'vitals'
                  ? 'text-bright-blue'
                  : 'text-neutral-black hover:bg-soft-gray'
              }`}
            >
              Vital Signs
              {activeTab === 'vitals' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-bright-blue" />
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('medications')}
              className={`px-6 py-4 font-coolvetica transition-colors relative ${
                activeTab === 'medications'
                  ? 'text-bright-blue'
                  : 'text-neutral-black hover:bg-soft-gray'
              }`}
            >
              Medications
              {activeTab === 'medications' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-bright-blue" />
              )}
            </button>
            
            <button
              onClick={() => setActiveTab('history')}
              className={`px-6 py-4 font-coolvetica transition-colors relative ${
                activeTab === 'history'
                  ? 'text-bright-blue'
                  : 'text-neutral-black hover:bg-soft-gray'
              }`}
            >
              Medical History
              {activeTab === 'history' && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-bright-blue" />
              )}
            </button>
          </div>

          {/* Tab Content */}
          <div className="p-6">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-white rounded-lg p-5 border border-titanium">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-soft-gray rounded-lg">
                        <Activity className="w-5 h-5 text-neon-orange" />
                      </div>
                      <h3 className="font-coolvetica text-neutral-black">Current Status</h3>
                    </div>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="font-helvetica text-neutral-black opacity-70">Admission Date</span>
                        <span className="font-helvetica text-neutral-black">Nov 25, 2024</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-helvetica text-neutral-black opacity-70">Length of Stay</span>
                        <span className="font-helvetica text-neutral-black">3 Days</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-helvetica text-neutral-black opacity-70">Room Number</span>
                        <span className="font-helvetica text-neutral-black">304-B</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="font-helvetica text-neutral-black opacity-70">Attending Physician</span>
                        <span className="font-helvetica text-neutral-black">Dr. Sarah Johnson</span>
                      </div>
                    </div>
                  </div>

                  <div className="bg-white rounded-lg p-5 border border-titanium">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="p-2 bg-soft-gray rounded-lg">
                        <FileText className="w-5 h-5 text-bright-blue" />
                      </div>
                      <h3 className="font-coolvetica text-neutral-black">Diagnosis</h3>
                    </div>
                    <p className="font-helvetica text-neutral-black mb-3">Acute Myocardial Infarction</p>
                    <p className="font-helvetica text-neutral-black opacity-70">
                      Patient admitted with chest pain and shortness of breath. ECG showed ST-segment elevation. 
                      Currently stable on medication.
                    </p>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="p-2 bg-soft-gray rounded-lg">
                      <Clock className="w-5 h-5 text-aqua-blue" />
                    </div>
                    <h3 className="font-coolvetica text-neutral-black">Recent Activities</h3>
                  </div>
                  <div className="space-y-4">
                    <div className="flex gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="font-helvetica text-neutral-black">10:30</p>
                        <p className="font-helvetica text-neutral-black opacity-60">AM</p>
                      </div>
                      <div className="flex-1 pb-4 border-b border-titanium">
                        <p className="font-helvetica text-neutral-black">Medication administered</p>
                        <p className="font-helvetica text-neutral-black opacity-70">Aspirin 75mg</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="font-helvetica text-neutral-black">09:00</p>
                        <p className="font-helvetica text-neutral-black opacity-60">AM</p>
                      </div>
                      <div className="flex-1 pb-4 border-b border-titanium">
                        <p className="font-helvetica text-neutral-black">Vital signs recorded</p>
                        <p className="font-helvetica text-neutral-black opacity-70">All parameters normal</p>
                      </div>
                    </div>
                    <div className="flex gap-4">
                      <div className="text-center min-w-[60px]">
                        <p className="font-helvetica text-neutral-black">07:00</p>
                        <p className="font-helvetica text-neutral-black opacity-60">AM</p>
                      </div>
                      <div className="flex-1">
                        <p className="font-helvetica text-neutral-black">Doctor's round</p>
                        <p className="font-helvetica text-neutral-black opacity-70">Dr. Sarah Johnson</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'vitals' && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <Heart className="w-5 h-5 text-neon-orange" />
                    <h3 className="font-coolvetica text-neutral-black">Heart Rate</h3>
                  </div>
                  <p className="font-coolvetica text-neon-orange mb-1">72 bpm</p>
                  <p className="font-helvetica text-neutral-black opacity-70">Normal range</p>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <Activity className="w-5 h-5 text-bright-blue" />
                    <h3 className="font-coolvetica text-neutral-black">Blood Pressure</h3>
                  </div>
                  <p className="font-coolvetica text-bright-blue mb-1">120/80 mmHg</p>
                  <p className="font-helvetica text-neutral-black opacity-70">Normal</p>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <Activity className="w-5 h-5 text-aqua-blue" />
                    <h3 className="font-coolvetica text-neutral-black">Temperature</h3>
                  </div>
                  <p className="font-coolvetica text-aqua-blue mb-1">98.6°F</p>
                  <p className="font-helvetica text-neutral-black opacity-70">Normal</p>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <Activity className="w-5 h-5 text-bright-blue" />
                    <h3 className="font-coolvetica text-neutral-black">Oxygen Saturation</h3>
                  </div>
                  <p className="font-coolvetica text-bright-blue mb-1">98%</p>
                  <p className="font-helvetica text-neutral-black opacity-70">Normal</p>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <Activity className="w-5 h-5 text-neon-orange" />
                    <h3 className="font-coolvetica text-neutral-black">Respiratory Rate</h3>
                  </div>
                  <p className="font-coolvetica text-neon-orange mb-1">16 /min</p>
                  <p className="font-helvetica text-neutral-black opacity-70">Normal</p>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <div className="flex items-center gap-3 mb-4">
                    <Activity className="w-5 h-5 text-aqua-blue" />
                    <h3 className="font-coolvetica text-neutral-black">Blood Glucose</h3>
                  </div>
                  <p className="font-coolvetica text-aqua-blue mb-1">95 mg/dL</p>
                  <p className="font-helvetica text-neutral-black opacity-70">Normal</p>
                </div>
              </div>
            )}

            {activeTab === 'medications' && (
              <div className="bg-white rounded-lg border border-titanium overflow-hidden">
                <table className="w-full">
                  <thead className="bg-soft-gray border-b border-titanium">
                    <tr>
                      <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Medication</th>
                      <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Dosage</th>
                      <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Frequency</th>
                      <th className="px-6 py-4 text-left font-coolvetica text-neutral-black">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b border-titanium">
                      <td className="px-6 py-4 font-helvetica text-neutral-black">Aspirin</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">75mg</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">Once daily</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-bright-blue text-white rounded-full font-coolvetica">Active</span>
                      </td>
                    </tr>
                    <tr className="border-b border-titanium">
                      <td className="px-6 py-4 font-helvetica text-neutral-black">Lisinopril</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">10mg</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">Once daily</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-bright-blue text-white rounded-full font-coolvetica">Active</span>
                      </td>
                    </tr>
                    <tr>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">Atorvastatin</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">20mg</td>
                      <td className="px-6 py-4 font-helvetica text-neutral-black">Once daily (evening)</td>
                      <td className="px-6 py-4">
                        <span className="px-3 py-1 bg-bright-blue text-white rounded-full font-coolvetica">Active</span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            )}

            {activeTab === 'history' && (
              <div className="space-y-4">
                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <h3 className="font-coolvetica text-neutral-black mb-3">Previous Conditions</h3>
                  <ul className="space-y-2">
                    <li className="font-helvetica text-neutral-black flex items-center gap-2">
                      <span className="w-2 h-2 bg-neon-orange rounded-full" />
                      Hypertension (diagnosed 2018)
                    </li>
                    <li className="font-helvetica text-neutral-black flex items-center gap-2">
                      <span className="w-2 h-2 bg-bright-blue rounded-full" />
                      High Cholesterol (diagnosed 2020)
                    </li>
                  </ul>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <h3 className="font-coolvetica text-neutral-black mb-3">Allergies</h3>
                  <div className="flex flex-wrap gap-2">
                    <span className="px-3 py-1 bg-neon-orange text-white rounded-full font-helvetica">Penicillin</span>
                    <span className="px-3 py-1 bg-neon-orange text-white rounded-full font-helvetica">Peanuts</span>
                  </div>
                </div>

                <div className="bg-white rounded-lg p-5 border border-titanium">
                  <h3 className="font-coolvetica text-neutral-black mb-3">Previous Surgeries</h3>
                  <ul className="space-y-2">
                    <li className="font-helvetica text-neutral-black">Appendectomy (2015)</li>
                  </ul>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
