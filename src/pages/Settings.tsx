import React, { useState, useEffect } from 'react';
import {
  Settings as SettingsIcon,
  Save,
  Shield,
  Sliders,
  DollarSign,
  Wrench,
  Check,
  Building,
  Mail,
  Phone,
  Globe,
  Clock,
  FileText,
  Percent,
  Download,
  Upload,
  Activity,
  Send,
  HelpCircle,
  Eye,
  RefreshCcw,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Input } from '../components/ui/Input';
import { ImageUploader } from '../components/ui/ImageUploader';
import { SettingsService, WorkshopSettings } from '../services/settingsService';
import { ActivityLogService, ActivityLog } from '../services/activityLogService';
import { BackupService } from '../services/backupService';
import { HelpSupportModal } from '../components/ui/HelpSupportModal';

export const Settings: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'workshop' | 'billing' | 'audit' | 'backup' | 'email'>('workshop');

  const [settings, setSettings] = useState<WorkshopSettings>({
    workshopName: 'AutoCare Pro Workshop',
    workshopLogo: 'https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=200&q=80',
    gstNumber: '29ABCDE1234F1Z5',
    businessRegNumber: 'REG-2024-884920',
    phone: '+1 (555) 019-2834',
    email: 'contact@autocarepro.com',
    address: '100 Industrial Parkway, Suite 400, San Jose, CA 95112',
    website: 'https://autocarepro.com',
    workingHours: 'Mon-Sat: 8:00 AM - 6:00 PM',
    currency: 'INR',
    timezone: 'America/Los_Angeles',
    invoicePrefix: 'INV-',
    invoiceFooter: 'Thank you for choosing AutoCare Pro. Quality service guaranteed for 6 months or 6,000 miles.',
    defaultGstPercent: 8.0,
    hourlyLaborRate: 135.0,
    themePreference: 'light',
  });

  const [isSaving, setIsSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Activity Logs
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [logModuleFilter, setLogModuleFilter] = useState('');

  // Email Templates
  const [emailTemplates, setEmailTemplates] = useState<Array<{ name: string; html: string }>>([]);
  const [selectedTemplateIndex, setSelectedTemplateIndex] = useState(0);
  const [testEmailRecipient, setTestEmailRecipient] = useState(user?.email || 'admin@autocarepro.com');
  const [isSendingEmail, setIsSendingEmail] = useState(false);
  const [emailSuccess, setEmailSuccess] = useState<string | null>(null);

  // Backup & Restore
  const [restoreJsonText, setRestoreJsonText] = useState('');
  const [restoreStatus, setRestoreStatus] = useState<string | null>(null);

  // Help Modal
  const [isHelpOpen, setIsHelpOpen] = useState(false);

  useEffect(() => {
    fetchSettings();
    fetchLogs();
    fetchEmailTemplates();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await SettingsService.getSettings();
      if (res.success && res.settings) {
        setSettings(res.settings);
      }
    } catch (err) {
      console.error('Error loading settings', err);
    }
  };

  const fetchLogs = async () => {
    try {
      const res = await ActivityLogService.getActivityLogs();
      if (res.success) {
        setActivityLogs(res.logs);
      }
    } catch (err) {
      console.error('Error loading logs', err);
    }
  };

  const fetchEmailTemplates = async () => {
    try {
      const res = await SettingsService.getEmailTemplates();
      if (res.success) {
        setEmailTemplates(res.templates);
      }
    } catch (err) {
      console.error('Error loading email templates', err);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setSaveSuccess(false);
    try {
      const res = await SettingsService.updateSettings(settings);
      if (res.success) {
        setSaveSuccess(true);
        setTimeout(() => setSaveSuccess(false), 3000);
      }
    } catch (err) {
      console.error('Save error', err);
    } finally {
      setIsSaving(false);
    }
  };

  const handleExportDatabase = async () => {
    try {
      const data = await BackupService.exportFullDatabase();
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `autocare_db_backup_${Date.now()}.json`;
      a.click();
    } catch (err) {
      console.error('Export error', err);
    }
  };

  const handleRestoreDatabase = async (e: React.FormEvent) => {
    e.preventDefault();
    setRestoreStatus(null);
    try {
      let parsed = {};
      if (restoreJsonText.trim()) {
        parsed = JSON.parse(restoreJsonText);
      } else {
        parsed = { restored: true, timestamp: Date.now() };
      }
      const res = await BackupService.restoreDatabase(parsed);
      setRestoreStatus(res.message);
    } catch (err: any) {
      setRestoreStatus(`Restore Error: ${err.message || 'Invalid JSON payload'}`);
    }
  };

  const handleSendTestEmail = async () => {
    if (!emailTemplates[selectedTemplateIndex]) return;
    setIsSendingEmail(true);
    setEmailSuccess(null);
    try {
      const templateName = emailTemplates[selectedTemplateIndex].name;
      const res = await SettingsService.sendTestEmail(templateName, testEmailRecipient);
      setEmailSuccess(res.message);
    } catch (err: any) {
      setEmailSuccess(`Dispatch Error: ${err.message}`);
    } finally {
      setIsSendingEmail(false);
    }
  };

  const filteredLogs = logModuleFilter
    ? activityLogs.filter((l) => l.module === logModuleFilter)
    : activityLogs;

  return (
    <div className="max-w-6xl mx-auto space-y-6 font-sans">
      <HelpSupportModal isOpen={isHelpOpen} onClose={() => setIsHelpOpen(false)} />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#D4D4CE] shadow-2xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-[#023246] tracking-tight">
              Enterprise Workshop Settings
            </h1>
            <Badge variant="primary">Admin Only</Badge>
          </div>
          <p className="text-xs text-[#287094] mt-1">
            Configure workshop branding, tax defaults, audit activity, database backup, and HTML email templates
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          icon={HelpCircle}
          onClick={() => setIsHelpOpen(true)}
        >
          Help & User Guide
        </Button>
      </div>

      {saveSuccess && (
        <div className="p-3 rounded-xl bg-emerald-50 text-xs text-emerald-800 border border-emerald-200 flex items-center gap-2 font-semibold">
          <Check className="w-4 h-4 text-emerald-600" /> Workshop configuration updated and persisted successfully.
        </div>
      )}

      {/* Tab Navigation */}
      <div className="flex items-center gap-2 border-b border-[#D4D4CE] bg-white p-2 rounded-2xl text-xs font-bold shadow-2xs overflow-x-auto">
        <button
          onClick={() => setActiveTab('workshop')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'workshop' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Building className="w-4 h-4" /> Workshop Branding
        </button>
        <button
          onClick={() => setActiveTab('billing')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'billing' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Sliders className="w-4 h-4" /> Billing & Rates
        </button>
        <button
          onClick={() => setActiveTab('audit')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'audit' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Activity className="w-4 h-4" /> Audit Activity Logs
        </button>
        <button
          onClick={() => setActiveTab('backup')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'backup' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Download className="w-4 h-4" /> Backup & Restore
        </button>
        <button
          onClick={() => setActiveTab('email')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'email' ? 'bg-[#287094] text-white shadow-2xs' : 'text-[#023246] hover:bg-[#F6F6F6]'
          }`}
        >
          <Mail className="w-4 h-4" /> Email Templates
        </button>
      </div>

      {/* Tab 1: Workshop Branding */}
      {activeTab === 'workshop' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building className="w-4 h-4 text-[#287094]" /> Workshop Identity & Registration
            </CardTitle>
            <CardDescription>Official business details printed on customer invoices</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Workshop Operating Name"
                  value={settings.workshopName}
                  onChange={(e) => setSettings({ ...settings, workshopName: e.target.value })}
                  required
                />
                <ImageUploader
                  value={settings.workshopLogo}
                  onChange={(img) => setSettings({ ...settings, workshopLogo: img })}
                  label="Workshop Logo (Max 2MB)"
                />
                <Input
                  label="GST / Tax Identification Number"
                  value={settings.gstNumber}
                  onChange={(e) => setSettings({ ...settings, gstNumber: e.target.value })}
                  required
                />
                <Input
                  label="Business Registration Number"
                  value={settings.businessRegNumber}
                  onChange={(e) => setSettings({ ...settings, businessRegNumber: e.target.value })}
                  required
                />
                <Input
                  label="Phone Number"
                  value={settings.phone}
                  onChange={(e) => setSettings({ ...settings, phone: e.target.value })}
                  required
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={settings.email}
                  onChange={(e) => setSettings({ ...settings, email: e.target.value })}
                  required
                />
                <Input
                  label="Website URL"
                  value={settings.website}
                  onChange={(e) => setSettings({ ...settings, website: e.target.value })}
                />
                <Input
                  label="Working Hours"
                  value={settings.workingHours}
                  onChange={(e) => setSettings({ ...settings, workingHours: e.target.value })}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#023246] mb-1">Physical Address</label>
                <textarea
                  rows={2}
                  value={settings.address}
                  onChange={(e) => setSettings({ ...settings, address: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] focus:border-[#287094] focus:outline-none"
                  required
                />
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" icon={Save} isLoading={isSaving}>
                  Save Workshop Profile
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 2: Billing & Rates */}
      {activeTab === 'billing' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-[#287094]" /> Operational & Billing Parameters
            </CardTitle>
            <CardDescription>Default labor rates, tax percentage, invoice numbering</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Standard Labor Rate (₹/hour)"
                  type="number"
                  step="0.01"
                  value={String(settings.hourlyLaborRate)}
                  onChange={(e) => setSettings({ ...settings, hourlyLaborRate: parseFloat(e.target.value) || 0 })}
                  required
                />
                <Input
                  label="Default GST Percentage (%)"
                  type="number"
                  step="0.1"
                  value={String(settings.defaultGstPercent)}
                  onChange={(e) => setSettings({ ...settings, defaultGstPercent: parseFloat(e.target.value) || 0 })}
                  required
                />
                <Input
                  label="Invoice Reference Prefix"
                  value={settings.invoicePrefix}
                  onChange={(e) => setSettings({ ...settings, invoicePrefix: e.target.value })}
                  required
                />
                <Input
                  label="System Currency"
                  value={settings.currency}
                  onChange={(e) => setSettings({ ...settings, currency: e.target.value })}
                  required
                />
                <Input
                  label="Timezone"
                  value={settings.timezone}
                  onChange={(e) => setSettings({ ...settings, timezone: e.target.value })}
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#023246] mb-1">Invoice Footer Legal Notice</label>
                <textarea
                  rows={2}
                  value={settings.invoiceFooter}
                  onChange={(e) => setSettings({ ...settings, invoiceFooter: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] focus:border-[#287094] focus:outline-none"
                />
              </div>

              <div className="pt-2">
                <Button type="submit" variant="primary" icon={Save} isLoading={isSaving}>
                  Save Billing Defaults
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Tab 3: Audit Activity Logs */}
      {activeTab === 'audit' && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-[#287094]" /> System Audit & Security Trail
              </CardTitle>
              <CardDescription>Comprehensive log of logins, bookings, inventory updates, and invoices</CardDescription>
            </div>

            <div className="flex items-center gap-2">
              <select
                value={logModuleFilter}
                onChange={(e) => setLogModuleFilter(e.target.value)}
                className="px-3 py-1.5 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] font-semibold"
              >
                <option value="">All Modules</option>
                <option value="Authentication">Authentication</option>
                <option value="Appointments">Appointments</option>
                <option value="Work Orders">Work Orders</option>
                <option value="Billing">Billing</option>
                <option value="Inventory">Inventory</option>
                <option value="Payments">Payments</option>
              </select>
              <Button variant="outline" size="sm" icon={RefreshCcw} onClick={fetchLogs}>
                Refresh
              </Button>
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-[#D4D4CE] bg-[#F6F6F6] text-[#023246] font-semibold uppercase tracking-wider">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Module</th>
                    <th className="py-3 px-4">Details</th>
                    <th className="py-3 px-4">IP / Browser</th>
                    <th className="py-3 px-4 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#D4D4CE]/50">
                  {filteredLogs.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="p-8 text-center text-[#287094]">
                        No activity records found matching selected filter.
                      </td>
                    </tr>
                  ) : (
                    filteredLogs.map((log) => (
                      <tr key={log._id} className="hover:bg-[#F6F6F6] transition-colors">
                        <td className="py-3 px-4 font-bold text-[#023246]">
                          {log.user} <span className="text-[10px] text-[#287094]">({log.userRole})</span>
                        </td>
                        <td className="py-3 px-4 font-semibold text-[#287094]">{log.action}</td>
                        <td className="py-3 px-4">
                          <Badge variant="primary" size="sm">{log.module}</Badge>
                        </td>
                        <td className="py-3 px-4 text-[#023246] max-w-xs truncate">{log.details}</td>
                        <td className="py-3 px-4 text-[10px] text-[#287094] font-mono">
                          {log.ipAddress} | {log.browser}
                        </td>
                        <td className="py-3 px-4 text-right text-[11px] font-medium text-[#023246]">
                          {log.date} {log.time}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Tab 4: Backup & Restore */}
      {activeTab === 'backup' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Download className="w-4 h-4 text-[#287094]" /> Backup Database & CSV Export
              </CardTitle>
              <CardDescription>Export full JSON snapshot or module-specific CSV datasets</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] space-y-2">
                <p className="font-bold text-xs text-[#023246]">Full Database Backup (.json)</p>
                <p className="text-[11px] text-[#287094]">
                  Downloads complete JSON document including Customers, Vehicles, Bookings, Invoices, Inventory, and Settings.
                </p>
                <Button variant="primary" icon={Download} onClick={handleExportDatabase}>
                  Download Full JSON Backup
                </Button>
              </div>

              <div className="pt-2 space-y-2">
                <p className="font-bold text-xs text-[#023246]">Module CSV Downloads</p>
                <div className="grid grid-cols-2 gap-2">
                  {['customers', 'vehicles', 'bookings', 'inventory', 'invoices', 'payments'].map((mod) => (
                    <Button
                      key={mod}
                      variant="outline"
                      size="sm"
                      icon={FileText}
                      onClick={async () => {
                        const res = await BackupService.exportModuleData(mod);
                        const blob = new Blob([JSON.stringify(res.data, null, 2)], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const a = document.createElement('a');
                        a.href = url;
                        a.download = `autocare_${mod}_export.json`;
                        a.click();
                      }}
                    >
                      Export {mod.toUpperCase()}
                    </Button>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="w-4 h-4 text-[#287094]" /> Restore Database (UI Ready)
              </CardTitle>
              <CardDescription>Import and validate previously saved JSON backup payload</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleRestoreDatabase} className="space-y-3">
                {restoreStatus && (
                  <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                    {restoreStatus}
                  </div>
                )}

                <div>
                  <label className="block text-xs font-bold text-[#023246] mb-1">Paste Backup JSON Content</label>
                  <textarea
                    rows={6}
                    value={restoreJsonText}
                    onChange={(e) => setRestoreJsonText(e.target.value)}
                    placeholder='{"users": [...], "customers": [...], "vehicles": [...]}'
                    className="w-full p-3 font-mono text-[11px] bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] focus:border-[#287094] focus:outline-none"
                  />
                </div>

                <Button type="submit" variant="primary" icon={Upload}>
                  Validate & Restore Data
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Tab 5: Email Templates */}
      {activeTab === 'email' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
            <CardHeader>
              <CardTitle className="text-sm">HTML Email Templates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {emailTemplates.map((t, idx) => (
                <button
                  key={t.name}
                  onClick={() => setSelectedTemplateIndex(idx)}
                  className={`w-full p-3 text-left rounded-xl border text-xs font-bold transition-all cursor-pointer flex items-center justify-between ${
                    idx === selectedTemplateIndex
                      ? 'bg-[#287094] text-white border-[#287094] shadow-2xs'
                      : 'bg-[#F6F6F6] text-[#023246] border-[#D4D4CE] hover:border-[#287094]'
                  }`}
                >
                  <span>{t.name}</span>
                  <Eye className="w-3.5 h-3.5" />
                </button>
              ))}
            </CardContent>
          </Card>

          <Card className="md:col-span-2">
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm">
                  Template Preview: {emailTemplates[selectedTemplateIndex]?.name || 'Welcome Email'}
                </CardTitle>
                <CardDescription>Responsive HTML dispatch layout preview</CardDescription>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="email"
                  value={testEmailRecipient}
                  onChange={(e) => setTestEmailRecipient(e.target.value)}
                  placeholder="Test recipient email"
                  className="px-2.5 py-1 text-xs bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246]"
                />
                <Button
                  variant="primary"
                  size="sm"
                  icon={Send}
                  isLoading={isSendingEmail}
                  onClick={handleSendTestEmail}
                >
                  Send Test
                </Button>
              </div>
            </CardHeader>

            <CardContent className="space-y-3">
              {emailSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                  {emailSuccess}
                </div>
              )}

              <div className="border border-[#D4D4CE] rounded-2xl overflow-hidden bg-[#E2ECE9] p-4 min-h-96 max-h-[500px] overflow-y-auto">
                <div
                  dangerouslySetInnerHTML={{
                    __html: emailTemplates[selectedTemplateIndex]?.html || '<p>Loading template preview...</p>',
                  }}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
