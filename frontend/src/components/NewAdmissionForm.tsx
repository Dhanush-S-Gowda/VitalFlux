import { useState } from 'react';
import { User, Calendar, Phone, MapPin, FileText, Heart } from 'lucide-react';

export default function NewAdmissionForm() {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    dateOfBirth: '',
    gender: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    emergencyContact: '',
    emergencyPhone: '',
    department: '',
    admissionReason: '',
    insuranceProvider: '',
    insuranceNumber: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      // 1. Create Patient
      const patientRes = await fetch('http://localhost:8000/hospitals/1/patients/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          first_name: formData.firstName,
          last_name: formData.lastName,
          dob: formData.dateOfBirth,
          gender: formData.gender,
          phone: formData.phone,
          email: formData.email,
          address: formData.address,
          city: formData.city,
          state: formData.state,
          zip_code: formData.zipCode,
          emergency_contact_name: formData.emergencyContact,
          emergency_contact_phone: formData.emergencyPhone
        })
      });
      
      if (!patientRes.ok) throw new Error('Failed to create patient');
      const patientData = await patientRes.json();

      // 2. Create Admission
      // Note: Department ID is hardcoded to 1 for demo if not selected properly, 
      // or we need to fetch departments first. Assuming user enters ID or we map it.
      // For simplicity in this hackathon, we'll assume dept_id=1.
      const admissionRes = await fetch('http://localhost:8000/hospitals/1/admissions/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dept_id: 1, // TODO: Map from formData.department
          patient_id: patientData.id,
          reason: formData.admissionReason,
          diagnosis: "Pending Evaluation",
          admit_time: new Date().toISOString()
        })
      });

      if (!admissionRes.ok) throw new Error('Failed to create admission');

      alert('Patient admission submitted successfully!');
      // Reset form or redirect
    } catch (err) {
      console.error(err);
      alert('Error submitting admission');
    }
  };

  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">New Patient Admission</h1>
          <p className="font-helvetica text-neutral-black opacity-70">Complete patient information for hospital admission</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-soft-gray rounded-xl p-8 border border-titanium shadow-sm">
          {/* Personal Information */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white rounded-lg">
                <User className="w-5 h-5 text-neon-orange" />
              </div>
              <h2 className="font-coolvetica text-neutral-black">Personal Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-helvetica text-neutral-black mb-2">First Name *</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Last Name *</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Date of Birth *</label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Gender *</label>
                <select
                  value={formData.gender}
                  onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Phone Number *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                />
              </div>
            </div>
          </div>

          {/* Address Information */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white rounded-lg">
                <MapPin className="w-5 h-5 text-bright-blue" />
              </div>
              <h2 className="font-coolvetica text-neutral-black">Address Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="md:col-span-2">
                <label className="block font-helvetica text-neutral-black mb-2">Street Address *</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">City *</label>
                <input
                  type="text"
                  value={formData.city}
                  onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">State *</label>
                <input
                  type="text"
                  value={formData.state}
                  onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">ZIP Code *</label>
                <input
                  type="text"
                  value={formData.zipCode}
                  onChange={(e) => setFormData({ ...formData, zipCode: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>
            </div>
          </div>

          {/* Emergency Contact */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white rounded-lg">
                <Phone className="w-5 h-5 text-aqua-blue" />
              </div>
              <h2 className="font-coolvetica text-neutral-black">Emergency Contact</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Contact Name *</label>
                <input
                  type="text"
                  value={formData.emergencyContact}
                  onChange={(e) => setFormData({ ...formData, emergencyContact: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Contact Phone *</label>
                <input
                  type="tel"
                  value={formData.emergencyPhone}
                  onChange={(e) => setFormData({ ...formData, emergencyPhone: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                />
              </div>
            </div>
          </div>

          {/* Medical Information */}
          <div className="mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="p-2 bg-white rounded-lg">
                <Heart className="w-5 h-5 text-neon-orange" />
              </div>
              <h2 className="font-coolvetica text-neutral-black">Medical Information</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Department *</label>
                <select
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  required
                >
                  <option value="">Select department</option>
                  <option value="cardiology">Cardiology</option>
                  <option value="neurology">Neurology</option>
                  <option value="pediatrics">Pediatrics</option>
                  <option value="general">General Medicine</option>
                  <option value="icu">ICU</option>
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block font-helvetica text-neutral-black mb-2">Reason for Admission *</label>
                <textarea
                  value={formData.admissionReason}
                  onChange={(e) => setFormData({ ...formData, admissionReason: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  rows={4}
                  required
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Insurance Provider</label>
                <input
                  type="text"
                  value={formData.insuranceProvider}
                  onChange={(e) => setFormData({ ...formData, insuranceProvider: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                />
              </div>

              <div>
                <label className="block font-helvetica text-neutral-black mb-2">Insurance Number</label>
                <input
                  type="text"
                  value={formData.insuranceNumber}
                  onChange={(e) => setFormData({ ...formData, insuranceNumber: e.target.value })}
                  className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                />
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex gap-4 justify-end">
            <button
              type="button"
              className="px-6 py-3 bg-white border border-titanium rounded-lg font-coolvetica text-neutral-black hover:bg-soft-gray transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-3 gradient-orange text-white rounded-lg font-coolvetica hover:opacity-90 transition-opacity shadow-md"
            >
              Submit Admission
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
