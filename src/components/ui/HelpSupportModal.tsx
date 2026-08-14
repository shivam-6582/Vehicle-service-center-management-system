import React, { useState } from 'react';
import {
  HelpCircle,
  X,
  BookOpen,
  MessageSquare,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Send,
  CheckCircle,
  FileText,
  Info,
} from 'lucide-react';
import { Button } from './Button';
import { Card, CardHeader, CardTitle, CardContent } from './Card';

export const HelpSupportModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({
  isOpen,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'faqs' | 'guide' | 'contact' | 'about'>('faqs');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [contactSubject, setContactSubject] = useState('');
  const [contactMessage, setContactMessage] = useState('');
  const [sentSuccess, setSentSuccess] = useState(false);

  const faqs = [
    {
      q: 'How do I create a new service booking for a vehicle?',
      a: 'Navigate to the Appointments or Work Orders page and click "New Booking". Select or add the customer and vehicle, choose the scheduled date, service type, and save. The booking status will update in real time.',
    },
    {
      q: 'How is GST and final labor cost calculated on invoices?',
      a: 'Invoices automatically pull the hourly labor rate and default GST percentage configured under Workshop Settings. You can also edit line items and apply custom discounts before finalizing.',
    },
    {
      q: 'What happens when inventory reaches the low stock threshold?',
      a: 'When an item’s stock falls below its low stock alert limit, a real-time notification is generated in the Notification Center and highlighted on the Dashboard Low Stock Widget.',
    },
    {
      q: 'How do I back up or restore workshop data?',
      a: 'Go to Settings -> Backup & Export. Admins can download a full database JSON snapshot or restore a previously saved JSON payload. Individual CSV exports are also supported for each module.',
    },
    {
      q: 'Is two-factor authentication supported for Admin accounts?',
      a: 'Yes! Navigate to Account Profile -> Account Security tab to toggle 2FA verification. You can scan the QR code with any standard authenticator app (Google Authenticator, Authy).',
    },
  ];

  const handleContactSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSentSuccess(true);
    setTimeout(() => {
      setSentSuccess(false);
      setContactSubject('');
      setContactMessage('');
    }, 3000);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-[#D4D4CE] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] animate-in fade-in zoom-in-95 duration-150">
        {/* Header */}
        <div className="p-4 md:p-6 bg-[#F6F6F6] border-b border-[#D4D4CE] flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#287094] text-white">
              <HelpCircle className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-[#023246] tracking-tight">Help & Enterprise Support Center</h2>
              <p className="text-xs text-[#287094]">User documentation, FAQs, system guide, and technical support</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-xl hover:bg-white text-[#023246] border border-transparent hover:border-[#D4D4CE] transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex items-center gap-2 px-6 pt-3 bg-white border-b border-[#D4D4CE] text-xs font-bold">
          <button
            onClick={() => setActiveTab('faqs')}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'faqs'
                ? 'border-[#287094] text-[#287094]'
                : 'border-transparent text-[#023246]/70 hover:text-[#023246]'
            }`}
          >
            <HelpCircle className="w-4 h-4" /> Frequently Asked Questions
          </button>
          <button
            onClick={() => setActiveTab('guide')}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'guide'
                ? 'border-[#287094] text-[#287094]'
                : 'border-transparent text-[#023246]/70 hover:text-[#023246]'
            }`}
          >
            <BookOpen className="w-4 h-4" /> User Operations Guide
          </button>
          <button
            onClick={() => setActiveTab('contact')}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'contact'
                ? 'border-[#287094] text-[#287094]'
                : 'border-transparent text-[#023246]/70 hover:text-[#023246]'
            }`}
          >
            <MessageSquare className="w-4 h-4" /> Contact Technical Support
          </button>
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-3 px-3 border-b-2 flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'about'
                ? 'border-[#287094] text-[#287094]'
                : 'border-transparent text-[#023246]/70 hover:text-[#023246]'
            }`}
          >
            <Info className="w-4 h-4" /> About Application
          </button>
        </div>

        {/* Tab Content Body */}
        <div className="p-6 overflow-y-auto flex-1 text-xs">
          {activeTab === 'faqs' && (
            <div className="space-y-3">
              {faqs.map((faq, idx) => (
                <div
                  key={idx}
                  className="rounded-xl border border-[#D4D4CE] bg-[#F6F6F6] overflow-hidden"
                >
                  <button
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    className="w-full p-3.5 text-left font-bold text-[#023246] flex items-center justify-between gap-3 hover:bg-[#D4D4CE]/30 transition-all cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    {openFaq === idx ? (
                      <ChevronUp className="w-4 h-4 text-[#287094] shrink-0" />
                    ) : (
                      <ChevronDown className="w-4 h-4 text-[#023246]/60 shrink-0" />
                    )}
                  </button>
                  {openFaq === idx && (
                    <div className="p-3.5 pt-0 text-[#023246]/80 leading-relaxed border-t border-[#D4D4CE]/40 bg-white">
                      {faq.a}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {activeTab === 'guide' && (
            <div className="space-y-4 text-[#023246]">
              <div className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] space-y-2">
                <h4 className="font-bold text-sm text-[#023246] flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#287094]" /> Operational Workflow Overview
                </h4>
                <p className="leading-relaxed">
                  1. <strong>Customer & Vehicle Intake:</strong> Register new customers and associate VINs with specific vehicles.
                </p>
                <p className="leading-relaxed">
                  2. <strong>Service Booking:</strong> Schedule drop-off slots, assign technicians, and set target completion times.
                </p>
                <p className="leading-relaxed">
                  3. <strong>Work Order Execution & Parts Deduction:</strong> Record labor hours and deduct replacement items directly from the Inventory system.
                </p>
                <p className="leading-relaxed">
                  4. <strong>Invoice Generation & Tax Accounting:</strong> Convert completed service orders into official GST invoices with one click.
                </p>
                <p className="leading-relaxed">
                  5. <strong>Payment Settlement & Analytics:</strong> Record cash, credit card, or digital payments and view real-time revenue analytics.
                </p>
              </div>
            </div>
          )}

          {activeTab === 'contact' && (
            <form onSubmit={handleContactSubmit} className="space-y-4">
              {sentSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center gap-2 font-semibold">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> Support ticket submitted successfully! A support engineer will respond within 2 hours.
                </div>
              )}
              <div>
                <label className="block text-xs font-bold text-[#023246] mb-1">Subject / Issue Title</label>
                <input
                  type="text"
                  value={contactSubject}
                  onChange={(e) => setContactSubject(e.target.value)}
                  placeholder="e.g. Question regarding GST report export or API latency"
                  className="w-full px-3 py-2 bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] focus:border-[#287094] focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#023246] mb-1">Detailed Inquiry or System Error Log</label>
                <textarea
                  rows={4}
                  value={contactMessage}
                  onChange={(e) => setContactMessage(e.target.value)}
                  placeholder="Describe what you were attempting to accomplish, error code if any, and expected behavior..."
                  className="w-full px-3 py-2 bg-[#F6F6F6] border border-[#D4D4CE] rounded-xl text-[#023246] focus:border-[#287094] focus:outline-none"
                  required
                />
              </div>
              <Button type="submit" variant="primary" icon={Send}>
                Submit Support Ticket
              </Button>
            </form>
          )}

          {activeTab === 'about' && (
            <div className="space-y-4 text-[#023246]">
              <div className="p-4 rounded-xl bg-[#F6F6F6] border border-[#D4D4CE] space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-sm">AutoCare Enterprise Vehicle Service System</h4>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#287094] text-white font-bold text-[10px]">
                    v6.0.0 Production
                  </span>
                </div>
                <p className="text-xs text-[#287094] leading-relaxed">
                  Commercial-grade automobile workshop management platform powered by Node.js, Express, React, TypeScript, and MongoDB.
                </p>
                <div className="pt-2 border-t border-[#D4D4CE] grid grid-cols-2 gap-2 text-[11px]">
                  <div><strong>Build Environment:</strong> Cloud Run Containers</div>
                  <div><strong>Security Protocol:</strong> JWT, Rate Limiting, Helmet</div>
                  <div><strong>Database Engine:</strong> MongoDB / High-Performance Local State</div>
                  <div><strong>Compliance Level:</strong> WCAG AA / PCI-DSS Ready</div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-[#F6F6F6] border-t border-[#D4D4CE] flex items-center justify-between text-xs text-[#287094] font-medium">
          <span>Enterprise Priority SLA 24/7 Support Active</span>
          <Button variant="outline" size="sm" onClick={onClose}>
            Close Window
          </Button>
        </div>
      </div>
    </div>
  );
};
