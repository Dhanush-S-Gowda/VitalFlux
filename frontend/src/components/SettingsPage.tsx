import {
  User,
  Bell,
  Shield,
  Database,
  Globe,
  Palette,
} from "lucide-react";

export default function SettingsPage() {
  return (
    <div className="min-h-screen bg-white p-8">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="font-playfair text-neutral-black mb-2">
            Settings
          </h1>
          <p className="font-helvetica text-neutral-black opacity-70">
            Manage hospital system configuration and preferences
          </p>
        </div>

        {/* Settings Sections */}
        <div className="space-y-6">
          {/* Profile Settings */}
          <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
            <div className="p-6 bg-white border-b border-titanium">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-soft-gray rounded-lg">
                  <User className="w-5 h-5 text-neon-orange" />
                </div>
                <h2 className="font-coolvetica text-neutral-black">
                  Profile Settings
                </h2>
              </div>
            </div>
            <div className="p-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Full Name
                  </label>
                  <input
                    type="text"
                    defaultValue="Dr. Sarah Johnson"
                    className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  />
                </div>
                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Email
                  </label>
                  <input
                    type="email"
                    defaultValue="sarah.johnson@hospital.com"
                    className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  />
                </div>
                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Department
                  </label>
                  <select className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black">
                    <option>Cardiology</option>
                    <option>Neurology</option>
                    <option>Pediatrics</option>
                    <option>ICU</option>
                  </select>
                </div>
                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Role
                  </label>
                  <input
                    type="text"
                    defaultValue="Senior Physician"
                    className="w-full px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  />
                </div>
              </div>
              <div className="mt-6 flex justify-end">
                <button className="px-6 py-3 gradient-orange text-white rounded-lg font-coolvetica hover:opacity-90 transition-opacity">
                  Save Changes
                </button>
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
            <div className="p-6 bg-white border-b border-titanium">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-soft-gray rounded-lg">
                  <Bell className="w-5 h-5 text-bright-blue" />
                </div>
                <h2 className="font-coolvetica text-neutral-black">
                  Notification Preferences
                </h2>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-titanium">
                  <div>
                    <h3 className="font-helvetica text-neutral-black mb-1">
                      Critical Alerts
                    </h3>
                    <p className="font-helvetica text-neutral-black opacity-70">
                      Receive notifications for critical system
                      alerts
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-titanium rounded-full peer peer-checked:bg-bright-blue transition-colors"></div>
                    <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-titanium">
                  <div>
                    <h3 className="font-helvetica text-neutral-black mb-1">
                      Patient Updates
                    </h3>
                    <p className="font-helvetica text-neutral-black opacity-70">
                      Get notified about patient status changes
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-titanium rounded-full peer peer-checked:bg-bright-blue transition-colors"></div>
                    <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-titanium">
                  <div>
                    <h3 className="font-helvetica text-neutral-black mb-1">
                      Department Alerts
                    </h3>
                    <p className="font-helvetica text-neutral-black opacity-70">
                      Notifications for your department
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-titanium rounded-full peer peer-checked:bg-bright-blue transition-colors"></div>
                    <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-titanium">
                  <div>
                    <h3 className="font-helvetica text-neutral-black mb-1">
                      Email Notifications
                    </h3>
                    <p className="font-helvetica text-neutral-black opacity-70">
                      Receive email summaries
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-titanium rounded-full peer peer-checked:bg-bright-blue transition-colors"></div>
                    <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Security Settings */}
          <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
            <div className="p-6 bg-white border-b border-titanium">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-soft-gray rounded-lg">
                  <Shield className="w-5 h-5 text-neon-orange" />
                </div>
                <h2 className="font-coolvetica text-neutral-black">
                  Security Settings
                </h2>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Change Password
                  </label>
                  <button className="px-6 py-3 bg-white border border-titanium rounded-lg font-coolvetica text-neutral-black hover:bg-soft-gray transition-colors">
                    Update Password
                  </button>
                </div>

                <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-titanium">
                  <div>
                    <h3 className="font-helvetica text-neutral-black mb-1">
                      Two-Factor Authentication
                    </h3>
                    <p className="font-helvetica text-neutral-black opacity-70">
                      Add an extra layer of security
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      defaultChecked
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-titanium rounded-full peer peer-checked:bg-bright-blue transition-colors"></div>
                    <div className="absolute left-1 top-1 bg-white w-4 h-4 rounded-full transition-transform peer-checked:translate-x-5"></div>
                  </label>
                </div>

                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Session Timeout
                  </label>
                  <select className="w-full md:w-64 px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black">
                    <option>15 minutes</option>
                    <option>30 minutes</option>
                    <option selected>1 hour</option>
                    <option>2 hours</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* System Settings */}
          <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
            <div className="p-6 bg-white border-b border-titanium">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-soft-gray rounded-lg">
                  <Database className="w-5 h-5 text-aqua-blue" />
                </div>
                <h2 className="font-coolvetica text-neutral-black">
                  System Preferences
                </h2>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-6">
                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Language
                  </label>
                  <select className="w-full md:w-64 px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black">
                    <option>English</option>
                    <option>Spanish</option>
                    <option>French</option>
                    <option>German</option>
                  </select>
                </div>

                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Time Zone
                  </label>
                  <select className="w-full md:w-64 px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black">
                    <option>UTC-8 (Pacific Time)</option>
                    <option>UTC-5 (Eastern Time)</option>
                    <option>UTC (GMT)</option>
                    <option>
                      UTC+1 (Central European Time)
                    </option>
                  </select>
                </div>

                <div>
                  <label className="block font-helvetica text-neutral-black mb-2">
                    Date Format
                  </label>
                  <select className="w-full md:w-64 px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black">
                    <option>MM/DD/YYYY</option>
                    <option>DD/MM/YYYY</option>
                    <option>YYYY-MM-DD</option>
                  </select>
                </div>
              </div>
            </div>
          </div>

          {/* Data Management */}
          <div className="bg-soft-gray rounded-xl border border-titanium shadow-sm overflow-hidden">
            <div className="p-6 bg-white border-b border-titanium">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-soft-gray rounded-lg">
                  <Globe className="w-5 h-5 text-bright-blue" />
                </div>
                <h2 className="font-coolvetica text-neutral-black">
                  Data Management
                </h2>
              </div>
            </div>
            <div className="p-6">
              <div className="space-y-4">
                <div className="p-4 bg-white rounded-lg border border-titanium">
                  <h3 className="font-helvetica text-neutral-black mb-2">
                    Export Data
                  </h3>
                  <p className="font-helvetica text-neutral-black opacity-70 mb-4">
                    Download your hospital data in various
                    formats
                  </p>
                  <div className="flex gap-3">
                    <button className="px-4 py-2 bg-white border border-titanium rounded-lg font-coolvetica text-neutral-black hover:bg-soft-gray transition-colors">
                      Export CSV
                    </button>
                    <button className="px-4 py-2 bg-white border border-titanium rounded-lg font-coolvetica text-neutral-black hover:bg-soft-gray transition-colors">
                      Export PDF
                    </button>
                  </div>
                </div>

                <div className="p-4 bg-white rounded-lg border border-titanium">
                  <h3 className="font-helvetica text-neutral-black mb-2">
                    Data Retention
                  </h3>
                  <p className="font-helvetica text-neutral-black opacity-70 mb-4">
                    Configure how long data is stored
                  </p>
                  <select className="w-full md:w-64 px-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black">
                    <option>6 months</option>
                    <option selected>1 year</option>
                    <option>2 years</option>
                    <option>5 years</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}