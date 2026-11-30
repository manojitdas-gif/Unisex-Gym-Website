import React, { useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Database,
  Download,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { auth, db, googleProvider, PRIMARY_OWNER_EMAIL } from '../lib/firebase';
import {
  compressImageToDataUrl,
  createSafeDocId,
  deleteDocByPath,
  deleteEnquiry,
  saveGalleryItem,
  savePlan,
  saveProgram,
  saveReview,
  saveSiteContent,
  saveTrainer,
  saveTransformation,
  seedDefaultsToFirestore,
  subscribeEnquiries,
  updateEnquiryStatus,
} from '../services/gymFirestore';
import type {
  CustomerReview,
  EnquiryStatus,
  FitnessProgram,
  GalleryMedia,
  MembershipPlan,
  SiteContent,
  TrainerProfile,
  TransformationStory,
  VisitEnquiry,
} from '../types/gym';

type AdminTab =
  | 'enquiries'
  | 'content'
  | 'plans'
  | 'programs'
  | 'trainers'
  | 'gallery'
  | 'reviews_stories';

interface AdminDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  siteContent: SiteContent;
  hasDbContent: boolean;
  programs: FitnessProgram[];
  plans: MembershipPlan[];
  trainers: TrainerProfile[];
  gallery: GalleryMedia[];
  reviews: CustomerReview[];
  transformations: TransformationStory[];
}

const ENQUIRY_STATUSES: EnquiryStatus[] = [
  'New',
  'Contacted',
  'Visit Scheduled',
  'Converted',
  'Closed',
];

function extractErrorMessage(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);
  try {
    const parsed = JSON.parse(raw);
    return parsed.error || raw;
  } catch {
    return raw;
  }
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({
  isOpen,
  onClose,
  siteContent,
  hasDbContent,
  programs,
  plans,
  trainers,
  gallery,
  reviews,
  transformations,
}) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('enquiries');
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  // Enquiries state
  const [enquiries, setEnquiries] = useState<VisitEnquiry[]>([]);
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('All');
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [draftStatuses, setDraftStatuses] = useState<Record<string, EnquiryStatus>>({});

  // SiteContent form draft
  const [contentForm, setContentForm] = useState<SiteContent>(siteContent);

  // Plan editor draft
  const [planForm, setPlanForm] = useState<MembershipPlan>({
    id: '',
    name: '',
    duration: '1 Month',
    priceLabel: 'Contact for Pricing',
    features: ['Full gym floor access'],
    benefits: ['Supportive onboarding'],
    conditions: 'Pricing confirmed at reception.',
    isPopular: false,
    active: true,
    sortOrder: 1,
  });
  const [planFeaturesText, setPlanFeaturesText] = useState('Full gym floor access');
  const [planBenefitsText, setPlanBenefitsText] = useState('Supportive onboarding');

  // Program editor draft
  const [progForm, setProgForm] = useState<FitnessProgram>({
    id: '',
    title: '',
    category: 'Strength',
    description: '',
    benefits: ['Guided movement progression'],
    suitableGoals: 'Improve Strength',
    imageUrl: '',
    isConfirmed: false,
    active: true,
    sortOrder: 1,
  });
  const [progBenefitsText, setProgBenefitsText] = useState('Guided movement progression');

  // Trainer editor draft
  const [trainerForm, setTrainerForm] = useState<TrainerProfile>({
    id: '',
    name: '',
    role: 'Fitness Trainer',
    specialization: '',
    experience: 'Confirm with management',
    bio: '',
    photoUrl: '',
    isApproved: false,
    sortOrder: 1,
  });

  // Gallery editor draft
  const [galForm, setGalForm] = useState<GalleryMedia>({
    id: '',
    title: '',
    category: 'Strength Training',
    mediaType: 'image',
    mediaUrl: '',
    caption: '',
    isDemoMedia: false,
    sortOrder: 1,
  });

  // Review editor draft
  const [revForm, setRevForm] = useState<CustomerReview>({
    id: '',
    authorLabel: 'Google Review · Rajendranagar',
    rating: 5,
    theme: 'Clean & Spacious',
    snippet: '',
    source: 'Google Reviews',
    sortOrder: 1,
  });

  // Transformation editor draft
  const [storyForm, setStoryForm] = useState<TransformationStory>({
    id: '',
    memberName: '',
    goal: 'Strength & Conditioning',
    timeframe: '12 Weeks',
    story: '',
    beforeImageUrl: '',
    afterImageUrl: '',
    isApproved: false,
    sortOrder: 1,
  });

  useEffect(() => {
    setContentForm(siteContent);
  }, [siteContent]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      setAuthReady(true);
      if (!u) {
        setIsAuthorized(false);
        return;
      }
      if (u.emailVerified && u.email === PRIMARY_OWNER_EMAIL) {
        setIsAuthorized(true);
        return;
      }
      setCheckingRole(true);
      try {
        const snap = await getDoc(doc(db, 'admins', u.uid));
        setIsAuthorized(Boolean(u.emailVerified && snap.exists()));
      } catch {
        setIsAuthorized(false);
      } finally {
        setCheckingRole(false);
      }
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!isOpen || !isAuthorized) return;
    const unsub = subscribeEnquiries((rows) => {
      setEnquiries(rows);
      setDraftNotes((prev) => {
        const next = { ...prev };
        rows.forEach((r) => {
          if (next[r.id] === undefined) next[r.id] = r.adminNotes || '';
        });
        return next;
      });
      setDraftStatuses((prev) => {
        const next = { ...prev };
        rows.forEach((r) => {
          if (next[r.id] === undefined) next[r.id] = r.status;
        });
        return next;
      });
    });
    return () => unsub();
  }, [isOpen, isAuthorized]);

  const showNotice = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    window.setTimeout(() => setNotice(null), 5000);
  };

  const filteredEnquiries = useMemo(() => {
    const q = enquirySearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (enquiryStatusFilter !== 'All' && item.status !== enquiryStatusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.fullName.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.goal.toLowerCase().includes(q) ||
        (item.email || '').toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquirySearch, enquiryStatusFilter]);

  const statusCounts = useMemo(() => {
    const map: Record<EnquiryStatus, number> = {
      New: 0,
      Contacted: 0,
      'Visit Scheduled': 0,
      Converted: 0,
      Closed: 0,
    };
    enquiries.forEach((e) => {
      if (map[e.status] !== undefined) map[e.status] += 1;
    });
    return map;
  }, [enquiries]);

  if (!isOpen) return null;

  const handleSignIn = async () => {
    setBusy(true);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSeedDefaults = async () => {
    setBusy(true);
    try {
      await seedDefaultsToFirestore();
      showNotice('ok', 'Verified gym defaults saved to Firestore.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleExportCsv = () => {
    const escapeCsv = (val: string) => `"${(val || '').replace(/"/g, '""')}"`;
    const headers = [
      'ID',
      'Full Name',
      'Phone',
      'Email',
      'Goal',
      'Preferred Date',
      'Preferred Time',
      'Source',
      'Status',
      'Message',
      'Admin Notes',
    ];
    const rows = filteredEnquiries.map((e) =>
      [
        e.id,
        e.fullName,
        e.phone,
        e.email || '',
        e.goal,
        e.preferredDate,
        e.preferredTime,
        e.source,
        e.status,
        e.message || '',
        e.adminNotes || '',
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `maxx-fitness-enquiries-${new Date().toISOString().split('T')[0]}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleSaveSiteContent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (contentForm.brandStoryBody.trim().length < 10) {
      showNotice('err', 'Brand story body must be at least 10 characters.');
      return;
    }
    setBusy(true);
    try {
      await saveSiteContent(contentForm);
      showNotice('ok', 'Site content and schedule saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (planForm.name.trim().length < 2 || planForm.duration.trim().length < 2) {
      showNotice('err', 'Plan name and duration must be at least 2 characters.');
      return;
    }
    setBusy(true);
    try {
      await savePlan({
        ...planForm,
        id: planForm.id || createSafeDocId('plan'),
        features: planFeaturesText
          .split('\n')
          .map((s) => s.trim().slice(0, 200))
          .filter(Boolean),
        benefits: planBenefitsText
          .split('\n')
          .map((s) => s.trim().slice(0, 200))
          .filter(Boolean),
      });
      setPlanForm({
        id: '',
        name: '',
        duration: '1 Month',
        priceLabel: 'Contact for Pricing',
        features: ['Full gym floor access'],
        benefits: ['Supportive onboarding'],
        conditions: 'Pricing confirmed at reception.',
        isPopular: false,
        active: true,
        sortOrder: plans.length + 1,
      });
      setPlanFeaturesText('Full gym floor access');
      setPlanBenefitsText('Supportive onboarding');
      showNotice('ok', 'Membership plan saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (progForm.title.trim().length < 2 || progForm.description.trim().length < 10) {
      showNotice('err', 'Program title (2+ chars) and description (10+ chars) are required.');
      return;
    }
    setBusy(true);
    try {
      await saveProgram({
        ...progForm,
        id: progForm.id || createSafeDocId('prog'),
        benefits: progBenefitsText
          .split('\n')
          .map((s) => s.trim().slice(0, 200))
          .filter(Boolean),
      });
      setProgForm({
        id: '',
        title: '',
        category: 'Strength',
        description: '',
        benefits: ['Guided movement progression'],
        suitableGoals: 'Improve Strength',
        imageUrl: '',
        isConfirmed: false,
        active: true,
        sortOrder: programs.length + 1,
      });
      setProgBenefitsText('Guided movement progression');
      showNotice('ok', 'Fitness program saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trainerForm.name.trim().length < 2 || trainerForm.bio.trim().length < 10) {
      showNotice('err', 'Trainer name (2+ chars) and bio (10+ chars) are required.');
      return;
    }
    setBusy(true);
    try {
      await saveTrainer({
        ...trainerForm,
        id: trainerForm.id || createSafeDocId('trainer'),
      });
      setTrainerForm({
        id: '',
        name: '',
        role: 'Fitness Trainer',
        specialization: '',
        experience: 'Confirm with management',
        bio: '',
        photoUrl: '',
        isApproved: false,
        sortOrder: trainers.length + 1,
      });
      showNotice('ok', 'Trainer profile saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveGallery = async (e: React.FormEvent) => {
    e.preventDefault();
    if (galForm.title.trim().length < 2 || galForm.mediaUrl.trim().length < 5) {
      showNotice('err', 'Title and valid media image/URL are required.');
      return;
    }
    setBusy(true);
    try {
      await saveGalleryItem({
        ...galForm,
        id: galForm.id || createSafeDocId('gal'),
      });
      setGalForm({
        id: '',
        title: '',
        category: 'Strength Training',
        mediaType: 'image',
        mediaUrl: '',
        caption: '',
        isDemoMedia: false,
        sortOrder: gallery.length + 1,
      });
      showNotice('ok', 'Gallery item saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (revForm.snippet.trim().length < 5) {
      showNotice('err', 'Review snippet must be at least 5 characters.');
      return;
    }
    setBusy(true);
    try {
      await saveReview({
        ...revForm,
        id: revForm.id || createSafeDocId('rev'),
      });
      setRevForm({
        id: '',
        authorLabel: 'Google Review · Rajendranagar',
        rating: 5,
        theme: 'Clean & Spacious',
        snippet: '',
        source: 'Google Reviews',
        sortOrder: reviews.length + 1,
      });
      showNotice('ok', 'Review saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSaveStory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (storyForm.memberName.trim().length < 2 || storyForm.story.trim().length < 10) {
      showNotice('err', 'Member name (2+ chars) and story (10+ chars) are required.');
      return;
    }
    setBusy(true);
    try {
      await saveTransformation({
        ...storyForm,
        id: storyForm.id || createSafeDocId('story'),
      });
      setStoryForm({
        id: '',
        memberName: '',
        goal: 'Strength & Conditioning',
        timeframe: '12 Weeks',
        story: '',
        beforeImageUrl: '',
        afterImageUrl: '',
        isApproved: false,
        sortOrder: transformations.length + 1,
      });
      showNotice('ok', 'Transformation story saved.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const handleFileUpload = async (
    file: File | undefined,
    onDone: (dataUrl: string) => void
  ) => {
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await compressImageToDataUrl(file, 960);
      onDone(dataUrl);
      showNotice('ok', 'Image compressed and ready to save.');
    } catch (err) {
      showNotice('err', extractErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 overflow-y-auto">
      <div className="min-h-screen max-w-7xl mx-auto px-4 sm:px-8 py-8">
        <div className="bg-[#111114] border border-white/15 rounded-2xl overflow-hidden shadow-2xl">
          {/* Top Bar */}
          <div className="px-6 py-4 bg-[#16161a] border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-display text-2xl font-bold uppercase tracking-wide text-white">
                MAXX FITNESS · Management Portal
              </p>
              <p className="text-xs text-[#A5A5A5]">
                Manage enquiries, membership pricing, hours, trainers, media, and verified reviews.
              </p>
            </div>
            <div className="flex items-center gap-3">
              {user && (
                <div className="flex items-center gap-3 text-xs text-[#C5C5C5]">
                  <span className="hidden sm:inline font-mono-tabular">{user.email}</span>
                  <button
                    type="button"
                    onClick={() => signOut(auth)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded bg-[#222228] border border-white/10 text-white hover:border-[#FF3038]"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Admin Portal"
                className="p-2 rounded bg-[#222228] text-[#C5C5C5] hover:text-white"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {notice && (
            <div
              className={`px-6 py-3 text-xs font-medium flex items-center justify-between border-b ${
                notice.type === 'ok'
                  ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-200'
                  : 'bg-red-950/60 border-[#FF3038]/40 text-red-200'
              }`}
            >
              <span>{notice.text}</span>
              <button type="button" onClick={() => setNotice(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Auth Gates */}
          {!authReady || checkingRole ? (
            <div className="p-16 flex flex-col items-center justify-center gap-3 text-[#A5A5A5]">
              <Loader2 className="w-7 h-7 animate-spin text-[#FF3038]" />
              <p className="text-sm">Checking management authorization...</p>
            </div>
          ) : !user ? (
            <div className="p-12 sm:p-16 text-center max-w-lg mx-auto space-y-5">
              <LogIn className="w-10 h-10 text-[#FF3038] mx-auto" />
              <h2 className="font-display text-3xl font-bold uppercase text-white">
                Admin Sign-In Required
              </h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                Sign in with the authorized Google account ({PRIMARY_OWNER_EMAIL} or an added manager account) to view visitor enquiries and publish gym updates.
              </p>
              <button
                type="button"
                onClick={handleSignIn}
                disabled={busy}
                className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b] disabled:opacity-60"
              >
                <LogIn className="w-4 h-4" />
                Sign In With Google
              </button>
            </div>
          ) : !isAuthorized ? (
            <div className="p-12 sm:p-16 text-center max-w-lg mx-auto space-y-4">
              <ShieldAlert className="w-10 h-10 text-[#FF3038] mx-auto" />
              <h2 className="font-display text-2xl font-bold uppercase text-white">
                Unauthorized Account
              </h2>
              <p className="text-sm text-[#A5A5A5] leading-relaxed">
                Signed in as <span className="text-white font-mono-tabular">{user.email}</span>. This account does not have admin access for MAXX FITNESS. Please sign in with the authorized owner Google account.
              </p>
              <button
                type="button"
                onClick={() => signOut(auth)}
                className="px-5 py-2.5 bg-[#222228] border border-white/15 text-white text-xs font-semibold uppercase tracking-wider rounded"
              >
                Switch Account
              </button>
            </div>
          ) : (
            <div className="p-6 space-y-6">
              {!hasDbContent && (
                <div className="p-4 rounded-xl bg-[#1a1516] border border-[#FF3038]/40 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-white">
                      Firestore Database Not Yet Seeded
                    </p>
                    <p className="text-xs text-[#C5C5C5] mt-0.5">
                      Write the verified MAXX FITNESS default content, programs, plans, and reviews into Firestore so edits persist across sessions.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleSeedDefaults}
                    disabled={busy}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b]"
                  >
                    <Database className="w-4 h-4" />
                    Initialize Database With Verified Defaults
                  </button>
                </div>
              )}

              {/* Tab Navigation */}
              <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
                {(
                  [
                    { id: 'enquiries', label: `Enquiries (${enquiries.length})` },
                    { id: 'content', label: 'Site & Schedule' },
                    { id: 'plans', label: `Plans (${plans.length})` },
                    { id: 'programs', label: `Programs (${programs.length})` },
                    { id: 'trainers', label: `Trainers (${trainers.length})` },
                    { id: 'gallery', label: `Gallery (${gallery.length})` },
                    { id: 'reviews_stories', label: 'Reviews & Stories' },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setActiveTab(t.id)}
                    className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider rounded transition-colors ${
                      activeTab === t.id
                        ? 'bg-[#FF3038] text-white'
                        : 'bg-[#1a1a1f] text-[#A5A5A5] hover:text-white'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>

              {/* TAB 1: ENQUIRIES */}
              {activeTab === 'enquiries' && (
                <div className="space-y-6">
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    {ENQUIRY_STATUSES.map((st) => (
                      <div
                        key={st}
                        className="bg-[#17171c] border border-white/10 rounded-lg p-3.5"
                      >
                        <p className="text-[11px] font-mono-tabular uppercase text-[#A5A5A5]">
                          {st}
                        </p>
                        <p className="font-mono-tabular text-2xl font-bold text-white mt-1">
                          {statusCounts[st]}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-3 flex-1">
                      <div className="relative flex-1 min-w-[220px] max-w-sm">
                        <Search className="w-4 h-4 text-[#777] absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="text"
                          value={enquirySearch}
                          onChange={(e) => setEnquirySearch(e.target.value)}
                          placeholder="Search name, phone, goal..."
                          className="w-full pl-9 pr-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                        />
                      </div>
                      <select
                        value={enquiryStatusFilter}
                        onChange={(e) => setEnquiryStatusFilter(e.target.value)}
                        className="px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      >
                        <option value="All">All Statuses</option>
                        {ENQUIRY_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </div>
                    <button
                      type="button"
                      onClick={handleExportCsv}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded bg-[#1e1e24] border border-white/15 text-xs font-semibold uppercase tracking-wider text-white hover:border-[#FF3038]"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Export CSV
                    </button>
                  </div>

                  {filteredEnquiries.length === 0 ? (
                    <div className="p-10 rounded-xl bg-[#16161a] border border-white/10 text-center text-sm text-[#A5A5A5]">
                      No enquiries match your current filter.
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {filteredEnquiries.map((enq) => (
                        <div
                          key={enq.id}
                          className="bg-[#16161a] border border-white/10 rounded-xl p-5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-start"
                        >
                          <div className="lg:col-span-5 space-y-1">
                            <div className="flex items-center gap-2">
                              <p className="font-semibold text-white text-sm">{enq.fullName}</p>
                              <span className="text-[11px] font-mono-tabular px-2 py-0.5 rounded bg-white/5 text-[#C5C5C5]">
                                {enq.source}
                              </span>
                            </div>
                            <p className="text-xs font-mono-tabular text-[#C5C5C5]">
                              {enq.phone} {enq.email ? `· ${enq.email}` : ''}
                            </p>
                            <p className="text-xs text-[#FF3038] font-medium">
                              Goal: {enq.goal}
                            </p>
                            <p className="text-xs text-[#A5A5A5]">
                              Visit: {enq.preferredDate} · {enq.preferredTime}
                            </p>
                            {enq.message && (
                              <p className="text-xs text-[#A5A5A5] pt-1">
                                &ldquo;{enq.message}&rdquo;
                              </p>
                            )}
                          </div>

                          <div className="lg:col-span-7 flex flex-col sm:flex-row gap-3 items-stretch sm:items-end">
                            <div className="w-full sm:w-44">
                              <label className="block text-[11px] text-[#A5A5A5] mb-1">
                                Pipeline Status
                              </label>
                              <select
                                value={draftStatuses[enq.id] || enq.status}
                                onChange={(e) =>
                                  setDraftStatuses((prev) => ({
                                    ...prev,
                                    [enq.id]: e.target.value as EnquiryStatus,
                                  }))
                                }
                                className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                              >
                                {ENQUIRY_STATUSES.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>
                            </div>
                            <div className="flex-1">
                              <label className="block text-[11px] text-[#A5A5A5] mb-1">
                                Internal Notes
                              </label>
                              <input
                                type="text"
                                value={draftNotes[enq.id] ?? ''}
                                onChange={(e) =>
                                  setDraftNotes((prev) => ({
                                    ...prev,
                                    [enq.id]: e.target.value,
                                  }))
                                }
                                placeholder="Follow-up notes..."
                                className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                              />
                            </div>
                            <div className="flex items-center gap-2 shrink-0">
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                  setBusy(true);
                                  try {
                                    await updateEnquiryStatus(
                                      enq.id,
                                      draftStatuses[enq.id] || enq.status,
                                      draftNotes[enq.id] || ''
                                    );
                                    showNotice('ok', `Updated enquiry for ${enq.fullName}.`);
                                  } catch (err) {
                                    showNotice('err', extractErrorMessage(err));
                                  } finally {
                                    setBusy(false);
                                  }
                                }}
                                className="px-3.5 py-2 rounded bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#e0242b]"
                              >
                                Save
                              </button>
                              <button
                                type="button"
                                disabled={busy}
                                onClick={async () => {
                                  setBusy(true);
                                  try {
                                    await deleteEnquiry(enq.id);
                                    showNotice('ok', 'Enquiry deleted.');
                                  } catch (err) {
                                    showNotice('err', extractErrorMessage(err));
                                  } finally {
                                    setBusy(false);
                                  }
                                }}
                                aria-label="Delete enquiry"
                                className="p-2 rounded bg-[#222228] text-[#A5A5A5] hover:text-[#FF3038]"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* TAB 2: SITE CONTENT & SCHEDULE */}
              {activeTab === 'content' && (
                <form onSubmit={handleSaveSiteContent} className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Business Name</label>
                      <input
                        type="text"
                        required
                        value={contentForm.businessName}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, businessName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Hero Headline</label>
                      <input
                        type="text"
                        required
                        value={contentForm.heroHeadline}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroHeadline: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#A5A5A5] mb-1">Hero Subheadline</label>
                      <input
                        type="text"
                        required
                        value={contentForm.heroSubheadline}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, heroSubheadline: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Google Rating</label>
                      <input
                        type="text"
                        required
                        value={contentForm.googleRating}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, googleRating: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">
                        Google Review Count
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={contentForm.googleReviewCount}
                        onChange={(e) =>
                          setContentForm({
                            ...contentForm,
                            googleReviewCount: Number(e.target.value),
                          })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">
                        Closing Time Label
                      </label>
                      <input
                        type="text"
                        required
                        value={contentForm.closingTimeLabel}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, closingTimeLabel: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Phone</label>
                      <input
                        type="text"
                        required
                        value={contentForm.phone}
                        onChange={(e) => setContentForm({ ...contentForm, phone: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">
                        WhatsApp Digits (Country Code + Number)
                      </label>
                      <input
                        type="text"
                        required
                        value={contentForm.whatsappNumber}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, whatsappNumber: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Plus Code</label>
                      <input
                        type="text"
                        required
                        value={contentForm.plusCode}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, plusCode: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#A5A5A5] mb-1">Address</label>
                      <input
                        type="text"
                        required
                        value={contentForm.address}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, address: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">
                        Brand Story Heading
                      </label>
                      <input
                        type="text"
                        required
                        value={contentForm.brandStoryHeading}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, brandStoryHeading: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div className="flex items-center gap-3 pt-5">
                      <input
                        id="free-trial-toggle"
                        type="checkbox"
                        checked={contentForm.freeTrialEnabled}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, freeTrialEnabled: e.target.checked })
                        }
                        className="w-4 h-4 accent-[#FF3038]"
                      />
                      <label htmlFor="free-trial-toggle" className="text-xs text-white">
                        Advertise Free Trial Offer (Only enable if approved by management)
                      </label>
                    </div>
                    <div className="sm:col-span-2">
                      <label className="block text-xs text-[#A5A5A5] mb-1">Brand Story Body</label>
                      <textarea
                        rows={3}
                        required
                        value={contentForm.brandStoryBody}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, brandStoryBody: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Instagram URL</label>
                      <input
                        type="url"
                        value={contentForm.instagramUrl || ''}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, instagramUrl: e.target.value })
                        }
                        placeholder="https://instagram.com/..."
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-[#A5A5A5] mb-1">Facebook URL</label>
                      <input
                        type="url"
                        value={contentForm.facebookUrl || ''}
                        onChange={(e) =>
                          setContentForm({ ...contentForm, facebookUrl: e.target.value })
                        }
                        placeholder="https://facebook.com/..."
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-sm text-white"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs text-[#A5A5A5] mb-2">
                      Weekly Opening Hours (7 lines max)
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {contentForm.openingHours.map((line, i) => (
                        <input
                          key={i}
                          type="text"
                          value={line}
                          onChange={(e) => {
                            const copy = [...contentForm.openingHours];
                            copy[i] = e.target.value;
                            setContentForm({ ...contentForm, openingHours: copy });
                          }}
                          className="px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white font-mono-tabular"
                        />
                      ))}
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={busy}
                    className="px-6 py-3 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded hover:bg-[#e0242b]"
                  >
                    Save Site Content & Schedule
                  </button>
                </form>
              )}

              {/* TAB 3: MEMBERSHIP PLANS */}
              {activeTab === 'plans' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSavePlan}
                    className="lg:col-span-5 bg-[#16161a] border border-white/10 rounded-xl p-5 space-y-3"
                  >
                    <h3 className="font-display text-xl uppercase text-white">
                      {planForm.id ? 'Edit Membership Plan' : 'Add Membership Plan'}
                    </h3>
                    <input
                      type="text"
                      required
                      placeholder="Plan Name (e.g., Quarterly Membership)"
                      value={planForm.name}
                      onChange={(e) => setPlanForm({ ...planForm, name: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="text"
                        required
                        placeholder="Duration (e.g., 3 Months)"
                        value={planForm.duration}
                        onChange={(e) => setPlanForm({ ...planForm, duration: e.target.value })}
                        className="px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Price Label (e.g., ₹4,999 or Contact for Pricing)"
                        value={planForm.priceLabel}
                        onChange={(e) => setPlanForm({ ...planForm, priceLabel: e.target.value })}
                        className="px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                    </div>
                    <textarea
                      rows={3}
                      placeholder="Features (one per line)"
                      value={planFeaturesText}
                      onChange={(e) => setPlanFeaturesText(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      placeholder="Benefits (one per line)"
                      value={planBenefitsText}
                      onChange={(e) => setPlanBenefitsText(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      placeholder="Terms / Conditions"
                      value={planForm.conditions}
                      onChange={(e) => setPlanForm({ ...planForm, conditions: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <div className="flex flex-wrap gap-4 text-xs text-white">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={planForm.isPopular}
                          onChange={(e) =>
                            setPlanForm({ ...planForm, isPopular: e.target.checked })
                          }
                          className="accent-[#FF3038]"
                        />
                        Mark Most Popular
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={planForm.active}
                          onChange={(e) => setPlanForm({ ...planForm, active: e.target.checked })}
                          className="accent-[#FF3038]"
                        />
                        Visible on Website
                      </label>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="submit"
                        disabled={busy}
                        className="px-4 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded"
                      >
                        Save Plan
                      </button>
                      {planForm.id && (
                        <button
                          type="button"
                          onClick={() =>
                            setPlanForm({
                              id: '',
                              name: '',
                              duration: '1 Month',
                              priceLabel: 'Contact for Pricing',
                              features: [],
                              benefits: [],
                              conditions: '',
                              isPopular: false,
                              active: true,
                              sortOrder: plans.length + 1,
                            })
                          }
                          className="px-4 py-2.5 bg-[#222228] text-xs text-white rounded"
                        >
                          Cancel Edit
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {plans.map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#16161a] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-semibold text-white text-sm">
                            {p.name} ({p.duration})
                          </p>
                          <p className="text-xs font-mono-tabular text-[#C5C5C5] mt-0.5">
                            {p.priceLabel} · {p.active ? 'Visible' : 'Hidden'}
                            {p.isPopular ? ' · Most Popular' : ''}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPlanForm(p);
                              setPlanFeaturesText(p.features.join('\n'));
                              setPlanBenefitsText(p.benefits.join('\n'));
                            }}
                            className="px-3 py-1.5 rounded bg-[#222228] text-xs text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDocByPath('membershipPlans', p.id);
                              showNotice('ok', 'Plan deleted.');
                            }}
                            aria-label="Delete plan"
                            className="p-2 rounded bg-[#222228] text-[#A5A5A5] hover:text-[#FF3038]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 4: PROGRAMS */}
              {activeTab === 'programs' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSaveProgram}
                    className="lg:col-span-5 bg-[#16161a] border border-white/10 rounded-xl p-5 space-y-3"
                  >
                    <h3 className="font-display text-xl uppercase text-white">
                      {progForm.id ? 'Edit Fitness Program' : 'Add Fitness Program'}
                    </h3>
                    <input
                      type="text"
                      required
                      placeholder="Program Title"
                      value={progForm.title}
                      onChange={(e) => setProgForm({ ...progForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Category (e.g., Strength)"
                      value={progForm.category}
                      onChange={(e) => setProgForm({ ...progForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Description (min 10 chars)"
                      value={progForm.description}
                      onChange={(e) => setProgForm({ ...progForm, description: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <textarea
                      rows={2}
                      placeholder="Benefits (one per line)"
                      value={progBenefitsText}
                      onChange={(e) => setProgBenefitsText(e.target.value)}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Suitable Goals"
                      value={progForm.suitableGoals}
                      onChange={(e) => setProgForm({ ...progForm, suitableGoals: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <div className="flex flex-wrap gap-4 text-xs text-white">
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={progForm.isConfirmed}
                          onChange={(e) =>
                            setProgForm({ ...progForm, isConfirmed: e.target.checked })
                          }
                          className="accent-[#FF3038]"
                        />
                        Confirmed Gym Program
                      </label>
                      <label className="flex items-center gap-2">
                        <input
                          type="checkbox"
                          checked={progForm.active}
                          onChange={(e) => setProgForm({ ...progForm, active: e.target.checked })}
                          className="accent-[#FF3038]"
                        />
                        Visible
                      </label>
                    </div>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded"
                    >
                      Save Program
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {programs.map((p) => (
                      <div
                        key={p.id}
                        className="bg-[#16161a] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4"
                      >
                        <div>
                          <p className="font-semibold text-white text-sm">{p.title}</p>
                          <p className="text-xs font-mono-tabular text-[#A5A5A5] mt-0.5">
                            {p.category} · {p.isConfirmed ? 'Confirmed' : 'Proposed Category'}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setProgForm(p);
                              setProgBenefitsText(p.benefits.join('\n'));
                            }}
                            className="px-3 py-1.5 rounded bg-[#222228] text-xs text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDocByPath('programs', p.id);
                              showNotice('ok', 'Program deleted.');
                            }}
                            aria-label="Delete program"
                            className="p-2 rounded bg-[#222228] text-[#A5A5A5] hover:text-[#FF3038]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 5: TRAINERS */}
              {activeTab === 'trainers' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSaveTrainer}
                    className="lg:col-span-5 bg-[#16161a] border border-white/10 rounded-xl p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-display text-xl uppercase text-white">
                        Add / Edit Trainer
                      </h3>
                      <button
                        type="button"
                        onClick={() =>
                          setTrainerForm({
                            id: 'trainer-azhar',
                            name: 'Azhar Sir',
                            role: 'Floor Coach (Confirm Title)',
                            specialization: 'Strength & Conditioning (Confirm Details)',
                            experience: 'Confirm with management',
                            bio: 'Management-confirmed coach profile. Update exact role, credentials, and upload an authorized portrait before enabling public visibility.',
                            photoUrl: '',
                            isApproved: false,
                            sortOrder: 1,
                          })
                        }
                        className="text-[11px] font-semibold text-[#FF3038] hover:underline"
                      >
                        Load Azhar Sir Draft
                      </button>
                    </div>
                    <input
                      type="text"
                      required
                      placeholder="Full Name"
                      value={trainerForm.name}
                      onChange={(e) => setTrainerForm({ ...trainerForm, name: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Role / Title"
                      value={trainerForm.role}
                      onChange={(e) => setTrainerForm({ ...trainerForm, role: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Specialization"
                      value={trainerForm.specialization}
                      onChange={(e) =>
                        setTrainerForm({ ...trainerForm, specialization: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <input
                      type="text"
                      required
                      placeholder="Experience Note"
                      value={trainerForm.experience}
                      onChange={(e) =>
                        setTrainerForm({ ...trainerForm, experience: e.target.value })
                      }
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <textarea
                      rows={3}
                      required
                      placeholder="Short factual trainer bio (min 10 chars)"
                      value={trainerForm.bio}
                      onChange={(e) => setTrainerForm({ ...trainerForm, bio: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <div>
                      <label className="inline-flex items-center gap-2 px-3 py-2 rounded bg-[#222228] border border-white/15 text-xs text-white cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        Upload Portrait Photo
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) =>
                            handleFileUpload(e.target.files?.[0], (url) =>
                              setTrainerForm((prev) => ({ ...prev, photoUrl: url }))
                            )
                          }
                        />
                      </label>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-white">
                      <input
                        type="checkbox"
                        checked={trainerForm.isApproved}
                        onChange={(e) =>
                          setTrainerForm({ ...trainerForm, isApproved: e.target.checked })
                        }
                        className="accent-[#FF3038]"
                      />
                      Approved for Public Website Display
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded"
                    >
                      Save Trainer
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {trainers.length === 0 ? (
                      <div className="p-8 rounded-xl bg-[#16161a] border border-white/10 text-xs text-[#A5A5A5]">
                        No trainer profiles saved yet. Load the Azhar Sir draft or add a confirmed coach profile on the left.
                      </div>
                    ) : (
                      trainers.map((tr) => (
                        <div
                          key={tr.id}
                          className="bg-[#16161a] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4"
                        >
                          <div>
                            <p className="font-semibold text-white text-sm">{tr.name}</p>
                            <p className="text-xs font-mono-tabular text-[#A5A5A5]">
                              {tr.role} · {tr.isApproved ? 'Published' : 'Draft (Hidden)'}
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setTrainerForm(tr)}
                              className="px-3 py-1.5 rounded bg-[#222228] text-xs text-white"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={async () => {
                                await deleteDocByPath('trainers', tr.id);
                                showNotice('ok', 'Trainer removed.');
                              }}
                              aria-label="Delete trainer"
                              className="p-2 rounded bg-[#222228] text-[#A5A5A5] hover:text-[#FF3038]"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* TAB 6: GALLERY MEDIA */}
              {activeTab === 'gallery' && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <form
                    onSubmit={handleSaveGallery}
                    className="lg:col-span-5 bg-[#16161a] border border-white/10 rounded-xl p-5 space-y-3"
                  >
                    <h3 className="font-display text-xl uppercase text-white">
                      Upload Gym Photo / Video
                    </h3>
                    <input
                      type="text"
                      required
                      placeholder="Media Title"
                      value={galForm.title}
                      onChange={(e) => setGalForm({ ...galForm, title: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <select
                      value={galForm.category}
                      onChange={(e) => setGalForm({ ...galForm, category: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    >
                      {[
                        'Strength Training',
                        'Free Weights',
                        'Cardio Workout',
                        'Workout Atmosphere',
                        'Training Sessions',
                        'Gym Interiors',
                      ].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      required
                      placeholder="Media URL or upload image below"
                      value={galForm.mediaUrl}
                      onChange={(e) => setGalForm({ ...galForm, mediaUrl: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <label className="inline-flex items-center gap-2 px-3 py-2 rounded bg-[#222228] border border-white/15 text-xs text-white cursor-pointer">
                      <Upload className="w-3.5 h-3.5" />
                      Compress & Upload Image
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileUpload(e.target.files?.[0], (url) =>
                            setGalForm((prev) => ({
                              ...prev,
                              mediaType: 'image',
                              mediaUrl: url,
                              isDemoMedia: false,
                            }))
                          )
                        }
                      />
                    </label>
                    <input
                      type="text"
                      placeholder="Caption"
                      value={galForm.caption}
                      onChange={(e) => setGalForm({ ...galForm, caption: e.target.value })}
                      className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                    />
                    <label className="flex items-center gap-2 text-xs text-white">
                      <input
                        type="checkbox"
                        checked={galForm.isDemoMedia}
                        onChange={(e) =>
                          setGalForm({ ...galForm, isDemoMedia: e.target.checked })
                        }
                        className="accent-[#FF3038]"
                      />
                      Label as Demonstration Imagery
                    </label>
                    <button
                      type="submit"
                      disabled={busy}
                      className="px-4 py-2.5 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded"
                    >
                      Save Gallery Item
                    </button>
                  </form>

                  <div className="lg:col-span-7 space-y-3">
                    {gallery.map((g) => (
                      <div
                        key={g.id}
                        className="bg-[#16161a] border border-white/10 rounded-xl p-4 flex items-center justify-between gap-4"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {g.mediaType === 'image' && g.mediaUrl && (
                            <img
                              src={g.mediaUrl}
                              alt={g.title}
                              className="w-12 h-12 rounded object-cover shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <p className="font-semibold text-white text-sm truncate">{g.title}</p>
                            <p className="text-xs font-mono-tabular text-[#A5A5A5]">
                              {g.category} {g.isDemoMedia ? '· Demo Media' : '· Real Facility Media'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() => setGalForm(g)}
                            className="px-3 py-1.5 rounded bg-[#222228] text-xs text-white"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDocByPath('gallery', g.id);
                              showNotice('ok', 'Gallery item deleted.');
                            }}
                            aria-label="Delete gallery item"
                            className="p-2 rounded bg-[#222228] text-[#A5A5A5] hover:text-[#FF3038]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* TAB 7: REVIEWS & TRANSFORMATIONS */}
              {activeTab === 'reviews_stories' && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Reviews Manager */}
                  <div className="space-y-4">
                    <form
                      onSubmit={handleSaveReview}
                      className="bg-[#16161a] border border-white/10 rounded-xl p-5 space-y-3"
                    >
                      <h3 className="font-display text-xl uppercase text-white">
                        Add / Edit Verified Review Snippet
                      </h3>
                      <input
                        type="text"
                        required
                        placeholder="Author Label"
                        value={revForm.authorLabel}
                        onChange={(e) => setRevForm({ ...revForm, authorLabel: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                      <input
                        type="text"
                        required
                        placeholder="Review Theme"
                        value={revForm.theme}
                        onChange={(e) => setRevForm({ ...revForm, theme: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                      <textarea
                        rows={3}
                        required
                        placeholder="Verified review quote (min 5 chars)"
                        value={revForm.snippet}
                        onChange={(e) => setRevForm({ ...revForm, snippet: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded"
                      >
                        <Plus className="w-3.5 h-3.5" /> Save Review
                      </button>
                    </form>

                    <div className="space-y-2">
                      {reviews.map((r) => (
                        <div
                          key={r.id}
                          className="bg-[#16161a] border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white truncate">{r.theme}</p>
                            <p className="text-xs text-[#A5A5A5] truncate">{r.snippet}</p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDocByPath('reviews', r.id);
                              showNotice('ok', 'Review deleted.');
                            }}
                            aria-label="Delete review"
                            className="p-2 text-[#A5A5A5] hover:text-[#FF3038]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Transformations Manager */}
                  <div className="space-y-4">
                    <form
                      onSubmit={handleSaveStory}
                      className="bg-[#16161a] border border-white/10 rounded-xl p-5 space-y-3"
                    >
                      <h3 className="font-display text-xl uppercase text-white">
                        Add Consented Member Story
                      </h3>
                      <input
                        type="text"
                        required
                        placeholder="Member Name (with consent)"
                        value={storyForm.memberName}
                        onChange={(e) =>
                          setStoryForm({ ...storyForm, memberName: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Goal"
                          value={storyForm.goal}
                          onChange={(e) => setStoryForm({ ...storyForm, goal: e.target.value })}
                          className="px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                        />
                        <input
                          type="text"
                          required
                          placeholder="Timeframe"
                          value={storyForm.timeframe}
                          onChange={(e) =>
                            setStoryForm({ ...storyForm, timeframe: e.target.value })
                          }
                          className="px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                        />
                      </div>
                      <textarea
                        rows={3}
                        required
                        placeholder="Member story (min 10 chars)"
                        value={storyForm.story}
                        onChange={(e) => setStoryForm({ ...storyForm, story: e.target.value })}
                        className="w-full px-3 py-2 rounded bg-[#0b0b0d] border border-white/15 text-xs text-white"
                      />
                      <div className="flex flex-wrap gap-2">
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#222228] border border-white/15 text-xs text-white cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Before Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], (url) =>
                                setStoryForm((prev) => ({ ...prev, beforeImageUrl: url }))
                              )
                            }
                          />
                        </label>
                        <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#222228] border border-white/15 text-xs text-white cursor-pointer">
                          <Upload className="w-3.5 h-3.5" />
                          Progress Photo
                          <input
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) =>
                              handleFileUpload(e.target.files?.[0], (url) =>
                                setStoryForm((prev) => ({ ...prev, afterImageUrl: url }))
                              )
                            }
                          />
                        </label>
                      </div>
                      <label className="flex items-center gap-2 text-xs text-white">
                        <input
                          type="checkbox"
                          checked={storyForm.isApproved}
                          onChange={(e) =>
                            setStoryForm({ ...storyForm, isApproved: e.target.checked })
                          }
                          className="accent-[#FF3038]"
                        />
                        Member Consent Verified & Approved for Website
                      </label>
                      <button
                        type="submit"
                        disabled={busy}
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#FF3038] text-white text-xs font-semibold uppercase tracking-wider rounded"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Save Story
                      </button>
                    </form>

                    <div className="space-y-2">
                      {transformations.map((st) => (
                        <div
                          key={st.id}
                          className="bg-[#16161a] border border-white/10 rounded-xl p-3.5 flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <p className="text-xs font-semibold text-white">
                              {st.memberName} ({st.isApproved ? 'Published' : 'Hidden'})
                            </p>
                            <p className="text-xs text-[#A5A5A5] truncate">{st.story}</p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await deleteDocByPath('transformations', st.id);
                              showNotice('ok', 'Story deleted.');
                            }}
                            aria-label="Delete story"
                            className="p-2 text-[#A5A5A5] hover:text-[#FF3038]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
