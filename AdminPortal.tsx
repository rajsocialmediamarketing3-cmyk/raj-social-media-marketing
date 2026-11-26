import { useCallback, useEffect, useState, type FormEvent } from 'react';
import {
  ArrowLeft,
  Check,
  Image as ImageIcon,
  Layers,
  Lock,
  LogOut,
  MessageSquare,
  Plus,
  Save,
  Settings,
  ShieldCheck,
  Sparkles,
  Trash2,
  Upload,
  Users,
  Video,
} from 'lucide-react';
import { CREATIVE_CATEGORIES, PORTFOLIO_CATEGORIES } from '../data/seedData';
import type {
  AdminFullState,
  AdminGrowthPlan,
  AuthStatus,
  CreativeItem,
  EnquiryStatus,
  OfficePhotoItem,
  PortfolioItem,
  ServiceItem,
  SiteSettings,
  TestimonialItem,
} from '../types/agency';
import { buildWhatsAppUrl } from '../utils/agency';
import { BrandLogo } from './BrandLogo';

interface AdminPortalProps {
  logoUrl: string;
  onExit: () => void;
  onContentUpdated: () => void;
}

type AdminTab =
  | 'enquiries'
  | 'creatives'
  | 'portfolio'
  | 'office'
  | 'services'
  | 'plans'
  | 'testimonials'
  | 'settings';

export function AdminPortal({ logoUrl, onExit, onContentUpdated }: AdminPortalProps) {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [passwordInput, setPasswordInput] = useState('');
  const [confirmPasswordInput, setConfirmPasswordInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLoading, setAuthLoading] = useState(false);

  const [adminState, setAdminState] = useState<AdminFullState | null>(null);
  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [saveBanner, setSaveBanner] = useState<string | null>(null);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);

  // New item forms
  const [newCreativeTitle, setNewCreativeTitle] = useState('');
  const [newCreativeCategory, setNewCreativeCategory] = useState<string>(CREATIVE_CATEGORIES[1]);
  const [newCreativeImageUrl, setNewCreativeImageUrl] = useState('');
  const [newCreativeCaption, setNewCreativeCaption] = useState('');

  const [newPortfolioTitle, setNewPortfolioTitle] = useState('');
  const [newPortfolioCategory, setNewPortfolioCategory] = useState<string>(PORTFOLIO_CATEGORIES[1]);
  const [newPortfolioMediaUrl, setNewPortfolioMediaUrl] = useState('');
  const [newPortfolioMediaType, setNewPortfolioMediaType] = useState<'image' | 'video'>('image');
  const [newPortfolioClientLabel, setNewPortfolioClientLabel] = useState('');
  const [newPortfolioSummary, setNewPortfolioSummary] = useState('');

  const [newPassword, setNewPassword] = useState('');

  const fetchAuthStatus = useCallback(async () => {
    try {
      const res = await fetch('/api/auth/status');
      const data = (await res.json()) as AuthStatus;
      setAuthStatus(data);
    } catch {
      setAuthError('Unable to reach server authentication status.');
    }
  }, []);

  const loadAdminState = useCallback(async (bearer: string) => {
    const res = await fetch('/api/admin/state', {
      headers: { Authorization: `Bearer ${bearer}` },
    });
    if (!res.ok) {
      if (res.status === 401) {
        setToken(null);
      }
      throw new Error('Failed to load owner dashboard data.');
    }
    const data = (await res.json()) as AdminFullState;
    setAdminState(data);
  }, []);

  useEffect(() => {
    fetchAuthStatus();
  }, [fetchAuthStatus]);

  useEffect(() => {
    if (token) {
      loadAdminState(token).catch((err) => {
        setErrorBanner(err instanceof Error ? err.message : 'Load error');
      });
    }
  }, [token, loadAdminState]);

  const notifySaved = (msg: string) => {
    setErrorBanner(null);
    setSaveBanner(msg);
    onContentUpdated();
    window.setTimeout(() => setSaveBanner(null), 3500);
  };

  const handleSetupSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passwordInput.length < 8) {
      setAuthError('Owner password must be at least 8 characters.');
      return;
    }
    if (passwordInput !== confirmPasswordInput) {
      setAuthError('Passwords do not match.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/setup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Could not claim owner password.');
        return;
      }
      setPasswordInput('');
      setConfirmPasswordInput('');
      setToken(data.token);
      await fetchAuthStatus();
    } catch {
      setAuthError('Network error during owner setup.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLoginSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passwordInput) {
      setAuthError('Please enter your owner password.');
      return;
    }

    setAuthLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: passwordInput }),
      });
      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Invalid owner credentials.');
        return;
      }
      setPasswordInput('');
      setToken(data.token);
    } catch {
      setAuthError('Network error during login.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleFileUpload = async (
    file: File,
    key: string,
    onSuccess: (url: string, mediaType: 'image' | 'video') => void
  ) => {
    if (!token) return;
    setUploadingKey(key);
    setErrorBanner(null);

    try {
      const formData = new FormData();
      formData.append('file', file);
      const res = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setErrorBanner(data.error || 'File upload failed.');
        return;
      }
      onSuccess(data.url, data.mediaType);
      notifySaved('Media uploaded successfully.');
    } catch {
      setErrorBanner('Network error while uploading media.');
    } finally {
      setUploadingKey(null);
    }
  };

  const saveEndpoint = async (endpoint: string, body: unknown, message: string) => {
    if (!token) return;
    setErrorBanner(null);
    const res = await fetch(endpoint, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(body),
    });
    const data = await res.json();
    if (!res.ok) {
      setErrorBanner(data.error || 'Failed to save changes.');
      return;
    }
    notifySaved(message);
  };

  const handleUpdateEnquiryStatus = async (id: string, status: EnquiryStatus) => {
    if (!token || !adminState) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setAdminState({
        ...adminState,
        enquiries: adminState.enquiries.map((e) => (e.id === id ? { ...e, status } : e)),
      });
      notifySaved('Enquiry status updated.');
    }
  };

  const handleDeleteEnquiry = async (id: string) => {
    if (!token || !adminState) return;
    const res = await fetch(`/api/admin/enquiries/${id}`, {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    });
    if (res.ok) {
      setAdminState({
        ...adminState,
        enquiries: adminState.enquiries.filter((e) => e.id !== id),
      });
      notifySaved('Enquiry deleted.');
    }
  };

  // Unauthenticated View (First-Run Claim or Owner Login)
  if (!token) {
    return (
      <div className="min-h-screen bg-[#070709] px-4 py-12 text-zinc-100">
        <div className="mx-auto max-w-md">
          <button
            type="button"
            onClick={onExit}
            className="mb-8 inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to RAJ Public Website</span>
          </button>

          <div className="rounded-2xl border border-white/15 bg-[#101116] p-8 shadow-[0_0_60px_rgba(139,92,246,0.18)]">
            <div className="flex flex-col items-center text-center">
              <BrandLogo logoUrl={logoUrl} size="lg" />
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-violet-400 uppercase">
                <ShieldCheck className="h-4 w-4" />
                <span>Private Owner Portal</span>
              </div>
              <h1 className="mt-2 font-display text-2xl font-bold text-white">
                {authStatus?.needsSetup ? 'Claim Owner Access' : 'Owner Sign In'}
              </h1>
              <p className="mt-2 text-xs leading-relaxed text-zinc-400">
                {authStatus?.needsSetup
                  ? 'Set your private owner password once to protect the RAJ Social Media Marketing dashboard.'
                  : 'Authorized access only. Public visitors and clients cannot register or view this portal.'}
              </p>
            </div>

            {authError && (
              <div
                role="alert"
                className="mt-6 rounded-xl border border-rose-500/40 bg-rose-500/10 p-3.5 text-xs text-rose-200"
              >
                {authError}
              </div>
            )}

            {authStatus === null ? (
              <p className="mt-6 text-center text-xs text-zinc-400">Checking security status...</p>
            ) : authStatus.needsSetup ? (
              <form onSubmit={handleSetupSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="owner-setup-password" className="block text-xs font-medium text-zinc-300">
                    Create Owner Password (min 8 chars)
                  </label>
                  <input
                    id="owner-setup-password"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter strong password"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="owner-setup-confirm" className="block text-xs font-medium text-zinc-300">
                    Confirm Owner Password
                  </label>
                  <input
                    id="owner-setup-confirm"
                    type="password"
                    value={confirmPasswordInput}
                    onChange={(e) => setConfirmPasswordInput(e.target.value)}
                    placeholder="Repeat password"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  <span>{authLoading ? 'Securing...' : 'Save Owner Password & Enter'}</span>
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="owner-login-password" className="block text-xs font-medium text-zinc-300">
                    Owner Password
                  </label>
                  <input
                    id="owner-login-password"
                    type="password"
                    value={passwordInput}
                    onChange={(e) => setPasswordInput(e.target.value)}
                    placeholder="Enter owner password"
                    className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#070709] px-4 py-3 text-sm text-white focus:border-violet-500 focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={authLoading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-5 py-3 text-sm font-semibold text-white disabled:opacity-60"
                >
                  <Lock className="h-4 w-4" />
                  <span>{authLoading ? 'Verifying...' : 'Unlock Owner Dashboard'}</span>
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (!adminState) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#070709] text-sm text-zinc-300">
        Loading RAJ Owner Workspace...
      </div>
    );
  }

  const tabs: Array<{ id: AdminTab; label: string; icon: typeof MessageSquare }> = [
    { id: 'enquiries', label: `Enquiries (${adminState.enquiries.length})`, icon: MessageSquare },
    { id: 'creatives', label: `Creatives (${adminState.creatives.length})`, icon: Sparkles },
    { id: 'portfolio', label: `Portfolio (${adminState.portfolio.length})`, icon: Video },
    { id: 'office', label: `Office Photos (${adminState.officePhotos.length})`, icon: ImageIcon },
    { id: 'services', label: `Services (${adminState.services.length})`, icon: Layers },
    { id: 'plans', label: 'Growth Plans & Pricing', icon: ShieldCheck },
    { id: 'testimonials', label: `Testimonials (${adminState.testimonials.length})`, icon: Users },
    { id: 'settings', label: 'Brand, Theme & Links', icon: Settings },
  ];

  const updateSettings = (patch: Partial<SiteSettings>) => {
    setAdminState({ ...adminState, settings: { ...adminState.settings, ...patch } });
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-30 border-b border-white/10 bg-[#0b0b10]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo logoUrl={adminState.settings.logoUrl} size="sm" />
            <div>
              <p className="font-display text-sm font-bold text-white">
                RAJ Owner Dashboard
              </p>
              <p className="text-[11px] text-zinc-400">
                Authenticated Agency CMS
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onExit}
              className="rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/10"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={() => {
                setToken(null);
                setAdminState(null);
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-300 hover:bg-rose-500/20"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {saveBanner && (
          <div
            role="status"
            className="mb-6 flex items-center gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-4 py-3 text-xs font-medium text-emerald-200"
          >
            <Check className="h-4 w-4 text-emerald-400" />
            <span>{saveBanner}</span>
          </div>
        )}

        {errorBanner && (
          <div
            role="alert"
            className="mb-6 rounded-xl border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-xs text-rose-200"
          >
            {errorBanner}
          </div>
        )}

        <div className="grid gap-8 lg:grid-cols-12">
          {/* Sidebar Navigation */}
          <aside className="lg:col-span-3">
            <nav aria-label="Owner dashboard sections" className="flex flex-wrap gap-2 lg:flex-col">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center gap-2.5 rounded-xl border px-3.5 py-2.5 text-left text-xs font-medium transition-colors ${
                      active
                        ? 'border-violet-500 bg-violet-600/20 text-white'
                        : 'border-white/10 bg-[#101116] text-zinc-400 hover:border-white/25 hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0 text-violet-400" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Main Editor Surface */}
          <main className="lg:col-span-9">
            {/* 1. ENQUIRIES TAB */}
            {activeTab === 'enquiries' && (
              <section className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                <h2 className="font-display text-xl font-bold text-white">Customer Enquiries</h2>
                <p className="mt-1 text-xs text-zinc-400">
                  Leads submitted through the public Contact &amp; Enquiry form appear here immediately.
                </p>

                {adminState.enquiries.length === 0 ? (
                  <div className="mt-6 rounded-xl border border-white/10 bg-[#070709] p-8 text-center text-xs text-zinc-400">
                    No customer enquiries yet. Submissions from the contact form will appear here.
                  </div>
                ) : (
                  <div className="mt-6 space-y-4">
                    {adminState.enquiries.map((enq) => (
                      <div
                        key={enq.id}
                        className="rounded-xl border border-white/10 bg-[#070709] p-4"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div>
                            <h3 className="font-display text-base font-semibold text-white">
                              {enq.customerName} — {enq.businessName}
                            </h3>
                            <p className="mt-0.5 font-mono text-xs text-sky-400">
                              {enq.mobileNumber} · {enq.requiredService}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <select
                              aria-label={`Status for ${enq.customerName}`}
                              value={enq.status}
                              onChange={(e) =>
                                handleUpdateEnquiryStatus(enq.id, e.target.value as EnquiryStatus)
                              }
                              className="rounded-lg border border-white/15 bg-[#101116] px-2.5 py-1 text-xs text-white"
                            >
                              <option value="new">New</option>
                              <option value="contacted">Contacted</option>
                              <option value="closed">Closed</option>
                            </select>
                            <a
                              href={buildWhatsAppUrl(
                                enq.mobileNumber,
                                `Hello ${enq.customerName}, thank you for contacting RAJ Social Media Marketing regarding ${enq.requiredService}.`
                              )}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-300"
                            >
                              WhatsApp Reply
                            </a>
                            <button
                              type="button"
                              onClick={() => handleDeleteEnquiry(enq.id)}
                              aria-label={`Delete enquiry from ${enq.customerName}`}
                              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-rose-500/30 text-rose-400 hover:bg-rose-500/20"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                        <p className="mt-3 text-sm text-zinc-300">{enq.message}</p>
                        <p className="mt-2 font-mono text-[11px] text-zinc-500">
                          Received: {new Date(enq.createdAt).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* 2. CREATIVES GALLERY TAB */}
            {activeTab === 'creatives' && (
              <section className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">
                        Add New Social Media Creative
                      </h2>
                      <p className="mt-1 text-xs text-zinc-400">
                        Upload artwork and assign one of the 16 gallery categories.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        saveEndpoint(
                          '/api/admin/creatives',
                          { creatives: adminState.creatives },
                          'Creative gallery saved.'
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save All Creatives</span>
                    </button>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Creative Title"
                      value={newCreativeTitle}
                      onChange={(e) => setNewCreativeTitle(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                    />
                    <select
                      value={newCreativeCategory}
                      onChange={(e) => setNewCreativeCategory(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                    >
                      {CREATIVE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Image URL or upload file ->"
                        value={newCreativeImageUrl}
                        onChange={(e) => setNewCreativeImageUrl(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-medium text-white hover:bg-white/10 shrink-0">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingKey === 'new-creative' ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(file, 'new-creative', (url) =>
                                setNewCreativeImageUrl(url)
                              );
                            }
                          }}
                        />
                      </label>
                    </div>
                    <input
                      type="text"
                      placeholder="Short Caption"
                      value={newCreativeCaption}
                      onChange={(e) => setNewCreativeCaption(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      if (!newCreativeTitle.trim() || !newCreativeImageUrl.trim()) {
                        setErrorBanner('Provide a title and upload/enter an image URL.');
                        return;
                      }
                      const item: CreativeItem = {
                        id: `crt-${Date.now()}`,
                        title: newCreativeTitle.trim(),
                        category: newCreativeCategory,
                        imageUrl: newCreativeImageUrl.trim(),
                        caption: newCreativeCaption.trim() || 'Custom agency marketing creative.',
                      };
                      const next = [item, ...adminState.creatives];
                      setAdminState({ ...adminState, creatives: next });
                      setNewCreativeTitle('');
                      setNewCreativeImageUrl('');
                      setNewCreativeCaption('');
                      saveEndpoint('/api/admin/creatives', { creatives: next }, 'Creative added.');
                    }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-violet-500/40 bg-violet-600/20 px-4 py-2 text-xs font-semibold text-white hover:bg-violet-600/35"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Creative to Gallery</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {adminState.creatives.map((item) => (
                    <div
                      key={item.id}
                      className="flex gap-4 rounded-xl border border-white/10 bg-[#101116] p-4"
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-24 w-20 shrink-0 rounded-lg object-cover bg-black"
                      />
                      <div className="min-w-0 flex-1 space-y-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              creatives: adminState.creatives.map((c) =>
                                c.id === item.id ? { ...c, title: e.target.value } : c
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#070709] px-2.5 py-1 text-xs font-semibold text-white"
                        />
                        <select
                          value={item.category}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              creatives: adminState.creatives.map((c) =>
                                c.id === item.id ? { ...c, category: e.target.value } : c
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#070709] px-2.5 py-1 text-xs text-zinc-300"
                        >
                          {CREATIVE_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                            <option key={c} value={c}>
                              {c}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center justify-between gap-2">
                          <label className="cursor-pointer text-[11px] text-sky-400 hover:underline">
                            Replace Image
                            <input
                              type="file"
                              accept="image/*"
                              className="sr-only"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  handleFileUpload(file, item.id, (url) => {
                                    const next = adminState.creatives.map((c) =>
                                      c.id === item.id ? { ...c, imageUrl: url } : c
                                    );
                                    setAdminState({ ...adminState, creatives: next });
                                    saveEndpoint('/api/admin/creatives', { creatives: next }, 'Creative image replaced.');
                                  });
                                }
                              }}
                            />
                          </label>
                          <button
                            type="button"
                            onClick={() => {
                              const next = adminState.creatives.filter((c) => c.id !== item.id);
                              setAdminState({ ...adminState, creatives: next });
                              saveEndpoint('/api/admin/creatives', { creatives: next }, 'Creative deleted.');
                            }}
                            className="text-[11px] text-rose-400 hover:text-rose-300"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 3. PORTFOLIO TAB */}
            {activeTab === 'portfolio' && (
              <section className="space-y-6">
                <div className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="font-display text-xl font-bold text-white">
                        Client Portfolio Projects (Images &amp; Videos)
                      </h2>
                      <p className="mt-1 text-xs text-zinc-400">
                        Upload images or MP4/WebM Reels to showcase client work.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        saveEndpoint(
                          '/api/admin/portfolio',
                          { portfolio: adminState.portfolio },
                          'Portfolio saved.'
                        )
                      }
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Portfolio</span>
                    </button>
                  </div>

                  <div className="mt-5 grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      placeholder="Project Title"
                      value={newPortfolioTitle}
                      onChange={(e) => setNewPortfolioTitle(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                    />
                    <select
                      value={newPortfolioCategory}
                      onChange={(e) => setNewPortfolioCategory(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                    >
                      {PORTFOLIO_CATEGORIES.filter((c) => c !== 'All').map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      placeholder="Client Name / Label"
                      value={newPortfolioClientLabel}
                      onChange={(e) => setNewPortfolioClientLabel(e.target.value)}
                      className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                    />
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        placeholder="Image/Video URL or Upload ->"
                        value={newPortfolioMediaUrl}
                        onChange={(e) => setNewPortfolioMediaUrl(e.target.value)}
                        className="w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                      />
                      <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2.5 text-xs font-medium text-white hover:bg-white/10 shrink-0">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{uploadingKey === 'new-portfolio' ? '...' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*,video/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(file, 'new-portfolio', (url, mediaType) => {
                                setNewPortfolioMediaUrl(url);
                                setNewPortfolioMediaType(mediaType);
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <textarea
                    rows={2}
                    placeholder="Project Summary"
                    value={newPortfolioSummary}
                    onChange={(e) => setNewPortfolioSummary(e.target.value)}
                    className="mt-4 w-full rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2.5 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newPortfolioTitle.trim() || !newPortfolioMediaUrl.trim()) {
                        setErrorBanner('Provide project title and media upload.');
                        return;
                      }
                      const item: PortfolioItem = {
                        id: `prt-${Date.now()}`,
                        title: newPortfolioTitle.trim(),
                        category: newPortfolioCategory,
                        clientLabel: newPortfolioClientLabel.trim() || 'Client Project · Nashik',
                        mediaType: newPortfolioMediaType,
                        mediaUrl: newPortfolioMediaUrl.trim(),
                        summary: newPortfolioSummary.trim() || 'Custom campaign deliverable.',
                        isTemplate: false,
                      };
                      const next = [item, ...adminState.portfolio];
                      setAdminState({ ...adminState, portfolio: next });
                      setNewPortfolioTitle('');
                      setNewPortfolioClientLabel('');
                      setNewPortfolioMediaUrl('');
                      setNewPortfolioSummary('');
                      saveEndpoint('/api/admin/portfolio', { portfolio: next }, 'Portfolio project added.');
                    }}
                    className="mt-4 inline-flex items-center gap-2 rounded-xl border border-sky-500/40 bg-sky-600/20 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-600/35"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Portfolio Project</span>
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  {adminState.portfolio.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-white/10 bg-[#101116] p-4 space-y-2.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={item.title}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              portfolio: adminState.portfolio.map((p) =>
                                p.id === item.id ? { ...p, title: e.target.value } : p
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#070709] px-2.5 py-1.5 text-xs font-semibold text-white"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            const next = adminState.portfolio.filter((p) => p.id !== item.id);
                            setAdminState({ ...adminState, portfolio: next });
                            saveEndpoint('/api/admin/portfolio', { portfolio: next }, 'Project removed.');
                          }}
                          className="text-xs text-rose-400 hover:text-rose-300 shrink-0"
                        >
                          Delete
                        </button>
                      </div>
                      <input
                        type="text"
                        value={item.clientLabel}
                        onChange={(e) =>
                          setAdminState({
                            ...adminState,
                            portfolio: adminState.portfolio.map((p) =>
                              p.id === item.id ? { ...p, clientLabel: e.target.value } : p
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#070709] px-2.5 py-1.5 text-xs text-zinc-300"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 4. OFFICE PHOTOS TAB */}
            {activeTab === 'office' && (
              <section className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Office &amp; Workspace Photography
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Replace or update captions for your official Nashik office photos.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      saveEndpoint(
                        '/api/admin/office-photos',
                        { officePhotos: adminState.officePhotos },
                        'Office photos saved.'
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Office Gallery</span>
                  </button>
                </div>

                <div className="mt-6 grid gap-5 sm:grid-cols-2">
                  {adminState.officePhotos.map((photo: OfficePhotoItem) => (
                    <div
                      key={photo.id}
                      className="overflow-hidden rounded-xl border border-white/10 bg-[#070709]"
                    >
                      <img
                        src={photo.imageUrl}
                        alt={photo.title}
                        className="aspect-[16/10] w-full object-cover"
                      />
                      <div className="space-y-2.5 p-4">
                        <input
                          type="text"
                          value={photo.title}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              officePhotos: adminState.officePhotos.map((o) =>
                                o.id === photo.id ? { ...o, title: e.target.value } : o
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#101116] px-3 py-1.5 text-xs font-semibold text-white"
                        />
                        <input
                          type="text"
                          value={photo.subtitle}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              officePhotos: adminState.officePhotos.map((o) =>
                                o.id === photo.id ? { ...o, subtitle: e.target.value } : o
                              ),
                            })
                          }
                          className="w-full rounded-lg border border-white/10 bg-[#101116] px-3 py-1.5 text-xs text-zinc-300"
                        />
                        <label className="inline-flex cursor-pointer items-center gap-1.5 text-xs font-medium text-sky-400 hover:underline">
                          <Upload className="h-3.5 w-3.5" />
                          <span>Replace Photo</span>
                          <input
                            type="file"
                            accept="image/*"
                            className="sr-only"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) {
                                handleFileUpload(file, photo.id, (url) => {
                                  const next = adminState.officePhotos.map((o) =>
                                    o.id === photo.id ? { ...o, imageUrl: url } : o
                                  );
                                  setAdminState({ ...adminState, officePhotos: next });
                                  saveEndpoint(
                                    '/api/admin/office-photos',
                                    { officePhotos: next },
                                    'Office photo replaced.'
                                  );
                                });
                              }
                            }}
                          />
                        </label>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 5. SERVICES TAB */}
            {activeTab === 'services' && (
              <section className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold text-white">Manage Services</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const newService: ServiceItem = {
                          id: `srv-${Date.now()}`,
                          title: 'New Custom Service',
                          description: 'Describe what this service delivers for clients.',
                          iconName: 'Sparkles',
                        };
                        setAdminState({
                          ...adminState,
                          services: [...adminState.services, newService],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Service</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        saveEndpoint(
                          '/api/admin/services',
                          { services: adminState.services },
                          'Services updated.'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Services</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {adminState.services.map((srv) => (
                    <div
                      key={srv.id}
                      className="grid gap-3 rounded-xl border border-white/10 bg-[#070709] p-4 sm:grid-cols-12"
                    >
                      <input
                        type="text"
                        value={srv.title}
                        onChange={(e) =>
                          setAdminState({
                            ...adminState,
                            services: adminState.services.map((s) =>
                              s.id === srv.id ? { ...s, title: e.target.value } : s
                            ),
                          })
                        }
                        className="sm:col-span-4 rounded-lg border border-white/10 bg-[#101116] px-3 py-2 text-xs font-semibold text-white"
                      />
                      <input
                        type="text"
                        value={srv.description}
                        onChange={(e) =>
                          setAdminState({
                            ...adminState,
                            services: adminState.services.map((s) =>
                              s.id === srv.id ? { ...s, description: e.target.value } : s
                            ),
                          })
                        }
                        className="sm:col-span-7 rounded-lg border border-white/10 bg-[#101116] px-3 py-2 text-xs text-zinc-300"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setAdminState({
                            ...adminState,
                            services: adminState.services.filter((s) => s.id !== srv.id),
                          })
                        }
                        className="sm:col-span-1 rounded-lg border border-rose-500/30 text-xs text-rose-400 hover:bg-rose-500/15"
                      >
                        Del
                      </button>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 6. GROWTH PLANS & PRIVATE PRICING TAB */}
            {activeTab === 'plans' && (
              <section className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-bold text-white">
                      Growth Plans &amp; Private Owner Pricing
                    </h2>
                    <p className="mt-1 text-xs text-zinc-400">
                      Private pricing notes stay strictly inside this authenticated Owner Portal and are never exposed on the public website.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      saveEndpoint(
                        '/api/admin/growth-plans',
                        { growthPlans: adminState.growthPlans },
                        'Growth plans saved.'
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Plans</span>
                  </button>
                </div>

                <div className="mt-6 space-y-5">
                  {adminState.growthPlans.map((plan: AdminGrowthPlan) => (
                    <div
                      key={plan.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-[#070709] p-5"
                    >
                      <div className="grid gap-3 sm:grid-cols-2">
                        <div>
                          <label className="block text-[11px] text-zinc-400">Plan Title (Public)</label>
                          <input
                            type="text"
                            value={plan.name}
                            onChange={(e) =>
                              setAdminState({
                                ...adminState,
                                growthPlans: adminState.growthPlans.map((p) =>
                                  p.id === plan.id ? { ...p, name: e.target.value } : p
                                ),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-white/10 bg-[#101116] px-3 py-2 text-sm font-semibold text-white"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-amber-300">
                            Private Owner Pricing Note (Hidden from Public)
                          </label>
                          <input
                            type="text"
                            value={plan.internalPricingNote}
                            onChange={(e) =>
                              setAdminState({
                                ...adminState,
                                growthPlans: adminState.growthPlans.map((p) =>
                                  p.id === plan.id
                                    ? { ...p, internalPricingNote: e.target.value }
                                    : p
                                ),
                              })
                            }
                            className="mt-1 w-full rounded-lg border border-amber-500/30 bg-[#101116] px-3 py-2 text-sm text-amber-200"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-[11px] text-zinc-400">Public Summary</label>
                        <textarea
                          rows={2}
                          value={plan.summary}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              growthPlans: adminState.growthPlans.map((p) =>
                                p.id === plan.id ? { ...p, summary: e.target.value } : p
                              ),
                            })
                          }
                          className="mt-1 w-full rounded-lg border border-white/10 bg-[#101116] px-3 py-2 text-xs text-zinc-200"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 7. TESTIMONIALS TAB */}
            {activeTab === 'testimonials' && (
              <section className="rounded-2xl border border-white/10 bg-[#101116] p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold text-white">Client Testimonials</h2>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        const item: TestimonialItem = {
                          id: `tst-${Date.now()}`,
                          clientName: 'Client Name',
                          businessName: 'Business Name',
                          role: 'Verified Client · Nashik',
                          quote: 'Enter verified client review here.',
                          isSamplePlaceholder: false,
                        };
                        setAdminState({
                          ...adminState,
                          testimonials: [item, ...adminState.testimonials],
                        });
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-3 py-2 text-xs font-semibold text-white"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      <span>Add Review</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        saveEndpoint(
                          '/api/admin/testimonials',
                          { testimonials: adminState.testimonials },
                          'Testimonials saved.'
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                    >
                      <Save className="h-3.5 w-3.5" />
                      <span>Save Testimonials</span>
                    </button>
                  </div>
                </div>

                <div className="mt-6 space-y-4">
                  {adminState.testimonials.map((t) => (
                    <div
                      key={t.id}
                      className="space-y-3 rounded-xl border border-white/10 bg-[#070709] p-4"
                    >
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={t.clientName}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              testimonials: adminState.testimonials.map((x) =>
                                x.id === t.id ? { ...x, clientName: e.target.value } : x
                              ),
                            })
                          }
                          className="rounded-lg border border-white/10 bg-[#101116] px-3 py-1.5 text-xs text-white"
                        />
                        <input
                          type="text"
                          value={t.businessName}
                          onChange={(e) =>
                            setAdminState({
                              ...adminState,
                              testimonials: adminState.testimonials.map((x) =>
                                x.id === t.id ? { ...x, businessName: e.target.value } : x
                              ),
                            })
                          }
                          className="rounded-lg border border-white/10 bg-[#101116] px-3 py-1.5 text-xs text-white"
                        />
                        <div className="flex items-center justify-between gap-2">
                          <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                            <input
                              type="checkbox"
                              checked={t.isSamplePlaceholder}
                              onChange={(e) =>
                                setAdminState({
                                  ...adminState,
                                  testimonials: adminState.testimonials.map((x) =>
                                    x.id === t.id
                                      ? { ...x, isSamplePlaceholder: e.target.checked }
                                      : x
                                  ),
                                })
                              }
                            />
                            <span>Sample Placeholder</span>
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              setAdminState({
                                ...adminState,
                                testimonials: adminState.testimonials.filter((x) => x.id !== t.id),
                              })
                            }
                            className="text-xs text-rose-400"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                      <textarea
                        rows={2}
                        value={t.quote}
                        onChange={(e) =>
                          setAdminState({
                            ...adminState,
                            testimonials: adminState.testimonials.map((x) =>
                              x.id === t.id ? { ...x, quote: e.target.value } : x
                            ),
                          })
                        }
                        className="w-full rounded-lg border border-white/10 bg-[#101116] px-3 py-2 text-xs text-zinc-300"
                      />
                    </div>
                  ))}
                </div>
              </section>
            )}

            {/* 8. BRAND, THEME & LINKS SETTINGS TAB */}
            {activeTab === 'settings' && (
              <section className="space-y-6 rounded-2xl border border-white/10 bg-[#101116] p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="font-display text-xl font-bold text-white">
                    Brand Assets, Copy, Links &amp; Theme
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      saveEndpoint(
                        '/api/admin/settings',
                        adminState.settings,
                        'Site settings & branding updated.'
                      )
                    }
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-sky-500 px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Settings</span>
                  </button>
                </div>

                {/* Logo & Founder Photo Upload */}
                <div className="grid gap-5 sm:grid-cols-2">
                  <div className="rounded-xl border border-white/10 bg-[#070709] p-4">
                    <p className="text-xs font-semibold text-white">Website Circular Logo</p>
                    <div className="mt-3 flex items-center gap-4">
                      <BrandLogo logoUrl={adminState.settings.logoUrl} size="lg" />
                      <label className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10">
                        Upload New Logo
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(file, 'brand-logo', (url) => {
                                const next = { ...adminState.settings, logoUrl: url };
                                setAdminState({ ...adminState, settings: next });
                                saveEndpoint('/api/admin/settings', next, 'Logo updated.');
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>

                  <div className="rounded-xl border border-white/10 bg-[#070709] p-4">
                    <p className="text-xs font-semibold text-white">Founder Photo (Kshitij Handge)</p>
                    <div className="mt-3 flex items-center gap-4">
                      <div className="h-16 w-16 overflow-hidden rounded-xl border border-white/15 bg-[#101116] flex items-center justify-center text-xs text-zinc-400">
                        {adminState.settings.founderPhotoUrl ? (
                          <img
                            src={adminState.settings.founderPhotoUrl}
                            alt="Founder portrait"
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          'No photo'
                        )}
                      </div>
                      <label className="cursor-pointer rounded-lg border border-white/15 bg-white/5 px-3 py-2 text-xs font-medium text-white hover:bg-white/10">
                        Upload Founder Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              handleFileUpload(file, 'founder-photo', (url) => {
                                const next = { ...adminState.settings, founderPhotoUrl: url };
                                setAdminState({ ...adminState, settings: next });
                                saveEndpoint('/api/admin/settings', next, 'Founder photo updated.');
                              });
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                </div>

                {/* Copy & Contact Fields */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-zinc-400">Hero Headline</label>
                    <input
                      type="text"
                      value={adminState.settings.heroHeadline}
                      onChange={(e) => updateSettings({ heroHeadline: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">WhatsApp Number</label>
                    <input
                      type="text"
                      value={adminState.settings.whatsappNumber}
                      onChange={(e) => updateSettings({ whatsappNumber: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Instagram URL</label>
                    <input
                      type="url"
                      value={adminState.settings.instagramUrl}
                      onChange={(e) => updateSettings({ instagramUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Facebook URL</label>
                    <input
                      type="url"
                      value={adminState.settings.facebookUrl}
                      onChange={(e) => updateSettings({ facebookUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">LinkedIn URL</label>
                    <input
                      type="url"
                      value={adminState.settings.linkedinUrl}
                      onChange={(e) => updateSettings({ linkedinUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Google Business Profile URL</label>
                    <input
                      type="url"
                      value={adminState.settings.googleBusinessUrl}
                      onChange={(e) => updateSettings({ googleBusinessUrl: e.target.value })}
                      className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-zinc-400">Office Address</label>
                  <input
                    type="text"
                    value={adminState.settings.address}
                    onChange={(e) => updateSettings({ address: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/15 bg-[#070709] px-3 py-2 text-sm text-white"
                  />
                </div>

                {/* Theme Accent Colour Pickers */}
                <div className="grid gap-4 sm:grid-cols-2 border-t border-white/10 pt-5">
                  <div>
                    <label className="block text-xs text-zinc-400">Primary Theme Accent</label>
                    <div className="mt-1.5 flex items-center gap-3">
                      <input
                        type="color"
                        value={adminState.settings.accentPrimary}
                        onChange={(e) => updateSettings({ accentPrimary: e.target.value })}
                        className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
                      />
                      <span className="font-mono text-xs text-zinc-300">
                        {adminState.settings.accentPrimary}
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-zinc-400">Secondary Theme Accent</label>
                    <div className="mt-1.5 flex items-center gap-3">
                      <input
                        type="color"
                        value={adminState.settings.accentSecondary}
                        onChange={(e) => updateSettings({ accentSecondary: e.target.value })}
                        className="h-9 w-12 cursor-pointer rounded border border-white/15 bg-transparent"
                      />
                      <span className="font-mono text-xs text-zinc-300">
                        {adminState.settings.accentSecondary}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Change Owner Password */}
                {!authStatus?.hasEnvPassword && (
                  <div className="border-t border-white/10 pt-5">
                    <label className="block text-xs font-semibold text-zinc-300">
                      Rotate Owner Password
                    </label>
                    <div className="mt-2 flex flex-wrap items-center gap-3">
                      <input
                        type="password"
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="New password (min 8 chars)"
                        className="rounded-xl border border-white/15 bg-[#070709] px-3.5 py-2 text-sm text-white"
                      />
                      <button
                        type="button"
                        onClick={async () => {
                          if (!token || newPassword.length < 8) {
                            setErrorBanner('New password must be at least 8 characters.');
                            return;
                          }
                          const res = await fetch('/api/admin/change-password', {
                            method: 'POST',
                            headers: {
                              'Content-Type': 'application/json',
                              Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({ newPassword }),
                          });
                          if (res.ok) {
                            setNewPassword('');
                            notifySaved('Owner password updated.');
                          } else {
                            const d = await res.json();
                            setErrorBanner(d.error || 'Could not update password.');
                          }
                        }}
                        className="rounded-xl border border-white/20 bg-white/5 px-4 py-2 text-xs font-semibold text-white hover:bg-white/10"
                      >
                        Update Password
                      </button>
                    </div>
                  </div>
                )}
              </section>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
