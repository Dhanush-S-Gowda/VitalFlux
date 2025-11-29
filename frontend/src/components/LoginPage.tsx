import { useState } from 'react';
import { Lock, Mail } from 'lucide-react';

interface LoginPageProps {
  onLogin: () => void;
}

export default function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onLogin();
  };

  return (
    <div className="min-h-screen bg-white flex items-center justify-center p-6" style={{
      background: 'linear-gradient(135deg, rgba(59, 210, 255, 0.05) 0%, rgba(255, 107, 26, 0.05) 100%)'
    }}>
      <div className="w-full max-w-md">
        <div className="bg-white rounded-2xl shadow-lg p-8 border border-titanium">
          <div className="text-center mb-8">
            <h1 className="font-playfair text-neutral-black mb-2">VitalFlux</h1>
            <p className="font-helvetica text-neutral-black opacity-70">Hospital Management System</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block font-helvetica text-neutral-black mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neon-orange" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  placeholder="doctor@hospital.com"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block font-helvetica text-neutral-black mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-neon-orange" />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 bg-white border border-titanium rounded-lg focus:outline-none focus:ring-2 focus:ring-bright-blue font-helvetica text-neutral-black"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="checkbox" className="w-4 h-4 accent-neon-orange" />
                <span className="font-helvetica text-neutral-black">Remember me</span>
              </label>
              <a href="#" className="font-helvetica text-bright-blue hover:text-aqua-blue transition-colors">
                Forgot password?
              </a>
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-lg text-white font-coolvetica gradient-orange hover:opacity-90 transition-opacity shadow-md"
            >
              Sign In
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="font-helvetica text-neutral-black opacity-70">
              Need help? <a href="#" className="text-bright-blue hover:text-aqua-blue transition-colors">Contact IT Support</a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
