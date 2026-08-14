import React, { useState } from 'react';
import {
  User,
  Shield,
  KeyRound,
  QrCode,
  Smartphone,
  Laptop,
  Globe,
  Trash2,
  CheckCircle,
  Car,
  Calendar,
  FileText,
  DollarSign,
  Camera,
  Save,
  Lock,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const isAdmin = user?.role === 'Admin';

  const [activeTab, setActiveTab] = useState<'info' | 'security' | 'sessions' | 'vehicles' | 'bookings' | 'invoices'>('info');

  // Form states
  const [name, setName] = useState(user?.name || 'Administrator');
  const [email, setEmail] = useState(user?.email || 'admin@autocarepro.com');
  const [phone, setPhone] = useState('+1 (555) 234-5678');
  const [avatarUrl, setAvatarUrl] = useState(
    'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80'
  );
  const [isSaved, setIsSaved] = useState(false);

  // Password state
  const [currentPass, setCurrentPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  const [passMsg, setPassMsg] = useState<string | null>(null);

  // 2FA state
  const [is2FAEnabled, setIs2FAEnabled] = useState(false);
  const [show2FAModal, setShow2FAModal] = useState(false);
  const [twoFactorCode, setTwoFactorCode] = useState('');
  const [twoFactorSuccess, setTwoFactorSuccess] = useState(false);

  // Sessions state
  const [sessions, setSessions] = useState([
    { id: 'SESS-01', device: 'Chrome on macOS (Current)', ip: '192.168.1.42', location: 'San Jose, CA', active: true, time: 'Just now' },
    { id: 'SESS-02', device: 'Safari on iPhone 15 Pro', ip: '172.56.21.109', location: 'San Francisco, CA', active: false, time: '3 hours ago' },
  ]);

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPass !== confirmPass) {
      setPassMsg('Error: New password and confirmation do not match.');
      return;
    }
    setPassMsg('Password updated successfully!');
    setCurrentPass('');
    setNewPass('');
    setConfirmPass('');
    setTimeout(() => setPassMsg(null), 3000);
  };

  const handleVerify2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (twoFactorCode.length === 6) {
      setIs2FAEnabled(true);
      setTwoFactorSuccess(true);
      setTimeout(() => {
        setShow2FAModal(false);
        setTwoFactorSuccess(false);
      }, 1500);
    }
  };

  const terminateSession = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 font-sans">
      {/* Top Banner */}
      <div className="bg-white p-6 rounded-2xl border border-[#D4D4CE] shadow-2xs flex flex-col sm:flex-row items-center gap-6">
        <div className="relative group">
          <img
            src={avatarUrl}
            alt="Profile Avatar"
            className="w-20 h-20 rounded-2xl object-cover border-2 border-[#287094] shadow-sm"
          />
          <label className="absolute bottom-0 right-0 p-1.5 rounded-xl bg-[#287094] text-white cursor-pointer shadow-md hover:bg-[#023246] transition-colors">
            <Camera className="w-3.5 h-3.5" />
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files[0]) {
                  const file = e.target.files[0];
                  if (file.size > 2 * 1024 * 1024) {
                    alert('Avatar image exceeds maximum size of 2MB.');
                    return;
                  }
                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setAvatarUrl(reader.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
            />
          </label>
        </div>

        <div className="flex-1 text-center sm:text-left">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <h1 className="text-xl font-bold text-[#023246] tracking-tight">{name}</h1>
            <Badge variant="primary">{user?.role}</Badge>
            {is2FAEnabled && <Badge variant="success">2FA Active</Badge>}
          </div>
          <p className="text-xs text-[#287094] mt-1">{email} • {phone}</p>
          <p className="text-[11px] text-[#023246]/60 mt-0.5">Account ID: USR-8092-2024</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-[#D4D4CE] bg-white p-2 rounded-2xl text-xs font-bold shadow-2xs overflow-x-auto">
        <button
          onClick={() => setActiveTab('info')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'info' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <User className="w-4 h-4" /> Personal Information
        </button>
        <button
          onClick={() => setActiveTab('security')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'security' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Shield className="w-4 h-4" /> Security & 2FA
        </button>
        <button
          onClick={() => setActiveTab('sessions')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'sessions' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Laptop className="w-4 h-4" /> Active Login Sessions
        </button>

        {!isAdmin && (
          <>
            <button
              onClick={() => setActiveTab('vehicles')}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'vehicles' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
              }`}
            >
              <Car className="w-4 h-4" /> Saved Vehicles
            </button>
            <button
              onClick={() => setActiveTab('bookings')}
              className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'bookings' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
              }`}
            >
              <Calendar className="w-4 h-4" /> Booking History
            </button>
          </>
        )}
      </div>

      {/* Tab 1: Info */}
      {activeTab === 'info' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Personal Information & Account Details</CardTitle>
            <CardDescription>Update your contact info and personal profile details</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveProfile} className="space-y-4">
              {isSaved && (
                <div className="p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 border border-emerald-200 flex items-center gap-2 font-semibold">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> Account details saved successfully.
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Input
                  label="Full Name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
                <Input
                  label="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  required
                />
                <Input
                  label="Role Access Level"
                  value={user?.role || 'Admin'}
                  disabled
                />
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" icon={Save}>
                  Save Profile Changes
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Security */}
      {activeTab === 'security' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <KeyRound className="w-4 h-4 text-[#287094]" /> Change Account Password
              </CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleChangePassword} className="space-y-3">
                {passMsg && (
                  <div
                    className={`p-3 rounded-xl text-xs font-semibold ${
                      passMsg.startsWith('Error')
                        ? 'bg-rose-50 text-rose-800 border border-rose-200'
                        : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    }`}
                  >
                    {passMsg}
                  </div>
                )}
                <Input
                  label="Current Password"
                  type="password"
                  value={currentPass}
                  onChange={(e) => setCurrentPass(e.target.value)}
                  required
                />
                <Input
                  label="New Password"
                  type="password"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  required
                />
                <Input
                  label="Confirm New Password"
                  type="password"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  required
                />
                <Button type="submit" variant="primary" icon={Lock}>
                  Update Password
                </Button>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm flex items-center gap-2">
                <QrCode className="w-4 h-4 text-[#287094]" /> Two-Step Verification (2FA)
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs text-[#023246]">Authenticator Protection</span>
                  <Badge variant={is2FAEnabled ? 'success' : 'warning'}>
                    {is2FAEnabled ? 'Enabled' : 'Disabled'}
                  </Badge>
                </div>
                <p className="text-[11px] text-[#287094]">
                  Require a 6-digit verification code from Google Authenticator or Authy on every sign-in attempt.
                </p>
                <Button
                  variant={is2FAEnabled ? 'danger' : 'primary'}
                  size="sm"
                  onClick={() => {
                    if (is2FAEnabled) {
                      setIs2FAEnabled(false);
                    } else {
                      setShow2FAModal(true);
                    }
                  }}
                >
                  {is2FAEnabled ? 'Disable 2FA' : 'Enable Two-Factor Authentication'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 3: Sessions */}
      {activeTab === 'sessions' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Laptop className="w-4 h-4 text-[#287094]" /> Manage Active Device Sessions
            </CardTitle>
            <CardDescription>Revoke access from unknown or old devices</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {sessions.map((sess) => (
              <div
                key={sess.id}
                className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-between"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-white border border-[#D4D4CE] text-[#287094]">
                    <Laptop className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-bold text-xs text-[#023246]">{sess.device}</p>
                      {sess.active && <Badge variant="success" size="sm">Current Session</Badge>}
                    </div>
                    <p className="text-[11px] text-[#287094] mt-0.5">
                      IP: {sess.ip} • Location: {sess.location} • {sess.time}
                    </p>
                  </div>
                </div>

                {!sess.active && (
                  <Button
                    variant="danger"
                    size="sm"
                    icon={Trash2}
                    onClick={() => terminateSession(sess.id)}
                  >
                    Revoke Session
                  </Button>
                )}
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Customer Specific Tabs */}
      {!isAdmin && activeTab === 'vehicles' && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <Car className="w-4 h-4 text-[#287094]" /> My Registered Garage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-between">
              <div>
                <p className="font-bold text-xs text-[#023246]">2023 Tesla Model 3 Long Range</p>
                <p className="text-[11px] text-[#287094]">VIN: 5YJ3E1EA8PF108921 • Plate: 8XYZ94</p>
              </div>
              <Badge variant="success" size="sm">Active</Badge>
            </div>
            <div className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] flex items-center justify-between">
              <div>
                <p className="font-bold text-xs text-[#023246]">2021 BMW M3 Competition</p>
                <p className="text-[11px] text-[#287094]">VIN: WBS43AY030FJ98212 • Plate: 7M3COMP</p>
              </div>
              <Badge variant="primary" size="sm">In Workshop</Badge>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 2FA Setup Modal */}
      {show2FAModal && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-white rounded-2xl border border-[#D4D4CE] p-6 space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#D4D4CE] pb-3">
              <h3 className="font-bold text-base text-[#023246]">Configure Authenticator App</h3>
              <button onClick={() => setShow2FAModal(false)} className="text-[#023246] hover:opacity-70 font-bold">✕</button>
            </div>

            {twoFactorSuccess ? (
              <div className="p-4 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold text-center space-y-1">
                <CheckCircle className="w-8 h-8 text-emerald-600 mx-auto mb-1" />
                <p>2FA Authenticator Protection Activated!</p>
              </div>
            ) : (
              <form onSubmit={handleVerify2FA} className="space-y-4">
                <div className="text-center space-y-2">
                  <div className="w-32 h-32 bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl mx-auto flex items-center justify-center">
                    <QrCode className="w-20 h-20 text-[#287094]" />
                  </div>
                  <p className="text-xs text-[#287094] font-medium">Scan QR code in Google Authenticator or enter secret key below:</p>
                  <p className="text-[11px] font-mono bg-[#F6F6F6] py-1 px-2 rounded-lg border border-[#D4D4CE] text-[#023246] font-bold">
                    K7X2 - 929P - M41L - 88QA
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#023246] mb-1">Enter 6-Digit Code</label>
                  <input
                    type="text"
                    maxLength={6}
                    value={twoFactorCode}
                    onChange={(e) => setTwoFactorCode(e.target.value)}
                    placeholder="123456"
                    className="w-full px-3 py-2 text-center tracking-widest text-base font-bold bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] focus:border-[#287094] focus:outline-none"
                    required
                  />
                </div>

                <div className="flex gap-2">
                  <Button type="button" variant="outline" fullWidth onClick={() => setShow2FAModal(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" variant="primary" fullWidth>
                    Verify & Enable
                  </Button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
