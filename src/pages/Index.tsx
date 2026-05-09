import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import {
  ArrowLeft,
  Bookmark,
  Check,
  ChevronDown,
  CirclePlus,
  Clapperboard,
  Compass,
  ExternalLink,
  Eye,
  FileText,
  Filter,
  FolderKanban,
  Handshake,
  Heart,
  Inbox,
  Link2,
  Mail,
  MessageCircle,
  MoreHorizontal,
  NotebookPen,
  Pause,
  Play,
  PlusCircle,
  Rocket,
  Search,
  Send,
  Share2,
  ShieldCheck,
  SlidersHorizontal,
  ThumbsDown,
  UserRound,
  X,
} from "lucide-react";
import videoSlide1 from "@/assets/video_slide_1.mp4";
import videoSlide2 from "@/assets/video_slide_2.mp4";
import videoSlide3 from "@/assets/video_slide_3.mp4";
import pitcher1Img from "@/assets/pitcher1_img.jpg";
import pitcher2Img from "@/assets/pitcher2_img.jpg";
import pitcher3Img from "@/assets/pitcher3_img.jpg";
import investorImg from "@/assets/investor_img.jpg";
import refillrouteDeckPdf from "@/assets/refillroute_pitch_deck.pdf";
import invoiceguardDeckPdf from "@/assets/invoiceguard_pitch_deck.pdf";
import plantpulseDeckPdf from "@/assets/plantpulse_pitch_deck.pdf";
import PdfViewer from "@/components/PdfViewer";
import igniteLogo from "@/assets/ignite_logo.png";

const topIcons = [Search, SlidersHorizontal, MoreHorizontal];
type SearchState = { open: boolean; query: string };

type Stage = "Pre-seed" | "Seed" | "Series A";
type Sector = "Fintech" | "SaaS" | "Climate";
type Region = "EU" | "US" | "Global";

const STAGES: Stage[] = ["Pre-seed", "Seed", "Series A"];
const SECTORS: Sector[] = ["Fintech", "SaaS", "Climate"];
const REGIONS: Region[] = ["EU", "US", "Global"];

interface Filters {
  stage: Stage | "All";
  sector: Sector | "All";
  region: Region | "All";
  verifiedOnly: boolean;
}

const DEFAULT_FILTERS: Filters = { stage: "All", sector: "All", region: "All", verifiedOnly: false };

const feed = [
  {
    id: "pitch-1",
    founderName: "Maya Chen",
    startupName: "RefillRoute",
    handle: "@refillroute",
    role: "Founder & CEO",
    bio: "Route planning and refill operations for field teams that need faster stops and tighter margins.",
    location: "San Francisco, CA",
    website: "https://refillroute.com",
    caption: "Route planning and refill operations for field teams that need faster stops and tighter margins.",
    tags: ["#logistics", "#field-ops", "#efficiency"],
    likeCount: 124,
    starterComments: ["Love how clear the route optimization story is.", "Would like to see the full deck."],
    videoSrc: videoSlide1,
    imageSrc: undefined as string | undefined,
    deckPdfSrc: refillrouteDeckPdf,
    avatarImg: pitcher1Img as string | undefined,
    stage: "Seed" as Stage,
    sector: "Climate" as Sector,
    region: "US" as Region,
    isVerified: true,
    pitches: [
      { title: "Product story", status: "LIVE" as const, views: 124, saves: 18, deckOpens: 42 },
      { title: "GTM motion", status: "DRAFT" as const, views: 0, saves: 0, deckOpens: 0 },
    ],
  },
  {
    id: "pitch-2",
    founderName: "Daniel Brooks",
    startupName: "InvoiceGuard",
    handle: "@invoiceguard",
    role: "Co-founder & CTO",
    bio: "Catching billing errors before they leak margin — building automated AP reconciliation for mid-market finance teams.",
    location: "Berlin, DE",
    website: "https://invoiceguard.io",
    caption: "Catching billing errors before they leak margin across finance, AP, and vendor workflows.",
    tags: ["#fintech", "#ap-automation", "#b2b-saas"],
    likeCount: 86,
    starterComments: ["Strong problem setup.", "This feels like a very sellable wedge."],
    videoSrc: videoSlide2,
    imageSrc: undefined as string | undefined,
    deckPdfSrc: invoiceguardDeckPdf,
    avatarImg: pitcher2Img as string | undefined,
    stage: "Pre-seed" as Stage,
    sector: "Fintech" as Sector,
    region: "EU" as Region,
    isVerified: false,
    pitches: [
      { title: "Problem & solution", status: "LIVE" as const, views: 86, saves: 11, deckOpens: 27 },
    ],
  },
  {
    id: "pitch-3",
    founderName: "Amara Singh",
    startupName: "PlantPulse",
    handle: "@plantpulse",
    role: "Founder & CEO",
    bio: "Operational visibility for plant teams — tracking throughput, downtime, and performance in one unified dashboard.",
    location: "London, UK",
    caption: "Operational visibility for plant teams tracking throughput, downtime, and performance in one place.",
    tags: ["#industrial", "#operations", "#analytics"],
    likeCount: 203,
    starterComments: ["Clear value prop for operators.", "Would absolutely open this deck."],
    videoSrc: videoSlide3,
    imageSrc: undefined as string | undefined,
    deckPdfSrc: plantpulseDeckPdf,
    avatarImg: pitcher3Img as string | undefined,
    stage: "Series A" as Stage,
    sector: "SaaS" as Sector,
    region: "Global" as Region,
    isVerified: true,
    pitches: [
      { title: "Traction update", status: "LIVE" as const, views: 203, saves: 34, deckOpens: 61 },
      { title: "Team & vision", status: "LIVE" as const, views: 97, saves: 12, deckOpens: 19 },
      { title: "Fundraise ask", status: "DRAFT" as const, views: 0, saves: 0, deckOpens: 0 },
    ],
  },
];

const navItems = [
  { id: "Home", label: "Home", icon: Clapperboard },
  { id: "Discover", label: "Discover", icon: Compass },
  { id: "Post", label: "Post", icon: CirclePlus },
  { id: "Inbox", label: "Inbox", icon: Inbox },
  { id: "Profile", label: "Profile", icon: UserRound },
] as const;

// ── Inbox types ──

interface ConversationEntry {
  from: "them" | "you";
  text: string;
}

interface InboxThread {
  id: string;
  name: string;
  snippet: string;
  conversation: ConversationEntry[];
}

const defaultInboxThreads: InboxThread[] = [
  {
    id: "msg-1",
    name: "Avery Kim",
    snippet: "Loved the Fluxnote storytelling — can we chat traction?",
    conversation: [
      { from: "them", text: "Loved the Fluxnote storytelling — can we chat traction?" },
      { from: "you", text: "Absolutely. We crossed 1.8k weekly active teams this month." },
      { from: "them", text: "That's compelling. Send the latest deck when ready." },
    ],
  },
  {
    id: "msg-2",
    name: "Jordan Lee",
    snippet: "Cinder Health feels timely. Curious about pilots.",
    conversation: [
      { from: "them", text: "Cinder Health feels timely. Curious about pilots." },
      { from: "you", text: "We have 4 active pilots with regional clinic groups." },
      { from: "them", text: "Nice. Would love a deeper product walkthrough." },
    ],
  },
  {
    id: "msg-3",
    name: "Priya Nair",
    snippet: "Parcel OS is sharp. Margin controls are a big unlock.",
    conversation: [
      { from: "them", text: "Parcel OS is sharp. Margin controls are a big unlock." },
      { from: "you", text: "Thanks — dispatch teams use it to compare every route decision live." },
      { from: "them", text: "Makes sense. Keep me posted on the fundraise timeline." },
    ],
  },
];

// profileData removed — profile is now dynamic per founder

type NavTab = (typeof navItems)[number]["id"];
type FeedItem = (typeof feed)[number];

const LIKED_STORAGE_KEY = "pitch-feed-liked";
const SAVED_STORAGE_KEY = "pitch-feed-saved";
const LIKE_COUNTS_STORAGE_KEY = "pitch-feed-like-counts";
const COMMENTS_STORAGE_KEY = "pitch-feed-comments";
const INBOX_STORAGE_KEY = "pitch-feed-inbox";
const PIPELINE_STORAGE_KEY = "pitch-feed-pipeline";
const NOTES_STORAGE_KEY = "pitch-feed-notes";
const DRAFTS_STORAGE_KEY = "pitch-feed-drafts";
const USER_PITCHES_STORAGE_KEY = "pitch-feed-user-pitches";
const POLL_VOTES_STORAGE_KEY = "pitch-feed-poll-votes";
const INVESTOR_PROFILE_STORAGE_KEY = "pitch-feed-investor-profile";

interface InvestorProfile {
  name: string;
  handle: string;
  title: string;
  location: string;
  bio: string;
  website: string;
  email: string;
  defaultStage: Stage;
  preferredSectors: Sector[];
  region: Region;
  showVerifiedFirst: boolean;
}

const DEFAULT_INVESTOR_PROFILE: InvestorProfile = {
  name: "Alex Rivera",
  handle: "@alexrivera",
  title: "Angel Investor",
  location: "New York, NY",
  bio: "Early-stage investor focused on B2B SaaS, climate tech, and fintech. Looking for bold founders solving real problems.",
  website: "",
  email: "",
  defaultStage: "Pre-seed",
  preferredSectors: ["Fintech", "SaaS", "Climate"],
  region: "US",
  showVerifiedFirst: true,
};

// Poll vote type per pitch
interface PollVote {
  choice: "yes" | "no";
  investorYesPct: number; investorNoPct: number; investorTotal: number;
  founderYesPct: number; founderNoPct: number; founderTotal: number;
}

interface PitchDetails {
  startupName: string;
  founderName: string;
  handle: string;
  oneLiner: string;
  tagsRaw: string;
  stage: Stage;
  sector: Sector;
  region: Region;
  visibility: "public" | "draft";
  isVerified: boolean;
}

const DEFAULT_PITCH_DETAILS: PitchDetails = {
  startupName: "",
  founderName: "",
  handle: "",
  oneLiner: "",
  tagsRaw: "",
  stage: "Pre-seed",
  sector: "SaaS",
  region: "US",
  visibility: "public",
  isVerified: false,
};

const PASS_REASONS = ["Not the right sector", "Too early stage", "Valuation concerns", "Competitive landscape", "Other"];

const COMMENTER_NAMES = [
  "Ava", "Liam", "Sophia", "Noah", "Mia", "Ethan", "Olivia", "Lucas",
  "Amara", "Kai", "Zara", "Felix", "Luna", "Ravi", "Isla", "Mateo",
  "Priya", "Oscar", "Nadia", "Theo", "Elena", "Jasper", "Yuna", "Dario",
  "Freya", "Idris",
];

const getCommenterName = (videoId: string, index: number) => {
  // Deterministic hash from videoId + index
  let hash = 0;
  const key = `${videoId}-${index}`;
  for (let i = 0; i < key.length; i++) hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
  return COMMENTER_NAMES[Math.abs(hash) % COMMENTER_NAMES.length];
};

const starterLikeCounts = Object.fromEntries(feed.map((item) => [item.id, item.likeCount]));
const starterComments = Object.fromEntries(feed.map((item) => [item.id, [...item.starterComments]]));

const Index = () => {
  const [failedVideos, setFailedVideos] = useState<Record<string, boolean>>({});
  const [activeTab, setActiveTab] = useState<NavTab>("Home");
  const [feedbackMessage, setFeedbackMessage] = useState("Home opened");
  const [likedVideos, setLikedVideos] = useState<Record<string, boolean>>({});
  const [savedVideos, setSavedVideos] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>(starterLikeCounts);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, string[]>>(starterComments);
  const [activeCommentVideoId, setActiveCommentVideoId] = useState<string | null>(null);
  const [activeDeck, setActiveDeck] = useState<{ id: string; title: string; src: string; founderName: string; startupName: string } | null>(null);
  const [commentInput, setCommentInput] = useState("");
  const [pollVotes, setPollVotes] = useState<Record<string, PollVote>>({});
  const [likeAnimatingId, setLikeAnimatingId] = useState<string | null>(null);
  const [saveAnimatingId, setSaveAnimatingId] = useState<string | null>(null);
  const [playPauseIconId, setPlayPauseIconId] = useState<string | null>(null);
  const [playPauseState, setPlayPauseState] = useState<"play" | "pause">("play");
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const feedScrollRef = useRef<HTMLDivElement | null>(null);
  const [filters, setFilters] = useState<Filters>(DEFAULT_FILTERS);
  const [searchState, setSearchState] = useState<SearchState>({ open: false, query: "" });
  const [showFilterSheet, setShowFilterSheet] = useState(false);

  // ── Inbox state ──
  const [inboxThreads, setInboxThreads] = useState<InboxThread[]>(defaultInboxThreads);
  const [selectedThreadId, setSelectedThreadId] = useState<string>(defaultInboxThreads[0].id);
  const [inboxReplyInput, setInboxReplyInput] = useState("");
  const [inboxView, setInboxView] = useState<"list" | "thread">("list");

  // ── Investor actions state ──
  const [investorMenuId, setInvestorMenuId] = useState<string | null>(null);
  const [pipelineIds, setPipelineIds] = useState<string[]>([]);
  const [passModalId, setPassModalId] = useState<string | null>(null);
  const [introModalId, setIntroModalId] = useState<string | null>(null);
  const [discoverSubTab, setDiscoverSubTab] = useState<"explore" | "pipeline">("explore");
  const longPressTimer = useRef<number | null>(null);
  const [currentVisibleId, setCurrentVisibleId] = useState<string>(feed[0].id);
  const [selectedPitchId, setSelectedPitchId] = useState<string>(feed[0].id);
  const [founderNotes, setFounderNotes] = useState<Record<string, string>>({});
  const [notesOpen, setNotesOpen] = useState(false);
  const [noteInput, setNoteInput] = useState("");
  const [founderProfileId, setFounderProfileId] = useState<string | null>(null);
  const [investorProfile, setInvestorProfile] = useState<InvestorProfile>(DEFAULT_INVESTOR_PROFILE);
  const [editingProfile, setEditingProfile] = useState(false);
  const [editProfileDraft, setEditProfileDraft] = useState<InvestorProfile>(DEFAULT_INVESTOR_PROFILE);

  // ── Create Pitch wizard state ──
  const [pitchStep, setPitchStep] = useState(1);
  const [pitchVideoUrl, setPitchVideoUrl] = useState<string | null>(null);
  const [pitchVideoSource, setPitchVideoSource] = useState<"upload" | "demo" | null>(null);
  const [pitchDeckUrl, setPitchDeckUrl] = useState<string | null>(null);
  const [pitchDeckSource, setPitchDeckSource] = useState<"upload" | "demo" | null>(null);
  const pitchFileInputRef = useRef<HTMLInputElement | null>(null);
  const pitchDeckInputRef = useRef<HTMLInputElement | null>(null);

  const demoVideos = useMemo(() => [
    { label: "Demo 1 — RefillRoute", src: videoSlide1 },
    { label: "Demo 2 — InvoiceGuard", src: videoSlide2 },
    { label: "Demo 3 — PlantPulse", src: videoSlide3 },
  ], []);

  const demoDecks = useMemo(() => [
    { label: "RefillRoute Deck", src: refillrouteDeckPdf },
    { label: "InvoiceGuard Deck", src: invoiceguardDeckPdf },
    { label: "PlantPulse Deck", src: plantpulseDeckPdf },
  ], []);

  const handlePitchFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (pitchVideoSource === "upload" && pitchVideoUrl) URL.revokeObjectURL(pitchVideoUrl);
    setPitchVideoUrl(URL.createObjectURL(file));
    setPitchVideoSource("upload");
  }, [pitchVideoSource, pitchVideoUrl]);

  const handleDemoSelect = useCallback((src: string) => {
    if (pitchVideoSource === "upload" && pitchVideoUrl) URL.revokeObjectURL(pitchVideoUrl);
    setPitchVideoUrl(src);
    setPitchVideoSource("demo");
  }, [pitchVideoSource, pitchVideoUrl]);

  const handleDeckFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (pitchDeckSource === "upload" && pitchDeckUrl) URL.revokeObjectURL(pitchDeckUrl);
    setPitchDeckUrl(URL.createObjectURL(file));
    setPitchDeckSource("upload");
  }, [pitchDeckSource, pitchDeckUrl]);

  const handleDemoDeckSelect = useCallback((src: string) => {
    if (pitchDeckSource === "upload" && pitchDeckUrl) URL.revokeObjectURL(pitchDeckUrl);
    setPitchDeckUrl(src);
    setPitchDeckSource("demo");
  }, [pitchDeckSource, pitchDeckUrl]);

  // ── Pitch details form state ──
  const [pitchDetails, setPitchDetails] = useState<PitchDetails>({ ...DEFAULT_PITCH_DETAILS });
  const [pitchFormErrors, setPitchFormErrors] = useState<Partial<Record<keyof PitchDetails, string>>>({});

  // ── User-created pitches (published) & drafts ──
  const [userPitches, setUserPitches] = useState<typeof feed>(() => {
    try {
      const s = localStorage.getItem(USER_PITCHES_STORAGE_KEY);
      const parsed = s ? JSON.parse(s) : [];
      // One-time cleanup: remove pitches with handle "@g"
      const cleaned = parsed.filter((p: any) => p.handle !== "@g");
      if (cleaned.length !== parsed.length) localStorage.setItem(USER_PITCHES_STORAGE_KEY, JSON.stringify(cleaned));
      return cleaned;
    } catch { return []; }
  });
  const [pitchDrafts, setPitchDrafts] = useState<Array<{ id: string; details: PitchDetails; videoUrl: string | null; deckUrl: string | null; createdAt: string }>>(() => {
    try { const s = localStorage.getItem(DRAFTS_STORAGE_KEY); return s ? JSON.parse(s) : []; } catch { return []; }
  });

  useEffect(() => { localStorage.setItem(USER_PITCHES_STORAGE_KEY, JSON.stringify(userPitches)); }, [userPitches]);
  useEffect(() => { localStorage.setItem(DRAFTS_STORAGE_KEY, JSON.stringify(pitchDrafts)); }, [pitchDrafts]);

  const allFeed = useMemo(() => [...userPitches, ...feed], [userPitches]);

  // ── Post tab sub-view: "wizard" or "drafts" ──
  const [postView, setPostView] = useState<"wizard" | "drafts">("wizard");
  const [showPreview, setShowPreview] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [showSuccessScreen, setShowSuccessScreen] = useState(false);
  const [lastPublishedPitchId, setLastPublishedPitchId] = useState<string | null>(null);

  const validatePitchDetails = useCallback(() => {
    const errors: Partial<Record<keyof PitchDetails, string>> = {};
    if (!pitchDetails.startupName.trim()) errors.startupName = "Required";
    if (!pitchDetails.founderName.trim()) errors.founderName = "Required";
    if (!pitchDetails.handle.trim()) errors.handle = "Required";
    else if (!pitchDetails.handle.trim().startsWith("@")) errors.handle = "Must start with @";
    if (!pitchDetails.oneLiner.trim()) errors.oneLiner = "Required";
    else if (pitchDetails.oneLiner.length > 120) errors.oneLiner = "Max 120 characters";
    setPitchFormErrors(errors);
    return Object.keys(errors).length === 0;
  }, [pitchDetails]);

  const handlePublishPitch = useCallback(() => {
    if (!validatePitchDetails()) return;
    const tags = pitchDetails.tagsRaw.split(",").map((t) => t.trim()).filter(Boolean).map((t) => t.startsWith("#") ? t : `#${t}`);
    const newPitch = {
      id: `pitch-user-${Date.now()}`,
      founderName: pitchDetails.founderName.trim(),
      startupName: pitchDetails.startupName.trim(),
      handle: pitchDetails.handle.trim(),
      role: "Founder & CEO",
      bio: pitchDetails.oneLiner.trim(),
      location: "",
      website: "",
      caption: pitchDetails.oneLiner.trim(),
      tags,
      likeCount: 0,
      starterComments: [] as string[],
      videoSrc: pitchVideoUrl ?? videoSlide1,
      deckPdfSrc: pitchDeckUrl ?? refillrouteDeckPdf,
      stage: pitchDetails.stage,
      sector: pitchDetails.sector,
      region: pitchDetails.region,
      isVerified: pitchDetails.isVerified,
      avatarImg: undefined,
      imageSrc: undefined as string | undefined,
      pitches: [{ title: "Pitch", status: "LIVE" as const, views: 0, saves: 0, deckOpens: 0 }],
    };
    setUserPitches((prev) => [newPitch, ...prev]);
    setShowPreview(false);
    setLastPublishedPitchId(newPitch.id);
    setShowSuccessScreen(true);
  }, [pitchDetails, pitchVideoUrl, pitchDeckUrl, validatePitchDetails]);

  const handleViewPublishedPitch = useCallback(() => {
    if (!lastPublishedPitchId) return;
    setShowSuccessScreen(false);
    setPitchDetails({ ...DEFAULT_PITCH_DETAILS });
    setActiveTab("Home");
    requestAnimationFrame(() => {
      const container = feedScrollRef.current;
      if (!container) return;
      const target = container.querySelector(`[data-pitch-id="${lastPublishedPitchId}"]`) as HTMLElement | null;
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentVisibleId(lastPublishedPitchId);
    });
  }, [lastPublishedPitchId]);

  const handleDiscardPitch = useCallback(() => {
    setShowDiscardConfirm(false);
    setPitchStep(1);
    if (pitchVideoSource === "upload" && pitchVideoUrl) URL.revokeObjectURL(pitchVideoUrl);
    setPitchVideoUrl(null);
    setPitchVideoSource(null);
    if (pitchDeckSource === "upload" && pitchDeckUrl) URL.revokeObjectURL(pitchDeckUrl);
    setPitchDeckUrl(null);
    setPitchDeckSource(null);
    setPitchDetails({ ...DEFAULT_PITCH_DETAILS });
    setPitchFormErrors({});
    setActiveTab("Home");
    toast("Pitch discarded");
  }, [pitchVideoSource, pitchVideoUrl, pitchDeckSource, pitchDeckUrl]);

  const handleSaveDraft = useCallback(() => {
    const draft = {
      id: `draft-${Date.now()}`,
      details: { ...pitchDetails },
      videoUrl: pitchVideoUrl,
      deckUrl: pitchDeckUrl,
      createdAt: new Date().toISOString(),
    };
    setPitchDrafts((prev) => [...prev, draft]);
    toast.success("Draft saved");
    // Stay on Post screen, reset wizard to step 1
    setPitchStep(1);
    setPitchVideoUrl(null);
    setPitchVideoSource(null);
    setPitchDeckUrl(null);
    setPitchDeckSource(null);
    setPitchDetails({ ...DEFAULT_PITCH_DETAILS });
    setPitchFormErrors({});
  }, [pitchDetails, pitchVideoUrl, pitchDeckUrl]);

  const handleEditDraft = useCallback((draftId: string) => {
    const draft = pitchDrafts.find((d) => d.id === draftId);
    if (!draft) return;
    setPitchDetails({ ...draft.details });
    setPitchVideoUrl(draft.videoUrl);
    setPitchVideoSource(draft.videoUrl ? "demo" : null);
    setPitchDeckUrl(draft.deckUrl);
    setPitchDeckSource(draft.deckUrl ? "demo" : null);
    setPitchStep(draft.videoUrl ? (draft.deckUrl ? 3 : 2) : 1);
    // Remove draft from list (it's now being edited)
    setPitchDrafts((prev) => prev.filter((d) => d.id !== draftId));
    setPostView("wizard");
  }, [pitchDrafts]);

  const handlePublishDraft = useCallback((draftId: string) => {
    const draft = pitchDrafts.find((d) => d.id === draftId);
    if (!draft) return;
    const d = draft.details;
    if (!d.startupName.trim() || !d.founderName.trim() || !d.handle.trim() || !d.oneLiner.trim()) {
      toast.error("Draft is missing required fields — edit it first");
      return;
    }
    const tags = d.tagsRaw.split(",").map((t) => t.trim()).filter(Boolean).map((t) => t.startsWith("#") ? t : `#${t}`);
    const newPitch = {
      id: `pitch-user-${Date.now()}`,
      founderName: d.founderName.trim(),
      startupName: d.startupName.trim(),
      handle: d.handle.trim(),
      role: "Founder & CEO",
      bio: d.oneLiner.trim(),
      location: "",
      website: "",
      caption: d.oneLiner.trim(),
      tags,
      likeCount: 0,
      starterComments: [] as string[],
      videoSrc: draft.videoUrl ?? videoSlide1,
      deckPdfSrc: draft.deckUrl ?? refillrouteDeckPdf,
      stage: d.stage,
      sector: d.sector,
      region: d.region,
      isVerified: d.isVerified,
      avatarImg: undefined,
      imageSrc: undefined as string | undefined,
      pitches: [{ title: "Pitch", status: "LIVE" as const, views: 0, saves: 0, deckOpens: 0 }],
    };
    setPitchDrafts((prev) => prev.filter((dr) => dr.id !== draftId));
    setUserPitches((prev) => [newPitch, ...prev]);
    toast.success(`${newPitch.startupName} is now live!`);
    setActiveTab("Home");
    requestAnimationFrame(() => {
      const container = feedScrollRef.current;
      if (!container) return;
      const target = container.querySelector(`[data-pitch-id="${newPitch.id}"]`) as HTMLElement | null;
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      setCurrentVisibleId(newPitch.id);
    });
  }, [pitchDrafts]);

  const handleDeleteDraft = useCallback((draftId: string) => {
    setPitchDrafts((prev) => prev.filter((d) => d.id !== draftId));
    toast.success("Draft deleted");
  }, []);

  // Reset wizard when leaving Post tab
  useEffect(() => {
    if (activeTab !== "Post") {
      setPitchStep(1);
      setPostView("wizard");
      setShowPreview(false);
      setShowDiscardConfirm(false);
      setShowSuccessScreen(false);
      setLastPublishedPitchId(null);
      if (pitchVideoSource === "upload" && pitchVideoUrl) URL.revokeObjectURL(pitchVideoUrl);
      setPitchVideoUrl(null);
      setPitchVideoSource(null);
      if (pitchDeckSource === "upload" && pitchDeckUrl) URL.revokeObjectURL(pitchDeckUrl);
      setPitchDeckUrl(null);
      setPitchDeckSource(null);
      setPitchDetails({ ...DEFAULT_PITCH_DETAILS });
      setPitchFormErrors({});
    }
  }, [activeTab]);

  const selectedFounder = useMemo(
    () => allFeed.find((f) => f.id === selectedPitchId) ?? allFeed[0],
    [selectedPitchId, allFeed],
  );

  const founderProfileData = useMemo(
    () => (founderProfileId ? allFeed.find((f) => f.id === founderProfileId) ?? null : null),
    [founderProfileId, allFeed],
  );

  const handleOpenFounderProfile = useCallback((pitchId: string) => {
    setSelectedPitchId(pitchId);
    setFounderProfileId(pitchId);
    setNotesOpen(false);
    try {
      const stored = window.localStorage.getItem(NOTES_STORAGE_KEY);
      const all = stored ? JSON.parse(stored) : {};
      setNoteInput(all[pitchId] ?? "");
      setFounderNotes(all);
    } catch { setNoteInput(""); }
  }, []);

  const selectedThread = useMemo(
    () => inboxThreads.find((t) => t.id === selectedThreadId) ?? null,
    [inboxThreads, selectedThreadId],
  );

  const filteredFeed = useMemo(() => {
    return allFeed.filter((item) => {
      if (filters.stage !== "All" && item.stage !== filters.stage) return false;
      if (filters.sector !== "All" && item.sector !== filters.sector) return false;
      if (filters.region !== "All" && item.region !== filters.region) return false;
      if (filters.verifiedOnly && !item.isVerified) return false;
      return true;
    });
  }, [filters, allFeed]);

  const activeCommentVideo = useMemo(
    () => allFeed.find((item) => item.id === activeCommentVideoId) ?? null,
    [activeCommentVideoId, allFeed],
  );

  // ── localStorage hydration ──
  useEffect(() => {
    if (typeof window === "undefined") return;
    try {
      const storedLiked = window.localStorage.getItem(LIKED_STORAGE_KEY);
      const storedSaved = window.localStorage.getItem(SAVED_STORAGE_KEY);
      const storedLikeCounts = window.localStorage.getItem(LIKE_COUNTS_STORAGE_KEY);
      const storedComments = window.localStorage.getItem(COMMENTS_STORAGE_KEY);
      const storedInbox = window.localStorage.getItem(INBOX_STORAGE_KEY);
      const storedPipeline = window.localStorage.getItem(PIPELINE_STORAGE_KEY);

      if (storedLiked) setLikedVideos(JSON.parse(storedLiked));
      if (storedSaved) setSavedVideos(JSON.parse(storedSaved));
      if (storedLikeCounts) setLikeCounts({ ...starterLikeCounts, ...JSON.parse(storedLikeCounts) });
      if (storedComments) setCommentsByVideo({ ...starterComments, ...JSON.parse(storedComments) });
      if (storedPipeline) {
        const parsed = JSON.parse(storedPipeline);
        if (Array.isArray(parsed)) setPipelineIds(parsed);
      }
      const storedPollVotes = window.localStorage.getItem(POLL_VOTES_STORAGE_KEY);
      if (storedPollVotes) setPollVotes(JSON.parse(storedPollVotes));
      const storedInvestorProfile = window.localStorage.getItem(INVESTOR_PROFILE_STORAGE_KEY);
      if (storedInvestorProfile) setInvestorProfile({ ...DEFAULT_INVESTOR_PROFILE, ...JSON.parse(storedInvestorProfile) });
      const storedNotes = window.localStorage.getItem(NOTES_STORAGE_KEY);
      if (storedNotes) setFounderNotes(JSON.parse(storedNotes));
      if (storedInbox) {
        const parsed = JSON.parse(storedInbox) as InboxThread[];
        if (Array.isArray(parsed) && parsed.length > 0) {
          setInboxThreads(parsed);
          setSelectedThreadId(parsed[0].id);
        }
      }
    } catch {
      // ignore corrupted localStorage
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => setFeedbackMessage(""), 1600);
    return () => window.clearTimeout(timer);
  }, [feedbackMessage]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LIKED_STORAGE_KEY, JSON.stringify(likedVideos));
  }, [likedVideos]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(savedVideos));
  }, [savedVideos]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(LIKE_COUNTS_STORAGE_KEY, JSON.stringify(likeCounts));
  }, [likeCounts]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(COMMENTS_STORAGE_KEY, JSON.stringify(commentsByVideo));
  }, [commentsByVideo]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(inboxThreads));
  }, [inboxThreads]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(PIPELINE_STORAGE_KEY, JSON.stringify(pipelineIds));
  }, [pipelineIds]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(POLL_VOTES_STORAGE_KEY, JSON.stringify(pollVotes));
  }, [pollVotes]);

  const handlePollVote = (pitchId: string, choice: "yes" | "no") => {
    if (pollVotes[pitchId]) return;
    // Seeded demo numbers from pitch id
    let h = 0;
    for (let i = 0; i < pitchId.length; i++) h = ((h << 5) - h + pitchId.charCodeAt(i)) | 0;
    const ah = Math.abs(h);
    const invYes = 55 + (ah % 30);            // 55-84%
    const invTotal = 40 + (ah % 60);           // 40-99
    const fdrYes = 60 + ((ah >> 4) % 28);      // 60-87%
    const fdrTotal = 20 + ((ah >> 8) % 40);     // 20-59
    setPollVotes((prev) => ({
      ...prev,
      [pitchId]: {
        choice,
        investorYesPct: invYes, investorNoPct: 100 - invYes, investorTotal: invTotal,
        founderYesPct: fdrYes, founderNoPct: 100 - fdrYes, founderTotal: fdrTotal,
      },
    }));
  };


  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        if (founderProfileId) {
          setFounderProfileId(null);
          return;
        }
        setActiveCommentVideoId(null);
        setActiveDeck(null);
        setShowFilterSheet(false);
        setInvestorMenuId(null);
        setPassModalId(null);
        setIntroModalId(null);
        if (activeTab === "Inbox") {
          if (inboxView === "thread") {
            setInboxView("list");
          } else {
            setActiveTab("Home");
          }
        } else if (activeTab === "Profile" || activeTab === "Post") {
          setActiveTab("Home");
        }
      }
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [activeTab, founderProfileId]);

  // Auto-play the currently visible video and pause all others
  useEffect(() => {
    Object.entries(videoRefs.current).forEach(([id, video]) => {
      if (!video) return;
      if (id === currentVisibleId) {
        video.play().catch(() => {});
      } else {
        video.pause();
      }
    });
  }, [currentVisibleId]);

  const handleVideoError = (id: string) => {
    setFailedVideos((current) => (current[id] ? current : { ...current, [id]: true }));
  };

  const handleNavClick = (tab: NavTab) => {
    setActiveTab(tab);
    setFeedbackMessage(`${tab} opened`);
    if (tab === "Discover") {
      setSearchState({ open: false, query: "" });
    }
    if (tab === "Inbox") {
      setInboxView("list");
      setSelectedThreadId(inboxThreads[0]?.id ?? "");
    }
  };

  const handleTopIconClick = (index: number) => {
    if (index === 0) {
      setSearchState({ open: true, query: "" });
      return;
    }
    if (index === 1) {
      setShowFilterSheet(true);
      return;
    }
    if (index === 2) {
      if (currentVisibleId) setInvestorMenuId(currentVisibleId);
      return;
    }
  };

  const handleSearchSubmit = () => {
    const q = searchState.query.trim().toLowerCase();
    setSearchState({ open: false, query: "" });
    if (!q) return;
    // Filter feed by search query matching tags, caption, startup name, or founder name
    setActiveTab("Discover");
    setDiscoverSubTab("explore");
  };

  const handleTagClick = useCallback((tag: string) => {
    setSearchState({ open: false, query: tag });
    setActiveTab("Discover");
    setDiscoverSubTab("explore");
  }, []);

  const handleDeckOpen = (item: FeedItem) => {
    setActiveDeck({
      id: item.id,
      title: `${item.startupName} deck`,
      src: item.deckPdfSrc,
      founderName: item.founderName,
      startupName: item.startupName,
    });
    setFeedbackMessage(`${item.startupName} deck opened`);
  };

  const handleClosePanels = () => {
    setActiveTab("Home");
  };

  const handleVideoTap = useCallback((itemId: string) => {
    const video = videoRefs.current[itemId];
    if (!video) return;
    if (video.paused) {
      video.play();
      setPlayPauseState("play");
    } else {
      video.pause();
      setPlayPauseState("pause");
    }
    setPlayPauseIconId(itemId);
    setTimeout(() => setPlayPauseIconId(null), 800);
  }, []);

  const handleDiscoverCardClick = useCallback((itemId: string) => {
    setActiveTab("Home");
    requestAnimationFrame(() => {
      const container = feedScrollRef.current;
      if (!container) return;
      const target = container.querySelector(`[data-pitch-id="${itemId}"]`) as HTMLElement | null;
      target?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  const handleLikeToggle = (item: FeedItem) => {
    const isLiked = Boolean(likedVideos[item.id]);
    setLikedVideos((current) => ({ ...current, [item.id]: !isLiked }));
    setLikeCounts((current) => ({
      ...current,
      [item.id]: Math.max((current[item.id] ?? item.likeCount) + (isLiked ? -1 : 1), 0),
    }));
    setLikeAnimatingId(item.id);
    setTimeout(() => setLikeAnimatingId(null), 400);
  };

  const handleSaveToggle = (item: FeedItem) => {
    const currentlySaved = pipelineIds.includes(item.id);
    const nextSaved = !currentlySaved;

    setPipelineIds((prev) =>
      nextSaved ? (prev.includes(item.id) ? prev : [...prev, item.id]) : prev.filter((id) => id !== item.id),
    );
    setSavedVideos((current) => ({ ...current, [item.id]: nextSaved }));

    setFeedbackMessage(nextSaved ? `${item.startupName} saved to pipeline` : `${item.startupName} removed from pipeline`);
    setSaveAnimatingId(item.id);
    setTimeout(() => setSaveAnimatingId(null), 400);
  };

  const handleShare = async (item: FeedItem) => {
    const shareUrl = `${window.location.origin}/?v=${item.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied", { position: "bottom-center", duration: 2000, className: "share-toast" });
    } catch {
      toast.error("Copy failed", { position: "bottom-center" });
    }
  };

  // ── Investor actions ──

  const handleSaveToPipeline = (item: FeedItem) => {
    setInvestorMenuId(null);
    if (pipelineIds.includes(item.id)) {
      toast("Already in pipeline", { position: "bottom-center" });
      return;
    }
    setPipelineIds((prev) => [...prev, item.id]);
    setSavedVideos((current) => ({ ...current, [item.id]: true }));
    toast.success(`${item.startupName} saved to pipeline`, { position: "bottom-center", duration: 2000 });
  };

  const handleShareWithPartner = async (item: FeedItem) => {
    setInvestorMenuId(null);
    const shareUrl = `${window.location.origin}/?v=${item.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied — share with your partner", { position: "bottom-center", duration: 2500 });
    } catch {
      toast.error("Copy failed", { position: "bottom-center" });
    }
  };

  const handlePass = (reason: string) => {
    const item = allFeed.find((f) => f.id === passModalId);
    setPassModalId(null);
    setInvestorMenuId(null);
    toast(`Passed on ${item?.startupName ?? "pitch"}${reason ? `: ${reason}` : ""}`, { position: "bottom-center", duration: 2000 });
  };

  const handleRequestIntro = (item: FeedItem) => {
    setInvestorMenuId(null);
    setIntroModalId(item.id);
    setTimeout(() => setIntroModalId(null), 2200);
  };

  const handleLongPressStart = (itemId: string) => {
    longPressTimer.current = window.setTimeout(() => {
      setInvestorMenuId(itemId);
    }, 500);
  };

  const handleLongPressEnd = () => {
    if (longPressTimer.current) {
      window.clearTimeout(longPressTimer.current);
      longPressTimer.current = null;
    }
  };

  const pipelineFeed = useMemo(() => allFeed.filter((item) => pipelineIds.includes(item.id)), [pipelineIds, allFeed]);

  const handleOpenComments = (itemId: string) => {
    setActiveCommentVideoId(itemId);
    setCommentInput("");
  };

  const handleCloseComments = () => {
    setActiveCommentVideoId(null);
    setCommentInput("");
  };

  const handleAddComment = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextComment = commentInput.trim();
    if (!activeCommentVideoId || !nextComment) return;
    setCommentsByVideo((current) => ({
      ...current,
      [activeCommentVideoId]: [...(current[activeCommentVideoId] ?? []), nextComment],
    }));
    setCommentInput("");
    toast.success("Comment added");
    setFeedbackMessage("Comment added");
  };

  // ── Message founder ──

  const handleMessageFounder = useCallback((founderName: string, startupName: string) => {
    const draftText = `Hi ${founderName}, saw your ${startupName} pitch. Interested to learn more. Can you share traction + next steps?`;
    // Check if a thread with this founder already exists
    const existingThread = inboxThreads.find((t) => t.name === founderName);
    if (existingThread) {
      setSelectedThreadId(existingThread.id);
      // Only prefill greeting if conversation is empty
      if (existingThread.conversation.length === 0) {
        setInboxReplyInput(draftText);
      } else {
        setInboxReplyInput("");
      }
    } else {
      const newThread: InboxThread = {
        id: `msg-founder-${Date.now()}`,
        name: founderName,
        snippet: draftText.slice(0, 60) + "…",
        conversation: [],
      };
      setInboxThreads((prev) => [newThread, ...prev]);
      setSelectedThreadId(newThread.id);
      setInboxReplyInput(draftText);
    }
    setActiveDeck(null);
    setActiveTab("Inbox");
    setInboxView("thread");
    setFeedbackMessage(`Drafting message to ${founderName}`);
  }, [inboxThreads]);

  const handleSendInboxReply = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = inboxReplyInput.trim();
    if (!selectedThreadId || !text) return;

    setInboxThreads((prev) =>
      prev.map((thread) => {
        if (thread.id !== selectedThreadId) return thread;
        const newConversation = [...thread.conversation, { from: "you" as const, text }];
        return { ...thread, conversation: newConversation, snippet: text.slice(0, 60) };
      }),
    );
    setInboxReplyInput("");
    toast.success("Message sent", { position: "bottom-center", duration: 1500 });
  };

  return (
    <main className="landing-root" id="top">
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <a href="#top" className="landing-brand">Ventura</a>
          <nav className="landing-nav-links" aria-label="Primary">
            <a href="#product">Product</a>
            <a href="#founders">For Founders</a>
            <a href="#investors">For Investors</a>
            <a href="#technology">Technology</a>
            <a href="#contact">Contact</a>
          </nav>
          <a href="#contact" className="landing-btn landing-btn-primary landing-nav-cta">Join waitlist</a>
        </div>
      </header>

      <section className="landing-hero">
        <div className="landing-hero-text">
          <h1 className="landing-hero-title">Pitch-native startup discovery</h1>
          <p className="landing-hero-sub">
            Ventura helps founders present their startups through structured short-form pitch videos, while investors discover and evaluate relevant startups faster.
          </p>
          <div className="landing-hero-buttons">
            <a href="#contact" className="landing-btn landing-btn-primary">Join waitlist</a>
            <a href="#product" className="landing-btn landing-btn-ghost">View product demo</a>
          </div>
        </div>

        <div className="landing-hero-phone page-shell">
          <div className="ambient-orb ambient-orb-left" aria-hidden="true" />
          <div className="ambient-orb ambient-orb-right" aria-hidden="true" />
          <div className="content-wrap">
        {/* ── Phone mockup ── */}
        <div className="phone-stage">
          <div className="phone-glow" aria-hidden="true" />
          <div className="phone-device" role="img" aria-label="iPhone frame with a vertical founder pitch video feed">
            <div className="phone-notch" aria-hidden="true" />
            <div className="phone-side-button phone-side-button-top" aria-hidden="true" />
            <div className="phone-side-button phone-side-button-bottom" aria-hidden="true" />
            <div className="phone-power-button" aria-hidden="true" />

            <div className="phone-screen">
              <div className="feed-shell">
                <span className="topbar-time-notch">9:41</span>
                <header className="phone-topbar phone-topbar-overlay" aria-label="Top bar placeholder">
                  <div className="icon-row" style={{ marginLeft: "auto" }}>
                    {topIcons.map((Icon, index) => (
                      <button
                        className="icon-chip icon-chip-button"
                        key={index}
                        onClick={() => handleTopIconClick(index)}
                        type="button"
                        aria-label={`Top action ${index + 1}`}
                      >
                        <Icon className="phone-icon" aria-hidden="true" />
                      </button>
                    ))}
                  </div>
                </header>

                {/* Search bar */}
                {searchState.open && (
                  <div className="search-bar-overlay" onClick={() => setSearchState({ open: false, query: "" })}>
                    <form className="search-bar" onClick={(e) => e.stopPropagation()} onSubmit={(e) => { e.preventDefault(); handleSearchSubmit(); }}>
                      <Search size={14} className="search-bar-icon" />
                      <input
                        className="search-bar-input"
                        autoFocus
                        placeholder="Search startups, tags…"
                        value={searchState.query}
                        onChange={(e) => setSearchState((s) => ({ ...s, query: e.target.value }))}
                      />
                      <button className="search-bar-btn" type="submit">Search</button>
                      <button className="search-bar-close" type="button" onClick={() => setSearchState({ open: false, query: "" })}>
                        <X size={14} />
                      </button>
                    </form>
                  </div>
                )}

                {feedbackMessage ? (
                  <div className="feedback-pill" role="status" aria-live="polite">
                    {feedbackMessage}
                  </div>
                ) : null}

                <div
                  className="feed-scroll"
                  ref={feedScrollRef}
                  aria-label="Founder pitch feed"
                  onScroll={(e) => {
                    const container = e.currentTarget;
                    const children = container.querySelectorAll("[data-pitch-id]");
                    let closestId = currentVisibleId;
                    let closestDist = Infinity;
                    children.forEach((child) => {
                      const rect = (child as HTMLElement).getBoundingClientRect();
                      const containerRect = container.getBoundingClientRect();
                      const dist = Math.abs(rect.top - containerRect.top);
                      if (dist < closestDist) {
                        closestDist = dist;
                        closestId = (child as HTMLElement).dataset.pitchId ?? closestId;
                      }
                    });
                    if (closestId !== currentVisibleId) setCurrentVisibleId(closestId);
                  }}
                >
                  {filteredFeed.map((item) => {
                    const videoFailed = failedVideos[item.id];
                    const isLiked = Boolean(likedVideos[item.id]);
                    const isSaved = pipelineIds.includes(item.id);
                    const commentCount = commentsByVideo[item.id]?.length ?? item.starterComments.length;

                    return (
                      <article className="feed-item" key={item.id} data-pitch-id={item.id}>
                        <div
                          className="feed-media"
                          onClick={() => handleVideoTap(item.id)}
                          onTouchStart={() => handleLongPressStart(item.id)}
                          onTouchEnd={handleLongPressEnd}
                          onMouseDown={() => handleLongPressStart(item.id)}
                          onMouseUp={handleLongPressEnd}
                          onMouseLeave={handleLongPressEnd}
                        >
                          <div className="feed-gradient" aria-hidden="true" />
                          {item.imageSrc ? (
                            <img
                              src={item.imageSrc}
                              alt={item.startupName}
                              className="feed-video"
                              draggable={false}
                            />
                          ) : (
                            <video
                              autoPlay
                              className={videoFailed ? "feed-video feed-video-hidden" : "feed-video"}
                              loop
                              onError={() => handleVideoError(item.id)}
                              playsInline
                              preload="metadata"
                              ref={(el) => { videoRefs.current[item.id] = el; }}
                              src={item.videoSrc}
                            />
                          )}
                          <div className="feed-shade" aria-hidden="true" />

                          {playPauseIconId === item.id && (
                            <div className="play-pause-feedback" aria-hidden="true">
                              {playPauseState === "pause" ? (
                                <Pause className="play-pause-icon" />
                              ) : (
                                <Play className="play-pause-icon" />
                              )}
                            </div>
                          )}

                          {videoFailed && (
                            <div className="feed-fallback" role="status" aria-live="polite">
                              <p className="feed-fallback-eyebrow">Fallback preview</p>
                              <h2 className="feed-fallback-title">{item.startupName}</h2>
                              <p className="feed-fallback-copy">Video unavailable — using placeholder source {item.videoSrc}</p>
                            </div>
                          )}

                          <div className="feed-actions" aria-label="Video actions" onClick={(e) => e.stopPropagation()}>
                            <button
                              className={`action-pill ${isLiked ? "action-pill-active" : ""} ${likeAnimatingId === item.id ? "action-pop" : ""}`}
                              onClick={() => handleLikeToggle(item)}
                              type="button"
                              aria-label={`Like ${item.startupName}`}
                              aria-pressed={isLiked}
                            >
                              <Heart className="action-icon" aria-hidden="true" fill={isLiked ? "currentColor" : "none"} />
                              <span className="action-count">{likeCounts[item.id] ?? item.likeCount}</span>
                              <span className="action-label">Like</span>
                            </button>

                            <button
                              className="action-pill"
                              onClick={() => handleOpenComments(item.id)}
                              type="button"
                              aria-label={`Comment on ${item.startupName}`}
                            >
                              <MessageCircle className="action-icon" aria-hidden="true" />
                              <span className="action-count">{commentCount}</span>
                              <span className="action-label">Comment</span>
                            </button>

                            <button
                              className="action-pill"
                              onClick={() => handleShare(item)}
                              type="button"
                              aria-label={`Share ${item.startupName}`}
                            >
                              <Send className="action-icon" aria-hidden="true" />
                              <span className="action-label">Share</span>
                            </button>

                            <button
                              className="action-pill"
                              onClick={() => handleMessageFounder(item.founderName, item.startupName)}
                              type="button"
                              aria-label={`Message ${item.founderName}`}
                            >
                              <Mail className="action-icon" aria-hidden="true" />
                              <span className="action-label">Message</span>
                            </button>

                          </div>

                          <div className="feed-meta">
                            <div className="video-badge">
                              <Clapperboard className="video-badge-icon" aria-hidden="true" />
                              <span>Founder reel</span>
                            </div>

                            <div className="feed-bottom-row">
                              <div className="feed-copy">
                                <div onClick={(e) => { e.stopPropagation(); handleOpenFounderProfile(item.id); }} className="cursor-pointer">
                                  <p className="feed-handle">
                                    {item.handle}
                                    {item.isVerified && (
                                      <span className="verified-badge">
                                        <ShieldCheck size={16} />
                                      </span>
                                    )}
                                  </p>
                                  <p className="feed-founder">{item.founderName}</p>
                                  <p className="feed-startup">{item.startupName}</p>
                                </div>

                                <p className="feed-caption">{item.caption}</p>

                                <div className="tag-row" aria-label="Video tags">
                                  {item.tags.map((tag) => (
                                    <button className="tag-pill tag-pill-clickable" key={tag} type="button" onClick={(e) => { e.stopPropagation(); handleTagClick(tag); }}>
                                      {tag}
                                    </button>
                                  ))}
                                </div>
                                {item.id === "pitch-3" && (
                                  <span className="sponsored-label">Sponsored</span>
                                )}
                              </div>

                              <button
                                className="deck-pill"
                                onClick={() => handleDeckOpen(item)}
                                type="button"
                                aria-label={`Open ${item.startupName} deck`}
                              >
                                <span>DECK</span>
                              </button>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>

                <nav className="phone-navbar phone-navbar-overlay" aria-label="Bottom navigation">
                  {navItems.map(({ id, label, icon: Icon }) => {
                    const isActive = activeTab === id;
                    return (
                      <button
                        className={isActive ? "nav-pill nav-pill-active" : "nav-pill"}
                        key={id}
                        onClick={() => handleNavClick(id)}
                        type="button"
                        aria-label={label}
                        aria-pressed={isActive}
                      >
                        <Icon className="phone-icon nav-icon" aria-hidden="true" />
                        <span className="nav-text">{label}</span>
                      </button>
                    );
                  })}
                </nav>

                {/* ── Create Pitch (Post) full-screen view ── */}
                {activeTab === "Post" ? (
                  <div className="profile-fullscreen" aria-labelledby="create-pitch-title">
                    {/* ── Success screen ── */}
                    {showSuccessScreen ? (
                      <div className="pitch-success-screen">
                        <div className="pitch-success-icon"><Rocket size={40} /></div>
                        <h2 className="pitch-success-title">Pitch is live! 🎉</h2>
                        <p className="pitch-success-sub">{pitchDetails.startupName || "Your pitch"} is now in the feed.</p>
                        <div className="pitch-success-actions">
                          <button className="create-pitch-start-btn" type="button" onClick={handleViewPublishedPitch}>
                            <Eye size={16} /> View pitch
                          </button>
                          <button className="pitch-draft-btn" type="button" onClick={() => { setShowSuccessScreen(false); setPitchDetails({ ...DEFAULT_PITCH_DETAILS }); setActiveTab("Inbox"); }}>
                            <Mail size={16} /> Message inbox
                          </button>
                        </div>
                      </div>
                    ) : (
                    <>
                    <header className="profile-fs-header">
                      <button className="inbox-fs-back" onClick={() => {
                        if (postView === "drafts") { setPostView("wizard"); return; }
                        const hasContent = pitchVideoUrl || pitchDeckUrl || pitchDetails.startupName.trim();
                        if (hasContent) { setShowDiscardConfirm(true); } else { setActiveTab("Home"); }
                      }} type="button" aria-label="Back">
                        <ArrowLeft size={20} />
                      </button>
                      <h2 className="profile-fs-title" id="create-pitch-title">{postView === "drafts" ? "Drafts" : "Create pitch"}</h2>
                      {postView === "wizard" && <span className="pitch-step-indicator">{pitchStep} / 3</span>}
                    </header>

                    {/* ── Progress bar ── */}
                    {postView === "wizard" && (
                      <div className="pitch-progress-bar">
                        <div className="pitch-progress-track">
                          <div className="pitch-progress-fill" style={{ width: `${(pitchStep / 3) * 100}%` }} />
                        </div>
                        <div className="pitch-progress-labels">
                          {["Video", "Deck", "Details"].map((label, i) => (
                            <span key={label} className={`pitch-progress-label ${pitchStep > i ? "pitch-progress-label-done" : pitchStep === i + 1 ? "pitch-progress-label-active" : ""}`}>
                              {pitchStep > i + 1 ? <Check size={10} /> : null} {label}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="profile-fs-scroll">
                      {postView === "wizard" ? (
                      <div className="create-pitch-container">
                        {pitchStep === 1 && (
                          <>
                            <p className="create-pitch-step-title">Video</p>
                            <p className="create-pitch-subheader">Record or upload your pitch video</p>

                            {/* Upload option */}
                            <input
                              ref={pitchFileInputRef}
                              type="file"
                              accept="video/mp4,video/*"
                              className="hidden"
                              onChange={handlePitchFileChange}
                            />
                            <button
                              className="create-pitch-start-btn"
                              type="button"
                              onClick={() => pitchFileInputRef.current?.click()}
                            >
                              <CirclePlus size={20} />
                              <span>Upload MP4</span>
                            </button>

                            {/* Demo video selector */}
                            <div className="pitch-demo-selector">
                              <p className="pitch-demo-label">Or use a demo video</p>
                              <div className="pitch-demo-options">
                                {demoVideos.map((d) => (
                                  <button
                                    key={d.src}
                                    className={`pitch-demo-chip ${pitchVideoSource === "demo" && pitchVideoUrl === d.src ? "pitch-demo-chip-active" : ""}`}
                                    type="button"
                                    onClick={() => handleDemoSelect(d.src)}
                                  >
                                    {d.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Video preview */}
                            {pitchVideoUrl && (
                              <div className="pitch-video-preview">
                                <video
                                  src={pitchVideoUrl}
                                  muted
                                  loop
                                  playsInline
                                  autoPlay
                                  className="pitch-video-player"
                                />
                              </div>
                            )}

                            {/* Navigation */}
                            <div className="pitch-wizard-nav">
                              <button
                                className="create-pitch-drafts-btn"
                                type="button"
                                onClick={() => setPostView("drafts")}
                              >
                                View drafts{pitchDrafts.length > 0 ? ` (${pitchDrafts.length})` : ""}
                              </button>
                              <button
                                className="create-pitch-start-btn"
                                type="button"
                                disabled={!pitchVideoUrl}
                                onClick={() => setPitchStep(2)}
                              >
                                Next
                              </button>
                            </div>
                          </>
                        )}

                        {pitchStep === 2 && (
                          <>
                            <p className="create-pitch-step-title">Deck</p>
                            <p className="create-pitch-subheader">Attach your pitch deck PDF</p>

                            {/* Upload option */}
                            <input
                              ref={pitchDeckInputRef}
                              type="file"
                              accept="application/pdf"
                              className="hidden"
                              onChange={handleDeckFileChange}
                            />
                            <button
                              className="create-pitch-start-btn"
                              type="button"
                              onClick={() => pitchDeckInputRef.current?.click()}
                            >
                              <CirclePlus size={20} />
                              <span>Upload PDF</span>
                            </button>

                            {/* Demo deck selector */}
                            <div className="pitch-demo-selector">
                              <p className="pitch-demo-label">Or use a demo deck</p>
                              <div className="pitch-demo-options">
                                {demoDecks.map((d) => (
                                  <button
                                    key={d.src}
                                    className={`pitch-demo-chip ${pitchDeckSource === "demo" && pitchDeckUrl === d.src ? "pitch-demo-chip-active" : ""}`}
                                    type="button"
                                    onClick={() => handleDemoDeckSelect(d.src)}
                                  >
                                    {d.label}
                                  </button>
                                ))}
                              </div>
                            </div>

                            {/* Deck selected confirmation + test open */}
                            {pitchDeckUrl && (
                              <div className="pitch-deck-confirm">
                                <span className="pitch-deck-confirm-text">✓ Deck attached</span>
                                <button
                                  className="pitch-deck-test-btn"
                                  type="button"
                                  onClick={() => window.open(pitchDeckUrl, "_blank")}
                                >
                                  <ExternalLink size={14} />
                                  <span>Test open</span>
                                </button>
                              </div>
                            )}

                            {/* Navigation */}
                            <div className="pitch-wizard-nav">
                              <button className="pitch-back-btn" type="button" onClick={() => setPitchStep(1)}>Back</button>
                              <button
                                className="create-pitch-start-btn"
                                type="button"
                                disabled={!pitchDeckUrl}
                                onClick={() => setPitchStep(3)}
                              >
                                Next
                              </button>
                            </div>
                          </>
                        )}

                        {pitchStep === 3 && (
                          <>
                            <p className="create-pitch-step-title">Details</p>
                            <p className="create-pitch-subheader">Fill in your pitch details</p>

                            <div className="pitch-form">
                              <label className="pitch-field">
                                <span className="pitch-field-label">Startup name *</span>
                                <input className={`pitch-field-input ${pitchFormErrors.startupName ? "pitch-field-error" : ""}`} type="text" placeholder="e.g. RefillRoute" value={pitchDetails.startupName} onChange={(e) => setPitchDetails((p) => ({ ...p, startupName: e.target.value }))} />
                                {pitchFormErrors.startupName && <span className="pitch-error-text">{pitchFormErrors.startupName}</span>}
                              </label>

                              <label className="pitch-field">
                                <span className="pitch-field-label">Founder name *</span>
                                <input className={`pitch-field-input ${pitchFormErrors.founderName ? "pitch-field-error" : ""}`} type="text" placeholder="e.g. Maya Chen" value={pitchDetails.founderName} onChange={(e) => setPitchDetails((p) => ({ ...p, founderName: e.target.value }))} />
                                {pitchFormErrors.founderName && <span className="pitch-error-text">{pitchFormErrors.founderName}</span>}
                              </label>

                              <label className="pitch-field">
                                <span className="pitch-field-label">Handle *</span>
                                <input className={`pitch-field-input ${pitchFormErrors.handle ? "pitch-field-error" : ""}`} type="text" placeholder="@yourhandle" value={pitchDetails.handle} onChange={(e) => setPitchDetails((p) => ({ ...p, handle: e.target.value }))} />
                                {pitchFormErrors.handle && <span className="pitch-error-text">{pitchFormErrors.handle}</span>}
                              </label>

                              <label className="pitch-field">
                                <span className="pitch-field-label">One-liner * <span className="pitch-char-count">{pitchDetails.oneLiner.length}/120</span></span>
                                <input className={`pitch-field-input ${pitchFormErrors.oneLiner ? "pitch-field-error" : ""}`} type="text" maxLength={120} placeholder="What does your startup do?" value={pitchDetails.oneLiner} onChange={(e) => setPitchDetails((p) => ({ ...p, oneLiner: e.target.value }))} />
                                {pitchFormErrors.oneLiner && <span className="pitch-error-text">{pitchFormErrors.oneLiner}</span>}
                              </label>

                              <label className="pitch-field">
                                <span className="pitch-field-label">Tags (comma-separated)</span>
                                <input className="pitch-field-input" type="text" placeholder="#fintech, #b2b, #saas" value={pitchDetails.tagsRaw} onChange={(e) => setPitchDetails((p) => ({ ...p, tagsRaw: e.target.value }))} />
                                {pitchDetails.tagsRaw && (
                                  <div className="pitch-tag-pills">
                                    {pitchDetails.tagsRaw.split(",").map((t) => t.trim()).filter(Boolean).map((t, i) => (
                                      <span className="pitch-tag-pill" key={i}>{t.startsWith("#") ? t : `#${t}`}</span>
                                    ))}
                                  </div>
                                )}
                              </label>

                              <div className="pitch-field">
                                <span className="pitch-field-label">Stage</span>
                                <div className="filter-chips">
                                  {STAGES.map((s) => (
                                    <button key={s} className={`filter-chip ${pitchDetails.stage === s ? "filter-chip-active" : ""}`} type="button" onClick={() => setPitchDetails((p) => ({ ...p, stage: s }))}>{s}</button>
                                  ))}
                                </div>
                              </div>

                              <div className="pitch-field">
                                <span className="pitch-field-label">Sector</span>
                                <div className="filter-chips">
                                  {SECTORS.map((s) => (
                                    <button key={s} className={`filter-chip ${pitchDetails.sector === s ? "filter-chip-active" : ""}`} type="button" onClick={() => setPitchDetails((p) => ({ ...p, sector: s }))}>{s}</button>
                                  ))}
                                </div>
                              </div>

                              <div className="pitch-field">
                                <span className="pitch-field-label">Region</span>
                                <div className="filter-chips">
                                  {REGIONS.map((s) => (
                                    <button key={s} className={`filter-chip ${pitchDetails.region === s ? "filter-chip-active" : ""}`} type="button" onClick={() => setPitchDetails((p) => ({ ...p, region: s }))}>{s}</button>
                                  ))}
                                </div>
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="pitch-wizard-nav-final-wrap">
                              <button className="pitch-back-btn" type="button" onClick={() => setPitchStep(2)}>Back</button>
                              <button className="pitch-draft-btn" type="button" onClick={handleSaveDraft}>Save draft</button>
                              <button className="create-pitch-start-btn" type="button" onClick={() => { if (validatePitchDetails()) setShowPreview(true); }}>Preview & Publish</button>
                            </div>
                          </>
                        )}
                      </div>
                      ) : (
                      <div className="create-pitch-container">
                        {pitchDrafts.length === 0 ? (
                          <div className="pitch-drafts-empty">
                            <FolderKanban size={32} className="pipeline-empty-icon" />
                            <p>No drafts yet.</p>
                            <p className="pipeline-empty-hint">Save a pitch as draft to see it here.</p>
                          </div>
                        ) : (
                          <div className="pitch-drafts-list">
                            {pitchDrafts.map((draft) => (
                              <div className="pitch-draft-card" key={draft.id}>
                                <div className="pitch-draft-card-info">
                                  <p className="pitch-draft-card-title">{draft.details.startupName || "Untitled"}</p>
                                  <p className="pitch-draft-card-meta">
                                    {draft.details.founderName || "—"} · {draft.details.stage} · {new Date(draft.createdAt).toLocaleDateString()}
                                  </p>
                                </div>
                                <div className="pitch-draft-card-actions">
                                  <button className="pitch-draft-action-btn" type="button" onClick={() => handleEditDraft(draft.id)}>Edit</button>
                                  <button className="pitch-draft-action-btn pitch-draft-publish-btn" type="button" onClick={() => handlePublishDraft(draft.id)}>Publish</button>
                                  <button className="pitch-draft-action-btn pitch-draft-delete-btn" type="button" onClick={() => handleDeleteDraft(draft.id)}>
                                    <X size={14} />
                                  </button>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                        <button className="create-pitch-start-btn" type="button" onClick={() => setPostView("wizard")} style={{ marginTop: "16px" }}>
                          <CirclePlus size={20} />
                          <span>New pitch</span>
                        </button>
                      </div>
                      )}
                    </div>

                    {/* ── Preview modal ── */}
                    {showPreview && (
                      <div className="pitch-preview-overlay" onClick={() => setShowPreview(false)}>
                        <div className="pitch-preview-modal" onClick={(e) => e.stopPropagation()}>
                          <button className="pitch-preview-close" type="button" onClick={() => setShowPreview(false)}><X size={18} /></button>
                          <p className="pitch-preview-heading">Preview</p>
                          <div className="pitch-preview-card">
                            {pitchVideoUrl && (
                              <div className="pitch-preview-video-wrap">
                                <video src={pitchVideoUrl} muted loop playsInline autoPlay className="pitch-preview-video" />
                                <div className="pitch-preview-video-overlay">
                                  <div className="pitch-preview-overlay-bottom">
                                    <p className="pitch-preview-handle">{pitchDetails.handle || "@handle"}</p>
                                    <p className="pitch-preview-oneliner">{pitchDetails.oneLiner || "One-liner"}</p>
                                    {pitchDetails.tagsRaw && (
                                      <div className="pitch-preview-tags">
                                        {pitchDetails.tagsRaw.split(",").map((t) => t.trim()).filter(Boolean).slice(0, 3).map((t, i) => (
                                          <span className="pitch-preview-tag" key={i}>{t.startsWith("#") ? t : `#${t}`}</span>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                            {pitchDeckUrl && (
                              <button className="pitch-preview-deck-btn" type="button" onClick={() => window.open(pitchDeckUrl, "_blank")}>
                                <FileText size={14} /> View Deck
                              </button>
                            )}
                          </div>
                          <div className="pitch-preview-actions">
                            <button className="pitch-draft-btn" type="button" onClick={() => setShowPreview(false)}>Edit</button>
                            <button className="create-pitch-start-btn" type="button" onClick={handlePublishPitch}>Publish now</button>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* ── Discard confirm ── */}
                    {showDiscardConfirm && (
                      <div className="pitch-preview-overlay" onClick={() => setShowDiscardConfirm(false)}>
                        <div className="pitch-discard-modal" onClick={(e) => e.stopPropagation()}>
                          <p className="pitch-discard-title">Discard pitch?</p>
                          <p className="pitch-discard-sub">You'll lose all unsaved progress.</p>
                          <div className="pitch-discard-actions">
                            <button className="pitch-draft-btn" type="button" onClick={() => setShowDiscardConfirm(false)}>Cancel</button>
                            <button className="pitch-discard-confirm-btn" type="button" onClick={handleDiscardPitch}>Discard</button>
                          </div>
                        </div>
                      </div>
                    )}
                    </>
                    )}
                  </div>
                ) : null}

                {/* ── Discover panel ── */}
                {activeTab === "Discover" ? (
                  <div className="discover-overlay" role="dialog" aria-modal="true" aria-labelledby="discover-title">
                    <div className="discover-panel">
                      <header className="discover-header">
                        <h2 className="discover-title" id="discover-title">Discover</h2>
                        <button className="comment-close-button" onClick={handleClosePanels} type="button" aria-label="Close discover">
                          <X className="comment-close-icon" aria-hidden="true" />
                        </button>
                      </header>

                      <div className="discover-sub-tabs">
                        <button
                          className={`discover-sub-tab ${discoverSubTab === "explore" ? "discover-sub-tab-active" : ""}`}
                          onClick={() => setDiscoverSubTab("explore")}
                          type="button"
                        >
                          <Compass size={14} /> Explore
                        </button>
                        <button
                          className={`discover-sub-tab ${discoverSubTab === "pipeline" ? "discover-sub-tab-active" : ""}`}
                          onClick={() => setDiscoverSubTab("pipeline")}
                          type="button"
                        >
                          <FolderKanban size={14} /> Pipeline{pipelineIds.length > 0 ? ` (${pipelineIds.length})` : ""}
                        </button>
                      </div>

                      {discoverSubTab === "explore" ? (
                        <div className="discover-grid">
                          {filteredFeed.filter((item) => {
                            const q = searchState.query.trim().toLowerCase();
                            if (!q) return true;
                            return item.tags.some((t) => t.toLowerCase().includes(q)) ||
                              item.startupName.toLowerCase().includes(q) ||
                              item.founderName.toLowerCase().includes(q) ||
                              item.caption.toLowerCase().includes(q);
                          }).map((item) => (
                            <button className="discover-card" key={item.id} onClick={() => handleDiscoverCardClick(item.id)} type="button">
                              <div className="discover-thumb">
                                {item.imageSrc ? (
                                  <img className="discover-thumb-video" src={item.imageSrc} alt={item.startupName} />
                                ) : (
                                  <video className="discover-thumb-video" src={item.videoSrc} muted preload="metadata" playsInline />
                                )}
                                <div className="discover-thumb-overlay" />
                              </div>
                              <div className="discover-card-body">
                                <p className="discover-startup">{item.startupName}</p>
                                <p className="discover-founder">
                                  {item.founderName}
                                  {item.isVerified && (
                                    <span className="verified-label">
                                      <ShieldCheck size={12} /> Verified
                                    </span>
                                  )}
                                </p>
                                <div className="discover-tags">
                                  {item.tags.slice(0, 2).map((tag) => (
                                    <span className="discover-tag" key={tag}>{tag}</span>
                                  ))}
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                      ) : (
                        <div className="pipeline-list">
                          {pipelineFeed.length === 0 ? (
                            <div className="pipeline-empty">
                              <FolderKanban size={32} className="pipeline-empty-icon" />
                              <p>No pitches in your pipeline yet.</p>
                              <p className="pipeline-empty-hint">Use the ⋯ menu or long-press on a pitch to save it here.</p>
                            </div>
                          ) : (
                            pipelineFeed.map((item) => (
                              <div className="pipeline-card" key={item.id}>
                                <div className="pipeline-card-info">
                                  <p className="pipeline-card-startup">{item.startupName}</p>
                                  <p className="pipeline-card-founder">{item.founderName} · {item.stage} · {item.sector}</p>
                                </div>
                                <button
                                  className="pipeline-card-remove"
                                  onClick={() => setPipelineIds((prev) => prev.filter((id) => id !== item.id))}
                                  type="button"
                                  aria-label={`Remove ${item.startupName} from pipeline`}
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                ) : null}

                {/* ── Inbox full-screen view ── */}
                {activeTab === "Inbox" ? (
                  <div className="inbox-fullscreen" aria-labelledby="inbox-panel-title">
                    {inboxView === "list" ? (
                      <>
                        <header className="inbox-fs-header">
                          <button className="inbox-fs-back" onClick={() => setActiveTab("Home")} type="button" aria-label="Back to feed">
                            <ArrowLeft size={20} />
                          </button>
                          <h2 className="inbox-fs-title" id="inbox-panel-title">Messages</h2>
                        </header>
                        <div className="inbox-fs-list" aria-label="Message list">
                          {inboxThreads.map((thread) => (
                            <button
                              className="inbox-fs-thread-btn"
                              key={thread.id}
                              onClick={() => { setSelectedThreadId(thread.id); setInboxReplyInput(""); setInboxView("thread"); }}
                              type="button"
                            >
                              <div className="inbox-fs-avatar">{thread.name.charAt(0)}</div>
                              <div className="inbox-fs-thread-info">
                                <span className="inbox-fs-thread-name">{thread.name}</span>
                                <span className="inbox-fs-thread-snippet">{thread.snippet}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </>
                    ) : (
                      <>
                        <header className="inbox-fs-header">
                          <button className="inbox-fs-back" onClick={() => setInboxView("list")} type="button" aria-label="Back to messages">
                            <ArrowLeft size={20} />
                          </button>
                          <h2 className="inbox-fs-title">{selectedThread?.name ?? "Thread"}</h2>
                        </header>
                        {selectedThread ? (
                          <div className="inbox-fs-conversation">
                            <div className="inbox-fs-messages">
                              {selectedThread.conversation.length === 0 ? (
                                <p className="inbox-fs-empty">No messages yet — send your first one below.</p>
                              ) : (
                                selectedThread.conversation.map((entry, index) => (
                                  <div className={entry.from === "you" ? "message-bubble message-bubble-self" : "message-bubble"} key={`${selectedThread.id}-${index}`}>
                                    {entry.text}
                                  </div>
                                ))
                              )}
                            </div>
                            <form className="inbox-reply-form" onSubmit={handleSendInboxReply}>
                              <input
                                className="inbox-reply-input"
                                value={inboxReplyInput}
                                onChange={(e) => setInboxReplyInput(e.target.value)}
                                placeholder="Type a message…"
                              />
                              <button className="inbox-reply-send" type="submit" disabled={!inboxReplyInput.trim()}>
                                <Send className="h-4 w-4" />
                              </button>
                            </form>
                          </div>
                        ) : null}
                      </>
                    )}
                  </div>
                ) : null}

                {/* ── Profile full-screen view ── */}
                {activeTab === "Profile" ? (
                  <div className="profile-fullscreen" aria-labelledby="profile-panel-title">
                    {editingProfile ? (
                      /* ── Edit Profile screen ── */
                      <>
                        <header className="profile-fs-header">
                          <button className="inbox-fs-back" onClick={() => setEditingProfile(false)} type="button" aria-label="Cancel">
                            <ArrowLeft size={20} />
                          </button>
                          <h2 className="profile-fs-title">Edit Profile</h2>
                          <button
                            className="edit-profile-save-btn"
                            type="button"
                            onClick={() => {
                              setInvestorProfile(editProfileDraft);
                              window.localStorage.setItem(INVESTOR_PROFILE_STORAGE_KEY, JSON.stringify(editProfileDraft));
                              setEditingProfile(false);
                              toast.success("Saved", { position: "bottom-center", duration: 1500 });
                            }}
                          >
                            Save
                          </button>
                        </header>
                        <div className="profile-fs-scroll">
                          {/* Verified badge preview */}
                          <div className="edit-profile-badge-preview">
                            <ShieldCheck size={14} style={{ color: "hsl(45 100% 50%)" }} />
                            <span>Verified Investor</span>
                          </div>

                          {/* Basic */}
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Name</label>
                            <input className="edit-profile-input" value={editProfileDraft.name} onChange={(e) => setEditProfileDraft((d) => ({ ...d, name: e.target.value }))} />
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Handle</label>
                            <input className="edit-profile-input" value={editProfileDraft.handle} onChange={(e) => setEditProfileDraft((d) => ({ ...d, handle: e.target.value }))} />
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Title</label>
                            <input className="edit-profile-input" value={editProfileDraft.title} onChange={(e) => setEditProfileDraft((d) => ({ ...d, title: e.target.value }))} />
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Location</label>
                            <input className="edit-profile-input" value={editProfileDraft.location} onChange={(e) => setEditProfileDraft((d) => ({ ...d, location: e.target.value }))} />
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Bio</label>
                            <textarea className="edit-profile-input edit-profile-textarea" value={editProfileDraft.bio} onChange={(e) => setEditProfileDraft((d) => ({ ...d, bio: e.target.value }))} rows={3} />
                          </div>

                          {/* Links */}
                          <div className="edit-profile-section-title">Links</div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Website</label>
                            <input className="edit-profile-input" value={editProfileDraft.website} onChange={(e) => setEditProfileDraft((d) => ({ ...d, website: e.target.value }))} placeholder="https://..." />
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Email <span style={{ color: "hsl(0 0% 45%)" }}>(optional)</span></label>
                            <input className="edit-profile-input" value={editProfileDraft.email} onChange={(e) => setEditProfileDraft((d) => ({ ...d, email: e.target.value }))} placeholder="you@email.com" />
                          </div>

                          {/* Preferences */}
                          <div className="edit-profile-section-title">Preferences</div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Default stage</label>
                            <div className="edit-profile-chip-row">
                              {STAGES.map((s) => (
                                <button
                                  key={s}
                                  type="button"
                                  className={`edit-profile-chip ${editProfileDraft.defaultStage === s ? "edit-profile-chip-active" : ""}`}
                                  onClick={() => setEditProfileDraft((d) => ({ ...d, defaultStage: s }))}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Preferred sectors</label>
                            <div className="edit-profile-chip-row">
                              {SECTORS.map((s) => {
                                const active = editProfileDraft.preferredSectors.includes(s);
                                return (
                                  <button
                                    key={s}
                                    type="button"
                                    className={`edit-profile-chip ${active ? "edit-profile-chip-active" : ""}`}
                                    onClick={() =>
                                      setEditProfileDraft((d) => ({
                                        ...d,
                                        preferredSectors: active ? d.preferredSectors.filter((x) => x !== s) : [...d.preferredSectors, s],
                                      }))
                                    }
                                  >
                                    {s}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                          <div className="edit-profile-group">
                            <label className="edit-profile-label">Region</label>
                            <div className="edit-profile-chip-row">
                              {REGIONS.map((r) => (
                                <button
                                  key={r}
                                  type="button"
                                  className={`edit-profile-chip ${editProfileDraft.region === r ? "edit-profile-chip-active" : ""}`}
                                  onClick={() => setEditProfileDraft((d) => ({ ...d, region: r }))}
                                >
                                  {r}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="edit-profile-group edit-profile-toggle-row">
                            <label className="edit-profile-label" style={{ marginBottom: 0 }}>Show verified founders first</label>
                            <button
                              type="button"
                              className={`edit-profile-toggle ${editProfileDraft.showVerifiedFirst ? "edit-profile-toggle-on" : ""}`}
                              onClick={() => setEditProfileDraft((d) => ({ ...d, showVerifiedFirst: !d.showVerifiedFirst }))}
                              aria-pressed={editProfileDraft.showVerifiedFirst}
                            >
                              <span className="edit-profile-toggle-thumb" />
                            </button>
                          </div>

                          <div style={{ height: "24px" }} />
                        </div>
                      </>
                    ) : (
                      /* ── Profile display ── */
                      <>
                    <header className="profile-fs-header">
                      <button className="inbox-fs-back" onClick={() => setActiveTab("Home")} type="button" aria-label="Back">
                        <ArrowLeft size={20} />
                      </button>
                      <h2 className="profile-fs-title" id="profile-panel-title">My Profile</h2>
                      <button
                        className="edit-profile-header-btn"
                        type="button"
                        onClick={() => { setEditProfileDraft(investorProfile); setEditingProfile(true); }}
                      >
                        Edit profile
                      </button>
                    </header>
                    <div className="profile-fs-scroll">
                      {/* Avatar + name row */}
                      <div className="profile-top-row">
                        <div className="profile-fs-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                          <img src={investorImg} alt={investorProfile.name} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                        </div>
                        <div className="profile-top-info">
                          <h3 className="profile-name">
                            {investorProfile.name}
                            <span className="investor-verified-badge" title="Verified Investor">
                              <ShieldCheck size={14} />
                            </span>
                          </h3>
                          <p className="profile-role">{investorProfile.title}</p>
                          <p className="profile-startup-label">{investorProfile.handle}</p>
                        </div>
                      </div>

                      {/* Stats row */}
                      <div className="profile-stats-row">
                        <div className="profile-stat">
                          <span className="profile-stat-num">{pipelineIds.length}</span>
                          <span className="profile-stat-label">Pipeline</span>
                        </div>
                        <div className="profile-stat">
                          <span className="profile-stat-num">{inboxThreads.length}</span>
                          <span className="profile-stat-label">Conversations</span>
                        </div>
                        <div className="profile-stat">
                          <span className="profile-stat-num">{Object.values(likedVideos).filter(Boolean).length}</span>
                          <span className="profile-stat-label">Liked</span>
                        </div>
                      </div>

                      {/* Bio */}
                      <div className="profile-bio-section">
                        <p className="profile-bio">{investorProfile.bio}</p>
                        <div className="profile-meta-row">
                          <span className="profile-location">{investorProfile.location}</span>
                        </div>
                      </div>

                      {/* Investment preferences */}
                      <div className="profile-divider" />
                      <div className="profile-pitches-section">
                        <p className="profile-section-label">Investment focus</p>
                        <div className="tag-row" style={{ flexWrap: "wrap", gap: "6px", marginTop: "8px" }}>
                          <span className="tag-pill">{investorProfile.defaultStage}</span>
                          {investorProfile.preferredSectors.map((s) => (
                            <span className="tag-pill" key={s}>{s}</span>
                          ))}
                        </div>
                      </div>

                      {/* Pipeline summary */}
                      <div className="profile-divider" />
                      <div className="profile-pitches-section">
                        <p className="profile-section-label">Saved pipeline</p>
                        {pipelineFeed.length === 0 ? (
                          <p className="profile-bio" style={{ marginTop: "8px" }}>No pitches saved yet.</p>
                        ) : (
                          <div className="profile-pitches-list">
                            {pipelineFeed.map((item) => (
                              <button
                                key={item.id}
                                className="profile-pitch-card"
                                type="button"
                                onClick={() => handleDiscoverCardClick(item.id)}
                              >
                                <div className="profile-pitch-card-top">
                                  <span className="profile-pitch-card-title">{item.startupName}</span>
                                  <span className="profile-pitch-status profile-pitch-status-live">{item.stage}</span>
                                </div>
                                <div className="profile-pitch-card-metrics">
                                  <span className="profile-pitch-metric">{item.founderName} · {item.sector}</span>
                                </div>
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                      </>
                    )}
                  </div>
                ) : null}

                {/* ── Founder Profile overlay ── */}
                {founderProfileData ? (
                  <div className="profile-fullscreen" aria-labelledby="founder-profile-title">
                    <header className="profile-fs-header">
                      <button className="inbox-fs-back" onClick={() => setFounderProfileId(null)} type="button" aria-label="Back">
                        <ArrowLeft size={20} />
                      </button>
                      <h2 className="profile-fs-title" id="founder-profile-title">{founderProfileData.handle}</h2>
                    </header>
                    <div className="profile-fs-scroll">
                      <div className="profile-top-row">
                        <div className="profile-fs-avatar" style={{ overflow: 'hidden', padding: 0 }}>
                          {founderProfileData.avatarImg ? (
                            <img src={founderProfileData.avatarImg} alt={founderProfileData.founderName} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />
                          ) : founderProfileData.founderName.charAt(0)}
                        </div>
                        <div className="profile-top-info">
                          <h3 className="profile-name">
                            {founderProfileData.founderName}
                            {founderProfileData.isVerified && (
                              <span className="profile-verified-inline" title="Verified founder">
                                <ShieldCheck size={14} />
                              </span>
                            )}
                          </h3>
                          <p className="profile-role">{founderProfileData.role}</p>
                          <p className="profile-startup-label">{founderProfileData.startupName}</p>
                        </div>
                      </div>

                      <div className="profile-stats-row">
                        <div className="profile-stat">
                          <span className="profile-stat-num">{founderProfileData.pitches.length}</span>
                          <span className="profile-stat-label">Pitches</span>
                        </div>
                        <div className="profile-stat">
                          <span className="profile-stat-num">{(founderProfileData.pitches as Array<{ saves: number; deckOpens: number }>).reduce((s, p) => s + p.saves, 0)}</span>
                          <span className="profile-stat-label">Pipeline saves</span>
                        </div>
                        <div className="profile-stat">
                          <span className="profile-stat-num">{(founderProfileData.pitches as Array<{ saves: number; deckOpens: number }>).reduce((s, p) => s + p.deckOpens, 0)}</span>
                          <span className="profile-stat-label">Messages</span>
                        </div>
                      </div>

                      <div className="profile-bio-section">
                        <p className="profile-bio">{founderProfileData.bio}</p>
                        <div className="profile-meta-row">
                          <span className="profile-location">{founderProfileData.location}</span>
                          {founderProfileData.website && (
                            <a className="profile-website" href={founderProfileData.website} target="_blank" rel="noreferrer">
                              {founderProfileData.website.replace(/^https?:\/\//, "")}
                            </a>
                          )}
                        </div>
                      </div>

                      <div className="profile-quick-actions">
                        <button
                          className="profile-action-primary"
                          type="button"
                          onClick={() => { setFounderProfileId(null); handleMessageFounder(founderProfileData.founderName, founderProfileData.startupName); }}
                        >
                          <Mail size={14} />
                          Message
                        </button>
                        <a className="profile-action-secondary" href={founderProfileData.deckPdfSrc} target="_blank" rel="noreferrer">
                          <FolderKanban size={14} />
                          Deck
                        </a>
                        <button
                          className={`profile-action-secondary ${pipelineIds.includes(founderProfileData.id) ? "profile-action-saved" : ""}`}
                          type="button"
                          onClick={() => {
                            if (pipelineIds.includes(founderProfileData.id)) {
                              setPipelineIds((prev) => prev.filter((id) => id !== founderProfileData.id));
                              toast("Removed from pipeline", { position: "bottom-center", duration: 1500 });
                            } else {
                              setPipelineIds((prev) => [...prev, founderProfileData.id]);
                              toast.success("Saved to pipeline", { position: "bottom-center", duration: 1500 });
                            }
                          }}
                        >
                          <Bookmark size={14} fill={pipelineIds.includes(founderProfileData.id) ? "currentColor" : "none"} />
                          {pipelineIds.includes(founderProfileData.id) ? "Saved" : "Save"}
                        </button>
                      </div>

                      <div className="profile-divider" />

                      <div className="profile-pitches-section">
                        <p className="profile-section-label">Pitches</p>
                        <div className="profile-pitches-list">
                          {founderProfileData.pitches.map((pitch, idx) => (
                            <button
                              key={idx}
                              className="profile-pitch-card"
                              type="button"
                              onClick={() => {
                                if (pitch.status === "DRAFT") {
                                  toast("Not filmed yet", { position: "bottom-center", duration: 2000 });
                                  return;
                                }
                                setFounderProfileId(null);
                                handleDiscoverCardClick(founderProfileData.id);
                              }}
                            >
                              <div className="profile-pitch-card-top">
                                <span className="profile-pitch-card-title">{pitch.title}</span>
                                <span className={`profile-pitch-status ${pitch.status === "LIVE" ? "profile-pitch-status-live" : "profile-pitch-status-draft"}`}>
                                  {pitch.status}
                                </span>
                              </div>
                              <div className="profile-pitch-card-metrics">
                                <span className="profile-pitch-metric"><Eye size={12} /> {pitch.views}</span>
                                <span className="profile-pitch-metric"><Bookmark size={12} /> {pitch.saves}</span>
                                <span className="profile-pitch-metric"><FolderKanban size={12} /> {pitch.deckOpens}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="profile-divider" />

                      <div className="profile-notes-section">
                        <button
                          className="profile-notes-toggle"
                          type="button"
                          onClick={() => setNotesOpen((o) => !o)}
                        >
                          <NotebookPen size={13} />
                          <span>Notes</span>
                          <ChevronDown size={14} className={`profile-notes-chevron ${notesOpen ? "profile-notes-chevron-open" : ""}`} />
                        </button>
                        {notesOpen && (
                          <div className="profile-notes-body">
                            <textarea
                              className="profile-notes-textarea"
                              placeholder="Add private notes about this founder…"
                              value={noteInput}
                              onChange={(e) => setNoteInput(e.target.value)}
                              rows={3}
                            />
                            <button
                              className="profile-notes-save"
                              type="button"
                              onClick={() => {
                                const updated = { ...founderNotes, [founderProfileData.id]: noteInput };
                                setFounderNotes(updated);
                                window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(updated));
                                toast.success("Saved", { position: "bottom-center", duration: 1500 });
                              }}
                            >
                              Save
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* ── Deck full-screen ── */}
                {activeDeck ? (
                  <div className="deck-fullscreen">
                    <div className="deck-fs-header">
                      <button className="deck-fs-back" onClick={() => setActiveDeck(null)} type="button" aria-label="Back">
                        <ArrowLeft size={18} />
                      </button>
                      <span className="deck-fs-title">{activeDeck.title}</span>
                    </div>

                    <div className="deck-fs-body">
                      <PdfViewer src={activeDeck.src} />
                    </div>

                    <div className="deck-fs-actions">
                      <div className="deck-fs-actions-secondary">
                        <button
                          className={`deck-action-icon ${pipelineIds.includes(activeDeck.id) ? "deck-action-icon-active" : ""}`}
                          onClick={() => {
                            if (pipelineIds.includes(activeDeck.id)) {
                              setPipelineIds((prev) => prev.filter((id) => id !== activeDeck.id));
                              toast("Removed from pipeline", { position: "bottom-center" });
                            } else {
                              setPipelineIds((prev) => [...prev, activeDeck.id]);
                              toast.success(`${activeDeck.startupName} saved to pipeline`, { position: "bottom-center", duration: 2000 });
                            }
                          }}
                          type="button"
                          aria-label={pipelineIds.includes(activeDeck.id) ? "Remove from pipeline" : "Save to pipeline"}
                        >
                          <Bookmark size={15} />
                        </button>
                        <button
                          className="deck-action-icon"
                          onClick={() => {
                            const url = `${window.location.origin}/?deck=${activeDeck.id}`;
                            navigator.clipboard.writeText(url);
                            toast.success("Copied!", { position: "bottom-center", duration: 1500 });
                          }}
                          type="button"
                          aria-label="Copy deck link"
                        >
                          <Link2 size={15} />
                        </button>
                        <a className="deck-action-icon" href={activeDeck.src} target="_blank" rel="noreferrer" aria-label="Open in new tab">
                          <ExternalLink size={15} />
                        </a>
                      </div>
                      <button
                        className="deck-message-btn"
                        onClick={() => handleMessageFounder(activeDeck.founderName, activeDeck.startupName)}
                        type="button"
                      >
                        <Mail className="h-3.5 w-3.5 mr-1.5" />
                        Message founder
                      </button>
                    </div>
                  </div>
                ) : null}

                {/* ── Comment modal ── */}
                {activeCommentVideo ? (
                  <div className="comment-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="comment-modal-title" onClick={handleCloseComments}>
                    <div className="comment-modal" onClick={(event) => event.stopPropagation()}>
                      <div className="comment-modal-handle" aria-hidden="true" />
                      <div className="comment-modal-header">
                        <h2 className="comment-modal-title" id="comment-modal-title">
                          {commentsByVideo[activeCommentVideo.id]?.length ?? 0} comments
                        </h2>
                        <button className="comment-close-button" onClick={handleCloseComments} type="button" aria-label="Close comments">
                          <X className="comment-close-icon" aria-hidden="true" />
                        </button>
                      </div>

                      {/* ── Poll ── */}
                      {(() => {
                        const vote = pollVotes[activeCommentVideo.id];
                        if (vote) {
                          const bars = [
                            { label: "Investors", yesPct: vote.investorYesPct, noPct: vote.investorNoPct, total: vote.investorTotal },
                            { label: "Founders", yesPct: vote.founderYesPct, noPct: vote.founderNoPct, total: vote.founderTotal },
                          ];
                          return (
                            <div className="poll-results">
                              {bars.map((b) => (
                                <div className="poll-bar-row" key={b.label}>
                                  <span className="poll-bar-label">{b.label}</span>
                                  <div className="poll-bar-track">
                                    <div className="poll-bar-seg poll-bar-no" style={{ width: `${b.noPct}%` }}>
                                      {b.noPct >= 15 && <span>NO {b.noPct}%</span>}
                                    </div>
                                    <div className="poll-bar-seg poll-bar-yes" style={{ width: `${b.yesPct}%` }}>
                                      {b.yesPct >= 15 && <span>YES {b.yesPct}%</span>}
                                    </div>
                                  </div>
                                  <span className="poll-bar-total">{b.total}</span>
                                </div>
                              ))}
                            </div>
                          );
                        }
                        return (
                          <div className="poll-section">
                            <p className="poll-question">Would you invest in this startup?</p>
                            <div className="poll-options">
                              <button className="poll-btn" onClick={() => handlePollVote(activeCommentVideo.id, "yes")} type="button">Yes</button>
                              <button className="poll-btn" onClick={() => handlePollVote(activeCommentVideo.id, "no")} type="button">No</button>
                            </div>
                          </div>
                        );
                      })()}

                      <div className="comment-list" aria-label="Comments list">
                        {(commentsByVideo[activeCommentVideo.id] ?? []).map((comment, index) => (
                          <div className="comment-card" key={`${activeCommentVideo.id}-${index}`}>
                            <div className="comment-avatar">{String.fromCharCode(65 + (index % 26))}</div>
                            <div className="comment-content">
                              <span className="comment-author">{getCommenterName(activeCommentVideo.id, index)}</span>
                              <p className="comment-body">{comment}</p>
                            </div>
                          </div>
                        ))}
                      </div>

                      <form className="comment-form" onSubmit={handleAddComment}>
                        <input
                          className="comment-input"
                          id="comment-input"
                          onChange={(event) => setCommentInput(event.target.value)}
                          placeholder="Add comment..."
                          value={commentInput}
                        />
                        <button className="comment-send-button" type="submit" disabled={!commentInput.trim()}>
                          <Send className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </div>
                ) : null}

                {/* ── Filter sheet ── */}
                {showFilterSheet ? (
                  <div className="comment-modal-overlay" role="dialog" aria-modal="true" onClick={() => setShowFilterSheet(false)}>
                    <div className="filter-sheet" onClick={(e) => e.stopPropagation()}>
                      <div className="comment-modal-handle" aria-hidden="true" />
                      <div className="filter-sheet-header">
                        <h2 className="comment-modal-title">Filters</h2>
                        <button className="comment-close-button" onClick={() => setShowFilterSheet(false)} type="button" aria-label="Close filters">
                          <X className="comment-close-icon" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="filter-sheet-body">
                        <div className="filter-group">
                          <p className="filter-group-label">Stage</p>
                          <div className="filter-chips">
                            {(["All", ...STAGES] as const).map((opt) => (
                              <button key={opt} className={`filter-chip ${filters.stage === opt ? "filter-chip-active" : ""}`} onClick={() => setFilters((f) => ({ ...f, stage: opt }))} type="button">{opt}</button>
                            ))}
                          </div>
                        </div>
                        <div className="filter-group">
                          <p className="filter-group-label">Sector</p>
                          <div className="filter-chips">
                            {(["All", ...SECTORS] as const).map((opt) => (
                              <button key={opt} className={`filter-chip ${filters.sector === opt ? "filter-chip-active" : ""}`} onClick={() => setFilters((f) => ({ ...f, sector: opt }))} type="button">{opt}</button>
                            ))}
                          </div>
                        </div>
                        <div className="filter-group">
                          <p className="filter-group-label">Region</p>
                          <div className="filter-chips">
                            {(["All", ...REGIONS] as const).map((opt) => (
                              <button key={opt} className={`filter-chip ${filters.region === opt ? "filter-chip-active" : ""}`} onClick={() => setFilters((f) => ({ ...f, region: opt }))} type="button">{opt}</button>
                            ))}
                          </div>
                        </div>
                        <div className="filter-group">
                          <button className="filter-toggle-row" onClick={() => setFilters((f) => ({ ...f, verifiedOnly: !f.verifiedOnly }))} type="button">
                            <span className="filter-group-label" style={{ margin: 0 }}>
                              <ShieldCheck className="inline-block h-3.5 w-3.5 mr-1.5 -mt-0.5" /> Verified only
                            </span>
                            <span className={`filter-toggle ${filters.verifiedOnly ? "filter-toggle-on" : ""}`}>
                              <span className="filter-toggle-thumb" />
                            </span>
                          </button>
                        </div>
                      </div>

                      <div className="filter-sheet-actions">
                        <button className="filter-reset-btn" onClick={() => setFilters(DEFAULT_FILTERS)} type="button">Reset</button>
                        <button className="filter-apply-btn" onClick={() => setShowFilterSheet(false)} type="button">Apply</button>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* ── Investor actions menu ── */}
                {investorMenuId ? (() => {
                  const menuItem = allFeed.find((f) => f.id === investorMenuId);
                  if (!menuItem) return null;
                  return (
                    <div className="comment-modal-overlay" role="dialog" aria-modal="true" onClick={() => setInvestorMenuId(null)}>
                      <div className="investor-menu" onClick={(e) => e.stopPropagation()}>
                        <div className="comment-modal-handle" aria-hidden="true" />
                        <div className="investor-menu-header">
                          <h2 className="comment-modal-title">{menuItem.startupName}</h2>
                          <button className="comment-close-button" onClick={() => setInvestorMenuId(null)} type="button" aria-label="Close menu">
                            <X className="comment-close-icon" aria-hidden="true" />
                          </button>
                        </div>
                        <div className="investor-menu-options">
                          <button className="investor-menu-option" onClick={() => handleSaveToPipeline(menuItem)} type="button">
                            <FolderKanban size={18} />
                            <span>Save to pipeline</span>
                          </button>
                          <button className="investor-menu-option" onClick={() => handleShareWithPartner(menuItem)} type="button">
                            <Share2 size={18} />
                            <span>Share with partner</span>
                          </button>
                          <button className="investor-menu-option" onClick={() => { setInvestorMenuId(null); setPassModalId(menuItem.id); }} type="button">
                            <ThumbsDown size={18} />
                            <span>Pass</span>
                          </button>
                          <button className="investor-menu-option" onClick={() => handleRequestIntro(menuItem)} type="button">
                            <Handshake size={18} />
                            <span>Request intro</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })() : null}

                {/* ── Pass modal ── */}
                {passModalId ? (
                  <div className="comment-modal-overlay" role="dialog" aria-modal="true" onClick={() => setPassModalId(null)}>
                    <div className="investor-menu" onClick={(e) => e.stopPropagation()}>
                      <div className="comment-modal-handle" aria-hidden="true" />
                      <div className="investor-menu-header">
                        <h2 className="comment-modal-title">Pass — reason (optional)</h2>
                        <button className="comment-close-button" onClick={() => setPassModalId(null)} type="button" aria-label="Close">
                          <X className="comment-close-icon" aria-hidden="true" />
                        </button>
                      </div>
                      <div className="investor-menu-options">
                        {PASS_REASONS.map((reason) => (
                          <button className="investor-menu-option" key={reason} onClick={() => handlePass(reason)} type="button">
                            <span>{reason}</span>
                          </button>
                        ))}
                        <button className="investor-menu-option investor-menu-option-muted" onClick={() => handlePass("")} type="button">
                          <span>Skip — no reason</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ) : null}

                {/* ── Intro request confirmation ── */}
                {introModalId ? (
                  <div className="intro-toast-overlay" aria-live="polite">
                    <div className="intro-toast">
                      <Handshake size={20} />
                      <span>Intro request sent (demo)</span>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>
          </div>
        </div>
          </div>
        </div>
      </section>

      <section id="product" className="landing-section">
        <div className="landing-section-inner">
          <p className="landing-eyebrow">What we are building</p>
          <h2 className="landing-section-title">A focused platform for startup discovery</h2>
          <p className="landing-section-lead">
            Ventura is a short-form video platform built specifically for startup discovery. Founders upload structured pitch videos and pitch decks. Investors browse, filter, save, and contact startups that match their investment interests.
          </p>
        </div>
      </section>

      <section id="founders" className="landing-section landing-section-alt">
        <div className="landing-section-inner">
          <p className="landing-eyebrow">For founders</p>
          <h2 className="landing-section-title">Tell your story, reach the right investors</h2>
          <div className="landing-cards">
            <article className="landing-card">
              <h3>Upload a structured video pitch</h3>
              <p>Present your startup through a short, focused video designed for investor attention.</p>
            </article>
            <article className="landing-card">
              <h3>Attach your pitch deck</h3>
              <p>Pair your video with a full pitch deck so interested investors can dig deeper instantly.</p>
            </article>
            <article className="landing-card">
              <h3>Get discovered beyond your personal network</h3>
              <p>Reach investors actively scouting in your sector, stage, and region.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="investors" className="landing-section">
        <div className="landing-section-inner">
          <p className="landing-eyebrow">For investors</p>
          <h2 className="landing-section-title">Source startups in a focused, structured feed</h2>
          <div className="landing-cards">
            <article className="landing-card">
              <h3>Discover startups in a focused feed</h3>
              <p>Skip noisy social platforms. Browse pitches built specifically for investor evaluation.</p>
            </article>
            <article className="landing-card">
              <h3>Filter by industry, stage, location, and traction</h3>
              <p>Cut through volume with filters tuned to the criteria you actually care about.</p>
            </article>
            <article className="landing-card">
              <h3>Save, review, and contact promising founders</h3>
              <p>Build a private pipeline and reach out to founders directly when there is a fit.</p>
            </article>
          </div>
        </div>
      </section>

      <section id="technology" className="landing-section landing-section-alt">
        <div className="landing-section-inner">
          <p className="landing-eyebrow">Technology</p>
          <h2 className="landing-section-title">Built on a modern web and cloud stack</h2>
          <p className="landing-section-lead">
            Ventura is currently building an MVP with a modern web stack. We plan to use cloud infrastructure for hosting, video storage, video processing, search, analytics, and AI-assisted startup matching.
          </p>
          <ul className="landing-tags" aria-label="Technology focus areas">
            {["Video platform", "Startup discovery", "Search", "Analytics", "AI matching", "Cloud infrastructure"].map((t) => (
              <li key={t} className="landing-tag">{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="landing-section">
        <div className="landing-section-inner">
          <p className="landing-eyebrow">Contact</p>
          <h2 className="landing-section-title">Get in touch</h2>
          <p className="landing-section-lead">
            Ventura is currently in MVP development. For questions, partnerships, or investor access, contact us at:
          </p>
          <a className="landing-contact-email" href="mailto:ruslan@venturadiscovery.xyz">
            ruslan@venturadiscovery.xyz
          </a>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="landing-footer-inner">
          <div>
            <p className="landing-footer-brand">Ventura — pitch-native startup discovery</p>
            <p className="landing-footer-meta">
              Contact: <a href="mailto:ruslan@venturadiscovery.xyz">ruslan@venturadiscovery.xyz</a>
            </p>
          </div>
          <div className="landing-footer-right">
            <nav className="landing-footer-links" aria-label="Footer">
              <a href="#contact">Privacy Policy</a>
              <a href="#contact">Terms</a>
            </nav>
            <p className="landing-footer-meta">© 2026 Ventura. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Index;
