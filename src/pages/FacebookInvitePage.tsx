import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  Check,
  Clock,
  Copy,
  ExternalLink,
  Globe,
  Hash,
  Heart,
  Link2,
  MapPin,
  MessageCircle,
  Pencil,
  RefreshCw,
  RotateCcw,
  Share2,
  Sparkles,
  ThumbsUp,
  UserCheck,
  Wand2,
} from 'lucide-react';
import { Link, useSearchParams } from 'react-router-dom';
import { formatLunarShortFromString } from '../utils/vietnameseLunar';
import { BrandLogo } from '../components/BrandLogo';
import { useWedding } from '../context/WeddingContext';
import {
  EmojiLevel,
  FACEBOOK_INVITE_CATEGORIES,
  FACEBOOK_INVITE_TEMPLATES,
  FacebookInviteCategory,
  FacebookInviteInput,
  PRONOUN_OPTIONS,
  PronounMode,
} from '../data/facebookInviteTemplates';
import { WeddingCardData } from '../types/wedding';
import { usePageSeo } from '../utils/seo';
import { extractYmdHmFromIso } from '../utils/weddingDateSync';

function formatIsoToVietnameseDate(isoDate?: string, fallbackDisplay?: string): string {
  if (isoDate && isoDate.trim()) {
    const { ymd } = extractYmdHmFromIso(isoDate, '', '');
    if (ymd && /^\d{4}-\d{2}-\d{2}$/.test(ymd)) {
      const [yyyy, mm, dd] = ymd.split('-');
      return `${dd}/${mm}/${yyyy}`;
    }
  }
  return fallbackDisplay || '20/12/2026';
}

function buildInputFromCard(card: WeddingCardData): Partial<FacebookInviteInput> {
  const mainEvent = card.events[card.events.length - 1] || card.events[0];
  const venueParts = [mainEvent?.venueName, mainEvent?.address]
    .map((s) => (s || '').trim())
    .filter(Boolean);
  const origin =
    typeof window !== 'undefined' && window.location.origin
      ? window.location.origin
      : 'https://thiep2t.id.vn';

  return {
    groomName: card.groom.fullName || card.groom.shortName || '',
    brideName: card.bride.fullName || card.bride.shortName || '',
    time: mainEvent?.time || card.weddingTimeDisplay || '11:00',
    date: formatIsoToVietnameseDate(card.targetIsoDate, card.weddingDateDisplay),
    lunarDate: (mainEvent?.lunarDate || card.lunarDateDisplay || '').replace(/^tức\s+ngày\s+/i, ''),
    venue: venueParts.join(' — '),
    cardLink: card.slug ? `${origin}/cuoi/${card.slug}` : '',
  };
}

export const FacebookInvitePage: React.FC = () => {
  usePageSeo({
    title: 'Tạo Thư Mời Đám Cưới Đăng Facebook Hay & Chuẩn — Thiệp 2T',
    description:
      'Công cụ tạo lời mời đám cưới đăng Facebook, Zalo miễn phí với nhiều mẫu trang trọng, tình cảm, hiện đại, hài hước Gen Z. Tự động điền tên cô dâu chú rể, ngày dương/âm lịch, địa điểm và gắn link thiệp cưới online.',
    canonicalPath: '/thu-moi-facebook',
  });
  const [searchParams] = useSearchParams();
  const { draft, userCards, getCardBySlug, loadPublicCard } = useWedding();
  const requestedSlug = searchParams.get('slug') || '';
  const [hydratedSlugCard, setHydratedSlugCard] = useState<WeddingCardData | undefined>(undefined);

  const linkedCard = useMemo(() => {
    if (requestedSlug) {
      return (
        getCardBySlug(requestedSlug) ||
        (hydratedSlugCard?.slug === requestedSlug ? hydratedSlugCard : undefined) ||
        (draft.slug === requestedSlug ? draft : undefined)
      );
    }
    return draft;
  }, [requestedSlug, getCardBySlug, hydratedSlugCard, draft]);

  const initialSeed = useMemo(() => {
    if (requestedSlug && linkedCard) {
      return buildInputFromCard(linkedCard);
    }
    return {
      groomName: '',
      brideName: '',
      time: '11:00',
      date: '',
      lunarDate: '',
      venue: '',
      cardLink: '',
    };
  }, [requestedSlug, linkedCard]);

  const [groomName, setGroomName] = useState(initialSeed.groomName || '');
  const [brideName, setBrideName] = useState(initialSeed.brideName || '');
  const [time, setTime] = useState(initialSeed.time || '11:00');
  const [date, setDate] = useState(initialSeed.date || '');
  const [lunarDate, setLunarDate] = useState(initialSeed.lunarDate || '');
  const [venue, setVenue] = useState(initialSeed.venue || '');
  const [cardLink, setCardLink] = useState(initialSeed.cardLink || '');
  const [extraNote, setExtraNote] = useState('');

  const [selectedCategory, setSelectedCategory] = useState<FacebookInviteCategory>('all');
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>(
    FACEBOOK_INVITE_TEMPLATES[0].id
  );
  const [pronoun, setPronoun] = useState<PronounMode>('chung-minh');
  const [emojiLevel, setEmojiLevel] = useState<EmojiLevel>('balanced');
  const [includeHashtags, setIncludeHashtags] = useState(false);
  const [variantIndex, setVariantIndex] = useState(0);

  const [previewTab, setPreviewTab] = useState<'facebook' | 'edit'>('facebook');
  const [customEditedText, setCustomEditedText] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [autoFillToast, setAutoFillToast] = useState<string | null>(null);

  // Hydrate cold ?slug= link from backend if not yet present in local WeddingContext
  useEffect(() => {
    if (!requestedSlug || getCardBySlug(requestedSlug) || draft.slug === requestedSlug) return;
    let active = true;
    void loadPublicCard(requestedSlug).then((loaded) => {
      if (!active || !loaded) return;
      setHydratedSlugCard(loaded);
      const seed = buildInputFromCard(loaded);
      setGroomName((prev) => prev || seed.groomName || '');
      setBrideName((prev) => prev || seed.brideName || '');
      setTime((prev) => (prev === '11:00' && seed.time ? seed.time : prev));
      setDate((prev) => prev || seed.date || '');
      setLunarDate((prev) => prev || seed.lunarDate || '');
      setVenue((prev) => prev || seed.venue || '');
      setCardLink((prev) => prev || seed.cardLink || '');
    });
    return () => {
      active = false;
    };
  }, [requestedSlug, getCardBySlug, draft.slug, loadPublicCard]);

  const selectedTemplate = useMemo(
    () =>
      FACEBOOK_INVITE_TEMPLATES.find((t) => t.id === selectedTemplateId) ||
      FACEBOOK_INVITE_TEMPLATES[0],
    [selectedTemplateId]
  );

  const filteredTemplates = useMemo(() => {
    if (selectedCategory === 'all') return FACEBOOK_INVITE_TEMPLATES;
    return FACEBOOK_INVITE_TEMPLATES.filter((t) => t.category === selectedCategory);
  }, [selectedCategory]);

  const generatedText = useMemo(
    () =>
      selectedTemplate.generate({
        groomName,
        brideName,
        time,
        date,
        lunarDate,
        venue,
        cardLink,
        extraNote,
        pronoun,
        emojiLevel,
        includeHashtags,
        variantIndex,
      }),
    [
      selectedTemplate,
      groomName,
      brideName,
      time,
      date,
      lunarDate,
      venue,
      cardLink,
      extraNote,
      pronoun,
      emojiLevel,
      includeHashtags,
      variantIndex,
    ]
  );

  const displayedText = customEditedText !== null ? customEditedText : generatedText;

  // Reset manual text override whenever user changes template or form inputs
  const clearManualOverride = () => {
    if (customEditedText !== null) {
      setCustomEditedText(null);
    }
  };

  const handleAutoFillFromCard = (sourceCard: WeddingCardData) => {
    const info = buildInputFromCard(sourceCard);
    setGroomName(info.groomName || '');
    setBrideName(info.brideName || '');
    setTime(info.time || '11:00');
    setDate(info.date || '');
    setLunarDate(info.lunarDate || '');
    setVenue(info.venue || '');
    setCardLink(info.cardLink || '');
    setCustomEditedText(null);
    setAutoFillToast(`Đã điền sẵn thông tin từ thiệp "${sourceCard.groom.shortName} & ${sourceCard.bride.shortName}"!`);
    window.setTimeout(() => setAutoFillToast(null), 3500);
  };

  const handleCopyText = async () => {
    const textToCopy = displayedText;
    try {
      await navigator.clipboard.writeText(textToCopy);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = textToCopy;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      try {
        document.execCommand('copy');
      } catch {
        // Ignore clipboard fallback errors
      }
      document.body.removeChild(textarea);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2400);
  };

  const handleShareFacebook = async () => {
    await handleCopyText();
    const targetUrl =
      cardLink.trim() && /^https?:\/\//i.test(cardLink.trim())
        ? cardLink.trim()
        : 'https://thiep2t.id.vn';
    const fbShareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
      targetUrl
    )}&quote=${encodeURIComponent(displayedText)}`;
    window.open(fbShareUrl, '_blank', 'noopener,noreferrer');
  };

  const handleDatePickerChange = (isoVal: string) => {
    if (!isoVal) return;
    const parts = isoVal.split('-');
    if (parts.length === 3) {
      setDate(`${parts[2]}/${parts[1]}/${parts[0]}`);
      const autoLunar = formatLunarShortFromString(isoVal);
      if (autoLunar) {
        setLunarDate(autoLunar);
      }
      clearManualOverride();
    }
  };

  const displayAuthorName = useMemo(() => {
    const g = groomName.trim();
    const b = brideName.trim();
    if (g && b) return `${g} & ${b}`;
    if (g) return g;
    if (b) return b;
    return 'Chú Rể & Cô Dâu';
  }, [groomName, brideName]);

  const previewCoverImage =
    linkedCard?.heroPhotoUrl ||
    '/images/vn-wedding/couple-studio-ivory.webp';

  const userAvailableCards = useMemo(() => {
    const list: WeddingCardData[] = [];
    for (const c of userCards) {
      if (!list.some((item) => item.slug === c.slug)) {
        list.push(c);
      }
    }
    if (
      draft?.slug &&
      draft.slug !== 'hoang-nam-minh-anh' &&
      !list.some((item) => item.slug === draft.slug)
    ) {
      list.unshift(draft);
    }
    return list.slice(0, 3);
  }, [draft, userCards]);

  return (
    <div className="min-h-screen bg-luxury-paper text-[#2C2420]">
      {/* Sticky Bridal White Header */}
      <header className="sticky top-0 z-40 border-b border-[#EFE6DA] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3.5 py-3 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-2 sm:gap-3">
            <Link
              to="/"
              className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#EFE6DA] text-[#756A61] transition hover:border-[#C5A059] hover:text-[#2C2420]"
              title="Về trang chủ"
            >
              <ArrowLeft className="h-4 w-4" />
            </Link>
            <div className="sm:hidden">
              <BrandLogo compact />
            </div>
            <div className="hidden sm:block">
              <BrandLogo />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link
              to="/create"
              className="btn-bridal-gold inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition sm:px-4"
            >
              <Wand2 className="h-3.5 w-3.5 text-white" />
              <span>Tạo thiệp online</span>
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-3.5 pb-16 pt-6 sm:px-6 sm:pt-8 lg:px-8">
        {/* Hero Title */}
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#E6D5B8] bg-white px-3.5 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#9A7432] shadow-2xs">
            <Sparkles className="h-3.5 w-3.5 text-[#C5A059]" />
            <span>Công Cụ Miễn Phí • 10 Mẫu Thư Mời Facebook</span>
          </span>
          <h1 className="mt-3 font-serif text-3xl font-semibold tracking-tight text-[#2C2420] sm:text-4xl">
            Tạo Đoạn Thư Mời Đám Cưới Đăng Facebook
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-[#756A61]">
            Chỉ cần điền tên cô dâu, chú rể, ngày giờ và địa điểm — chọn ngay phong cách bạn thích
            từ trang trọng, tình cảm đến Gen Z hài hước, xem trước chuẩn giao diện Facebook và sao
            chép đăng bài trong 1 chạm.
          </p>
        </div>

        {/* Optional Auto-Fill Bar from User's Wedding Card */}
        {userAvailableCards.length > 0 && (
          <div className="mx-auto mt-5 max-w-4xl rounded-2xl border border-[#E6D5B8] bg-[#FFFBF2] px-4 py-3 shadow-2xs">
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2 text-xs text-[#6B5B45]">
                <Wand2 className="h-4 w-4 shrink-0 text-[#C5A059]" />
                <span>
                  <strong className="text-[#2C2420]">Điền nhanh trong 1 giây:</strong> Lấy sẵn tên,
                  ngày giờ, địa điểm &amp; link từ thiệp bạn đang tạo:
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {userAvailableCards.map((c) => (
                  <button
                    key={c.slug}
                    type="button"
                    onClick={() => handleAutoFillFromCard(c)}
                    className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BE84] bg-white px-3 py-1.5 text-xs font-semibold text-[#8F6B29] transition hover:bg-[#C5A059] hover:text-white"
                  >
                    <Heart className="h-3 w-3" />
                    <span>
                      {c.groom.shortName} &amp; {c.bride.shortName}
                    </span>
                  </button>
                ))}
              </div>
            </div>
            {autoFillToast && (
              <p className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-emerald-700">
                <Check className="h-3.5 w-3.5" />
                <span>{autoFillToast}</span>
              </p>
            )}
          </div>
        )}

        {/* Main Two-Column Studio Workspace */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start">
          {/* LEFT COLUMN (7 cols): Form + Template Picker */}
          <div className="space-y-6 lg:col-span-7">
            {/* 1. COUPLE & EVENT FORM */}
            <section className="rounded-3xl border border-[#EFE6DA] bg-white p-4 shadow-[0_12px_36px_rgba(44,36,32,0.05)] sm:p-6">
              <div className="flex items-center justify-between border-b border-[#F3ECE2] pb-3.5">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#2C2420]">
                    1. Nhập thông tin đám cưới
                  </h2>
                  <p className="mt-0.5 text-xs text-[#756A61]">
                    Nội dung bài đăng Facebook sẽ tự động cập nhật theo từng chữ bạn gõ
                  </p>
                </div>
                {(groomName || brideName || venue || date) && (
                  <button
                    type="button"
                    onClick={() => {
                      setGroomName('');
                      setBrideName('');
                      setTime('11:00');
                      setDate('');
                      setLunarDate('');
                      setVenue('');
                      setCardLink('');
                      setExtraNote('');
                      setCustomEditedText(null);
                    }}
                    className="inline-flex cursor-pointer items-center gap-1 rounded-full border border-[#EFE6DA] px-2.5 py-1 text-[11px] font-medium text-[#756A61] hover:border-rose-200 hover:text-rose-600"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Xóa trắng</span>
                  </button>
                )}
              </div>

              <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3D342E]">
                    Tên Chú Rể *
                  </label>
                  <input
                    type="text"
                    value={groomName}
                    onChange={(e) => {
                      setGroomName(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="VD: Nguyễn Hoàng Nam"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3D342E]">
                    Tên Cô Dâu *
                  </label>
                  <input
                    type="text"
                    value={brideName}
                    onChange={(e) => {
                      setBrideName(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="VD: Trần Minh Anh"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D342E]">
                    <Clock className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Giờ đón khách / Khai tiệc</span>
                  </label>
                  <input
                    type="text"
                    value={time}
                    onChange={(e) => {
                      setTime(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="VD: 11:00 hoặc 18:00"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {['10:30', '11:00', '11:30', '17:30', '18:00'].map((presetTime) => (
                      <button
                        key={presetTime}
                        type="button"
                        onClick={() => {
                          setTime(presetTime);
                          clearManualOverride();
                        }}
                        className={`cursor-pointer rounded-full px-2.5 py-0.5 text-[11px] font-medium transition ${
                          time === presetTime
                            ? 'bg-[#C5A059] text-white'
                            : 'bg-[#F7F1E8] text-[#6B5B45] hover:bg-[#EFE4D4]'
                        }`}
                      >
                        {presetTime}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D342E]">
                    <Calendar className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Ngày tổ chức (Dương lịch)</span>
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={date}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDate(val);
                        const autoLunar = formatLunarShortFromString(val);
                        if (autoLunar) {
                          setLunarDate(autoLunar);
                        }
                        clearManualOverride();
                      }}
                      placeholder="VD: 20/12/2026"
                      className="min-w-0 flex-1 rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                    />
                    <input
                      type="date"
                      aria-label="Chọn ngày trên lịch"
                      onChange={(e) => handleDatePickerChange(e.target.value)}
                      className="w-11 shrink-0 cursor-pointer rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-2 text-xs text-[#756A61] outline-none focus:border-[#C5A059]"
                      title="Chọn nhanh trên lịch"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-semibold text-[#3D342E]">
                    Ngày Âm lịch <span className="font-normal text-[#9A9188]">(tùy chọn)</span>
                  </label>
                  <input
                    type="text"
                    value={lunarDate}
                    onChange={(e) => {
                      setLunarDate(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="VD: 12/11 Âm lịch"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                </div>

                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D342E]">
                    <Link2 className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Link thiệp online</span>
                  </label>
                  <input
                    type="text"
                    value={cardLink}
                    onChange={(e) => {
                      setCardLink(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="https://thiep2t.id.vn/cuoi/ten-hai-ban"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold text-[#3D342E]">
                    <MapPin className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Tên nhà hàng / Địa chỉ cụ thể *</span>
                  </label>
                  <input
                    type="text"
                    value={venue}
                    onChange={(e) => {
                      setVenue(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="VD: Trung tâm Tiệc cưới Trống Đồng Palace — 489 Hoàng Quốc Việt, Hà Nội"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="mb-1.5 block text-xs font-semibold text-[#3D342E]">
                    Lời nhắn thêm / Dress code / SĐT liên hệ{' '}
                    <span className="font-normal text-[#9A9188]">(tùy chọn)</span>
                  </label>
                  <input
                    type="text"
                    value={extraNote}
                    onChange={(e) => {
                      setExtraNote(e.target.value);
                      clearManualOverride();
                    }}
                    placeholder="VD: Dress code: Trắng / Kem / Be • Hotline hỗ trợ: 09xx.xxx.xxx"
                    className="w-full rounded-xl border border-[#E6DDD3] bg-[#FDFBF8] px-3.5 py-2.5 text-sm text-[#2C2420] outline-none transition focus:border-[#C5A059] focus:bg-white"
                  />
                </div>
              </div>

              {/* Personalization Tone Controls */}
              <div className="mt-5 grid grid-cols-1 gap-3.5 rounded-2xl border border-[#F0E6D8] bg-[#FDFBF8] p-3.5 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8F6B29]">
                    <UserCheck className="h-3.5 w-3.5" />
                    <span>Cách xưng hô</span>
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {PRONOUN_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => {
                          setPronoun(opt.id);
                          clearManualOverride();
                        }}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          pronoun === opt.id
                            ? 'bg-[#2C2420] text-white shadow-2xs'
                            : 'border border-[#E6DDD3] bg-white text-[#5C534C] hover:border-[#C5A059]'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-[11px] font-bold uppercase tracking-wider text-[#8F6B29]">
                    Biểu tượng &amp; Hashtag
                  </label>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        { id: 'balanced', label: 'Thanh lịch' },
                        { id: 'rich', label: 'Sinh động' },
                        { id: 'minimal', label: 'Không icon' },
                      ] as const
                    ).map((lvl) => (
                      <button
                        key={lvl.id}
                        type="button"
                        onClick={() => {
                          setEmojiLevel(lvl.id);
                          clearManualOverride();
                        }}
                        className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                          emojiLevel === lvl.id
                            ? 'bg-[#C5A059] text-white shadow-2xs'
                            : 'border border-[#E6DDD3] bg-white text-[#5C534C] hover:border-[#C5A059]'
                        }`}
                      >
                        {lvl.label}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => {
                        setIncludeHashtags((v) => !v);
                        clearManualOverride();
                      }}
                      className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                        includeHashtags
                          ? 'bg-[#2C2420] text-white'
                          : 'border border-[#E6DDD3] bg-white text-[#5C534C] hover:border-[#C5A059]'
                      }`}
                    >
                      <Hash className="h-3 w-3" />
                      <span>Hashtag</span>
                    </button>
                  </div>
                </div>
              </div>
            </section>

            {/* 2. TEMPLATE PICKER (10 STYLES) */}
            <section className="rounded-3xl border border-[#EFE6DA] bg-white p-4 shadow-[0_12px_36px_rgba(44,36,32,0.05)] sm:p-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-serif text-xl font-semibold text-[#2C2420]">
                    2. Chọn kiểu thư mời Facebook
                  </h2>
                  <p className="mt-0.5 text-xs text-[#756A61]">
                    Chọn 1 trong 10 mẫu văn phong có sẵn — mỗi cặp đôi có thể biến tấu riêng
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setVariantIndex((v) => v + 1);
                    clearManualOverride();
                  }}
                  className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-[#D8BE84] bg-[#FFFBF2] px-3 py-1.5 text-xs font-semibold text-[#8F6B29] transition hover:bg-[#F5E9CE]"
                  title="Đổi câu mở đầu và câu kết để bài viết không đụng hàng"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Đổi câu mở &amp; kết</span>
                </button>
              </div>

              {/* Category Filter Pills */}
              <div className="mt-3.5 flex gap-1.5 overflow-x-auto pb-1">
                {FACEBOOK_INVITE_CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`shrink-0 cursor-pointer rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      selectedCategory === cat.id
                        ? 'bg-[#2C2420] text-white shadow-xs'
                        : 'border border-[#EFE6DA] bg-[#FDFBF8] text-[#6B5B45] hover:border-[#C5A059]'
                    }`}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>

              {/* Template Grid */}
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {filteredTemplates.map((tpl) => {
                  const isSelected = tpl.id === selectedTemplate.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => {
                        setSelectedTemplateId(tpl.id);
                        setCustomEditedText(null);
                      }}
                      className={`group flex cursor-pointer flex-col justify-between rounded-2xl border p-3.5 text-left transition ${
                        isSelected
                          ? 'border-[#C5A059] bg-[#FFFBF2] ring-2 ring-[#C5A059]/25'
                          : 'border-[#EFE6DA] bg-white hover:border-[#D8BE84] hover:bg-[#FDFBF8]'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-sm font-bold text-[#2C2420] group-hover:text-[#9A7432]">
                            {tpl.name}
                          </h3>
                          {tpl.badge ? (
                            <span className="shrink-0 rounded-full bg-[#C5A059] px-2 py-0.5 text-[10px] font-bold text-white">
                              {tpl.badge}
                            </span>
                          ) : isSelected ? (
                            <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[#C5A059] text-white">
                              <Check className="h-3 w-3" />
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-[#756A61]">
                          {tpl.subtitle}
                        </p>
                      </div>

                      <div className="mt-2.5 flex flex-wrap gap-1">
                        {tpl.tags.map((tag) => (
                          <span
                            key={tag}
                            className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${
                              isSelected
                                ? 'bg-[#F3E6CC] text-[#7A591D]'
                                : 'bg-[#F6F1EA] text-[#756A61]'
                            }`}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          {/* RIGHT COLUMN (5 cols): Sticky Live Facebook Preview & Copy */}
          <div className="space-y-4 lg:sticky lg:top-20 lg:col-span-5">
            <div className="overflow-hidden rounded-3xl border border-[#EFE6DA] bg-white shadow-[0_18px_48px_rgba(44,36,32,0.08)]">
              {/* Top Bar with Mode Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F3ECE2] bg-[#FDFBF8] px-4 py-3">
                <div className="inline-flex rounded-full border border-[#E6DDD3] bg-white p-0.5">
                  <button
                    type="button"
                    onClick={() => setPreviewTab('facebook')}
                    className={`cursor-pointer rounded-full px-3 py-1 text-xs font-semibold transition ${
                      previewTab === 'facebook'
                        ? 'bg-[#1877F2] text-white shadow-2xs'
                        : 'text-[#6B645C] hover:text-[#2C2420]'
                    }`}
                  >
                    Xem trước Facebook
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewTab('edit')}
                    className={`inline-flex cursor-pointer items-center gap-1 rounded-full px-3 py-1 text-xs font-semibold transition ${
                      previewTab === 'edit'
                        ? 'bg-[#2C2420] text-white shadow-2xs'
                        : 'text-[#6B645C] hover:text-[#2C2420]'
                    }`}
                  >
                    <Pencil className="h-3 w-3" />
                    <span>Tự sửa chữ</span>
                  </button>
                </div>

                {customEditedText !== null && (
                  <button
                    type="button"
                    onClick={() => setCustomEditedText(null)}
                    className="inline-flex cursor-pointer items-center gap-1 text-[11px] font-semibold text-[#9A7432] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Khôi phục theo mẫu</span>
                  </button>
                )}
              </div>

              {/* Preview Body */}
              {previewTab === 'facebook' ? (
                <div className="bg-[#F0F2F5] p-3 sm:p-4">
                  {/* Authentic Facebook Post Card */}
                  <div className="overflow-hidden rounded-2xl border border-[#DADDE1] bg-white shadow-xs">
                    {/* Post Author Row */}
                    <div className="flex items-center gap-2.5 px-3.5 pt-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#D8BE84] bg-[#FFFBF2] font-serif text-sm font-bold text-[#9A7432]">
                        {displayAuthorName.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold text-[#050505]">
                          {displayAuthorName}
                        </p>
                        <div className="flex items-center gap-1 text-[11px] text-[#65676B]">
                          <span>Vừa xong</span>
                          <span>•</span>
                          <Globe className="h-3 w-3" />
                        </div>
                      </div>
                    </div>

                    {/* Post Caption Text */}
                    <div className="max-h-[400px] overflow-y-auto px-3.5 py-3 text-[13.5px] leading-[1.55] whitespace-pre-wrap break-words text-[#050505]">
                      {displayedText}
                    </div>

                    {/* Link Preview Card (when cardLink is provided or default teaser) */}
                    <div className="border-t border-[#E4E6EB] bg-[#F0F2F5]">
                      <div className="relative h-40 w-full overflow-hidden bg-[#ECE5DA]">
                        <img
                          src={previewCoverImage}
                          alt="Ảnh bìa thiệp cưới"
                          className="h-full w-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                        <div className="absolute bottom-2.5 left-3 right-3 text-white">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-white/85">
                            Thiệp Cưới Online
                          </p>
                          <p className="font-serif text-lg font-semibold leading-tight">
                            {displayAuthorName}
                          </p>
                        </div>
                      </div>
                      <div className="px-3.5 py-2.5">
                        <p className="truncate text-[10px] font-semibold uppercase tracking-wider text-[#65676B]">
                          {cardLink.trim()
                            ? cardLink.trim().replace(/^https?:\/\//i, '').split('/')[0]
                            : 'THIEP2T.ID.VN'}
                        </p>
                        <p className="truncate text-xs font-bold text-[#050505]">
                          Thiệp Mời Lễ Thành Hôn — {displayAuthorName}
                        </p>
                        <p className="truncate text-[11px] text-[#65676B]">
                          {venue.trim() || 'Xem chi tiết lịch trình, bản đồ Google Maps & gửi lời chúc'}
                        </p>
                      </div>
                    </div>

                    {/* Facebook Reaction Bar */}
                    <div className="flex items-center justify-between border-t border-[#E4E6EB] px-3.5 py-2 text-[11px] text-[#65676B]">
                      <span>❤️👍 99+ lượt chúc phúc</span>
                      <span>28 bình luận</span>
                    </div>
                    <div className="grid grid-cols-3 border-t border-[#E4E6EB] py-1.5 text-xs font-semibold text-[#65676B]">
                      <span className="inline-flex items-center justify-center gap-1.5 py-1">
                        <ThumbsUp className="h-3.5 w-3.5" /> Thích
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 py-1">
                        <MessageCircle className="h-3.5 w-3.5" /> Bình luận
                      </span>
                      <span className="inline-flex items-center justify-center gap-1.5 py-1">
                        <Share2 className="h-3.5 w-3.5" /> Chia sẻ
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="p-4">
                  <label className="mb-1.5 block text-xs font-semibold text-[#3D342E]">
                    Chỉnh sửa trực tiếp nội dung trước khi sao chép
                  </label>
                  <textarea
                    rows={15}
                    value={displayedText}
                    onChange={(e) => setCustomEditedText(e.target.value)}
                    className="w-full rounded-2xl border border-[#E6DDD3] bg-[#FDFBF8] p-3.5 text-[13.5px] leading-relaxed text-[#2C2420] outline-none focus:border-[#C5A059] focus:bg-white"
                  />
                  <p className="mt-1.5 text-[11px] text-[#8E847A]">
                    Độ dài: {displayedText.length} ký tự • Đã căn dòng chuẩn dễ đọc trên điện thoại
                    &amp; máy tính.
                  </p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="space-y-2.5 border-t border-[#F3ECE2] bg-white p-4">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className={`flex w-full cursor-pointer items-center justify-center gap-2 rounded-full py-3 text-sm font-bold transition shadow-md ${
                    copied
                      ? 'bg-emerald-600 text-white'
                      : 'btn-bridal-gold text-white hover:brightness-105'
                  }`}
                >
                  {copied ? (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Đã sao chép! Dán lên Facebook ngay</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-4 w-4" />
                      <span>Sao chép đoạn thư mời</span>
                    </>
                  )}
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={handleShareFacebook}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#1877F2]/30 bg-[#E7F3FF] px-3 py-2.5 text-xs font-bold text-[#1877F2] transition hover:bg-[#D8EBFF]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Đăng Facebook</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setVariantIndex((v) => v + 1);
                      clearManualOverride();
                    }}
                    className="inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-full border border-[#E6DDD3] bg-[#FDFBF8] px-3 py-2.5 text-xs font-semibold text-[#2C2420] transition hover:border-[#C5A059]"
                  >
                    <RefreshCw className="h-3.5 w-3.5 text-[#C5A059]" />
                    <span>Đổi kiểu câu</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Helpful CTA for Users Without an Online Card Yet */}
            <div className="rounded-3xl border border-[#E6D5B8] bg-gradient-to-br from-[#FFFDF8] to-[#FBF3E4] p-4 shadow-2xs">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-white text-[#C5A059] shadow-xs ring-1 ring-[#E6D5B8]">
                  <Heart className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-[#2C2420]">
                    Chưa có link thiệp cưới online để gắn vào bài?
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-[#6B5B45]">
                    Tạo ngay thiệp cưới điện tử miễn phí kèm nhạc nền, bản đồ Google Maps và xác
                    nhận RSVP chỉ trong 3 phút để gắn vào bài đăng Facebook!
                  </p>
                  <Link
                    to="/create"
                    className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#2C2420] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#3F352E]"
                  >
                    <Wand2 className="h-3.5 w-3.5 text-[#E8CFA0]" />
                    <span>Tạo thiệp cưới miễn phí ngay</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};

export default FacebookInvitePage;
