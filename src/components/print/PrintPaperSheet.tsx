import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { WeddingCardData } from '../../types/wedding';
import {
  extractPrintWeddingDetails,
  PRINT_PAPER_SIZES,
  PrintCardOptions,
  PrintPaperProfile,
  PrintWeddingDetails,
} from '../../utils/printPaperProfile';

export type PrintSheetKind =
  | 'cover'
  | 'ceremony'
  | 'reception'
  | 'bifold-outer'
  | 'bifold-inner'
  | 'envelope';

interface PrintPaperSheetProps {
  card: WeddingCardData;
  profile: PrintPaperProfile;
  options: PrintCardOptions;
  sheetKind: PrintSheetKind;
  /** Optional scale width in px for screen preview; omitted in raw print DOM where mm rules apply */
  previewWidthPx?: number;
}

/** 4-Corner Print-Shop Hairline Crop Marks (3mm bleed visual indicator) */
const PrintCropMarksOverlay: React.FC<{ isDark: boolean; showFoldCenter?: boolean }> = ({
  isDark,
  showFoldCenter = false,
}) => {
  const stroke = isDark ? 'rgba(255,255,255,0.45)' : 'rgba(40,32,26,0.42)';
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-30">
      {/* Top-Left */}
      <span style={{ backgroundColor: stroke }} className="absolute left-2.5 top-0 h-2.5 w-px" />
      <span style={{ backgroundColor: stroke }} className="absolute left-0 top-2.5 h-px w-2.5" />
      {/* Top-Right */}
      <span style={{ backgroundColor: stroke }} className="absolute right-2.5 top-0 h-2.5 w-px" />
      <span style={{ backgroundColor: stroke }} className="absolute right-0 top-2.5 h-px w-2.5" />
      {/* Bottom-Left */}
      <span style={{ backgroundColor: stroke }} className="absolute bottom-0 left-2.5 h-2.5 w-px" />
      <span style={{ backgroundColor: stroke }} className="absolute bottom-2.5 left-0 h-px w-2.5" />
      {/* Bottom-Right */}
      <span style={{ backgroundColor: stroke }} className="absolute bottom-0 right-2.5 h-2.5 w-px" />
      <span style={{ backgroundColor: stroke }} className="absolute bottom-2.5 right-0 h-px w-2.5" />

      {showFoldCenter && (
        <>
          <span
            style={{ borderColor: stroke }}
            className="absolute inset-y-2.5 left-1/2 w-0 -translate-x-1/2 border-l border-dashed opacity-55"
          />
          <span
            style={{ backgroundColor: stroke }}
            className="absolute left-1/2 top-0 h-2 w-px -translate-x-1/2"
          />
          <span
            style={{ backgroundColor: stroke }}
            className="absolute bottom-0 left-1/2 h-2 w-px -translate-x-1/2"
          />
        </>
      )}
    </div>
  );
};

/** Authentic Vector Perimeter Frame matching the exact online template style */
const PrintFrameVector: React.FC<{ profile: PrintPaperProfile }> = ({ profile }) => {
  const strokeMain = profile.borderColor;
  const strokeAccent = profile.goldFoilColor;

  if (profile.frameStyle === 'hexagon') {
    return (
      <svg
        viewBox="0 0 360 510"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        aria-hidden="true"
      >
        <polygon
          points="180,18 336,88 336,422 180,492 24,422 24,88"
          fill="none"
          stroke={strokeAccent}
          strokeWidth="1.6"
          opacity="0.88"
        />
        <polygon
          points="180,26 328,93 328,417 180,484 32,417 32,93"
          fill="none"
          stroke={strokeMain}
          strokeWidth="0.9"
          opacity="0.65"
        />
      </svg>
    );
  }

  if (profile.frameStyle === 'polygon-gold') {
    return (
      <svg
        viewBox="0 0 360 510"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        aria-hidden="true"
      >
        <polygon
          points="56,18 304,18 342,66 342,444 304,492 56,492 18,444 18,66"
          fill="none"
          stroke={strokeAccent}
          strokeWidth="1.5"
          opacity="0.85"
        />
        <polygon
          points="62,26 298,26 334,71 334,439 298,484 62,484 26,439 26,71"
          fill="none"
          stroke={strokeAccent}
          strokeWidth="0.7"
          opacity="0.5"
        />
      </svg>
    );
  }

  if (
    profile.frameStyle === 'capsule-arch' ||
    profile.frameStyle === 'couture-arch' ||
    profile.frameStyle === 'velvet-arch'
  ) {
    return (
      <svg
        viewBox="0 0 360 510"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        aria-hidden="true"
      >
        <path
          d="M24,180 C24,68 92,22 180,22 C268,22 336,68 336,180 L336,488 L24,488 Z"
          fill="none"
          stroke={strokeAccent}
          strokeWidth="1.4"
          opacity="0.82"
        />
        <path
          d="M32,182 C32,78 96,30 180,30 C264,30 328,78 328,182 L328,480 L32,480 Z"
          fill="none"
          stroke={strokeMain}
          strokeWidth="0.75"
          opacity="0.55"
        />
      </svg>
    );
  }

  if (profile.frameStyle === 'newspaper') {
    return (
      <div
        aria-hidden="true"
        style={{ borderColor: strokeMain }}
        className="pointer-events-none absolute inset-[14px] z-10 border-[1.8px]"
      >
        <div
          style={{ borderColor: strokeMain }}
          className="absolute inset-[3px] border opacity-55"
        />
      </div>
    );
  }

  if (profile.frameStyle === 'royal-songhy') {
    return (
      <svg
        viewBox="0 0 360 510"
        preserveAspectRatio="none"
        className="pointer-events-none absolute inset-0 z-10 h-full w-full"
        aria-hidden="true"
      >
        <rect x="18" y="18" width="324" height="474" fill="none" stroke={strokeAccent} strokeWidth="1.6" />
        <rect x="26" y="26" width="308" height="458" fill="none" stroke={strokeAccent} strokeWidth="0.8" opacity="0.65" />
        {/* Traditional Oriental Corner Fretwork */}
        <path d="M18,46 L46,46 L46,18 M342,46 L314,46 L314,18 M18,464 L46,464 L46,492 M342,464 L314,464 L314,492" fill="none" stroke={strokeAccent} strokeWidth="1.6" />
      </svg>
    );
  }

  // Classic double / garden editorial / marble emerald / minimal fine / olive botanical
  return (
    <div
      aria-hidden="true"
      style={{ borderColor: strokeMain }}
      className="pointer-events-none absolute inset-[15px] z-10 rounded-[6px] border opacity-80"
    >
      <div
        style={{ borderColor: strokeAccent }}
        className="absolute inset-[4px] rounded-[4px] border opacity-50"
      />
    </div>
  );
};

/** Small Emblem Divider (Song Hỷ 囍, Twin Rings, or Monogram Crest) */
const PrintEmblemBadge: React.FC<{
  profile: PrintPaperProfile;
  monogram: string;
  size?: 'sm' | 'md';
}> = ({ profile, monogram, size = 'md' }) => {
  const dim = size === 'sm' ? 'h-7 w-7 text-xs' : 'h-9 w-9 text-sm';

  if (profile.emblemType === 'song-hy') {
    return (
      <span
        style={{
          color: profile.accentColor,
          borderColor: `${profile.accentColor}66`,
          backgroundColor: profile.isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.65)',
        }}
        className={`inline-flex ${dim} items-center justify-center rounded-full border font-serif font-bold leading-none`}
      >
        囍
      </span>
    );
  }

  if (profile.emblemType === 'rings') {
    return (
      <svg
        viewBox="0 0 48 26"
        className={size === 'sm' ? 'h-4 w-8' : 'h-5 w-10'}
        fill="none"
        aria-hidden="true"
      >
        <circle cx="18" cy="14" r="9" stroke={profile.goldFoilColor} strokeWidth="1.4" />
        <circle cx="30" cy="14" r="9" stroke={profile.goldFoilColor} strokeWidth="1.4" />
        <polygon points="24,2 26.5,5.5 24,8 21.5,5.5" fill={profile.goldFoilColor} />
      </svg>
    );
  }

  return (
    <span
      style={{
        color: profile.accentColor,
        borderColor: `${profile.goldFoilColor}88`,
        fontFamily: profile.headingFont,
      }}
      className={`inline-flex ${dim} items-center justify-center rounded-full border px-2 text-[10px] font-bold tracking-wider`}
    >
      {monogram}
    </span>
  );
};

/** SHEET 1: COVER / SAVE THE DATE */
const CoverFaceContent: React.FC<{
  card: WeddingCardData;
  profile: PrintPaperProfile;
  details: PrintWeddingDetails;
  options: PrintCardOptions;
  compact?: boolean;
}> = ({ card, profile, details, options, compact = false }) => {
  const firstShort = options.hostSide === 'bride-first' ? details.brideShort : details.groomShort;
  const secondShort = options.hostSide === 'bride-first' ? details.groomShort : details.brideShort;
  const guestLabel = options.customGuestName.trim();

  return (
    <div
      className={`relative z-20 flex h-full w-full flex-col items-center justify-between text-center ${
        compact ? 'px-6 py-7' : 'px-8 py-9'
      }`}
    >
      {/* Top Eyebrow / Masthead */}
      <div className="w-full">
        {profile.frameStyle === 'newspaper' ? (
          <div style={{ borderColor: profile.borderColor }} className="border-b-2 pb-1.5">
            <div className="flex items-center justify-between text-[7.5px] font-semibold uppercase tracking-[0.18em]">
              <span style={{ color: profile.inkMuted }}>SPECIAL EDITION</span>
              <span style={{ color: profile.accentColor }}>
                {details.dayPadded}.{details.monthPadded}.{details.yearFull}
              </span>
            </div>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
              className="mt-1 text-[17px] font-bold tracking-[0.06em]"
            >
              THE WEDDING POST
            </p>
          </div>
        ) : (
          <>
            <div className="flex justify-center">
              <PrintEmblemBadge profile={profile} monogram={details.monogram} size="sm" />
            </div>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
              className="mt-2 text-[10px] font-semibold uppercase tracking-[0.28em]"
            >
              {details.isBirthday ? 'Save The Birthday' : profile.saveTheDateHeading}
            </p>
          </>
        )}
      </div>

      {/* Center: Photo OR Illustration + Couple Script Names */}
      <div className="flex w-full flex-col items-center">
        {options.showCoverPhoto && card.heroPhotoUrl ? (
          <div
            style={{
              borderColor: profile.goldFoilColor,
              borderRadius:
                profile.frameStyle === 'newspaper'
                  ? '4px'
                  : profile.frameStyle === 'hexagon'
                    ? '14px'
                    : '999px 999px 14px 14px',
            }}
            className={`relative overflow-hidden border p-1 shadow-xs ${
              compact ? 'mb-3 h-[126px] w-[104px]' : 'mb-4 h-[162px] w-[132px]'
            }`}
          >
            <img
              src={card.heroPhotoUrl}
              alt={`${details.groomShort} & ${details.brideShort}`}
              style={{
                borderRadius:
                  profile.frameStyle === 'newspaper'
                    ? '2px'
                    : profile.frameStyle === 'hexagon'
                      ? '10px'
                      : '999px 999px 10px 10px',
              }}
              className="h-full w-full object-cover object-top"
            />
          </div>
        ) : profile.coverIllustrationUrl ? (
          <img
            src={profile.coverIllustrationUrl}
            alt=""
            className={`mb-2 object-contain ${compact ? 'h-[98px]' : 'h-[128px]'}`}
          />
        ) : (
          <div className="my-3 flex items-center gap-3">
            <span style={{ backgroundColor: profile.borderColor }} className="h-px w-10 opacity-70" />
            <PrintEmblemBadge profile={profile} monogram={details.monogram} />
            <span style={{ backgroundColor: profile.borderColor }} className="h-px w-10 opacity-70" />
          </div>
        )}

        {details.isBirthday ? (
          <>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
              className="text-[10px] font-bold uppercase tracking-[0.22em]"
            >
              {details.birthdayAge}
            </p>
            <p
              style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
              className={compact ? 'mt-1 text-[28px] leading-[1.14]' : 'mt-1 text-[35px] leading-[1.14]'}
            >
              {details.groomShort}
            </p>
          </>
        ) : (
          <>
            <p
              style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
              className={compact ? 'text-[26px] leading-[1.12]' : 'text-[33px] leading-[1.12]'}
            >
              {firstShort}
            </p>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
              className="my-0.5 text-[13px] italic"
            >
              &amp;
            </p>
            <p
              style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
              className={compact ? 'text-[26px] leading-[1.12]' : 'text-[33px] leading-[1.12]'}
            >
              {secondShort}
            </p>
          </>
        )}

        {/* Date Pill Line */}
        <div
          style={{ borderColor: `${profile.goldFoilColor}88`, color: profile.inkSecondary }}
          className="mt-2.5 flex items-center gap-2 border-y px-4 py-1 text-[10.5px] font-semibold tracking-[0.22em]"
        >
          <span>{details.dayPadded}</span>
          <span style={{ color: profile.accentColor }}>•</span>
          <span>{details.monthPadded}</span>
          <span style={{ color: profile.accentColor }}>•</span>
          <span>{details.yearFull}</span>
        </div>
      </div>

      {/* Bottom Guest Invitation Line (Dotted line for calligraphy pen OR pre-printed guest name) */}
      <div className="w-full pt-1">
        <p
          style={{ color: profile.inkMuted }}
          className="text-[8.5px] font-semibold uppercase tracking-[0.22em]"
        >
          Trân Trọng Kính Mời
        </p>
        {guestLabel ? (
          <p
            style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
            className="mt-1 text-[13.5px] font-bold"
          >
            {guestLabel}
          </p>
        ) : (
          <div
            style={{ borderColor: `${profile.inkMuted}88` }}
            className="mx-auto mt-3.5 w-[78%] border-b border-dotted"
          />
        )}
      </div>
    </div>
  );
};

/** SHEET 2: VIETNAMESE FAMILY ANNOUNCEMENT & CEREMONY (TỜ BÁO TIN) */
const CeremonyFaceContent: React.FC<{
  profile: PrintPaperProfile;
  details: PrintWeddingDetails;
  options: PrintCardOptions;
  compact?: boolean;
}> = ({ profile, details, options, compact = false }) => {
  if (details.isBirthday) {
    return (
      <div
        className={`relative z-20 flex h-full w-full flex-col items-center justify-between text-center ${
          compact ? 'px-5 py-6' : 'px-7 py-8'
        }`}
      >
        <div className="w-full">
          <p
            style={{ color: profile.accentColor }}
            className="text-[9px] font-bold uppercase tracking-[0.26em]"
          >
            HAPPY BIRTHDAY CELEBRATION
          </p>
          <p
            style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
            className="mt-1 text-[15px] font-bold uppercase tracking-[0.14em]"
          >
            {details.birthdayAge}
          </p>
        </div>

        <div className="flex w-full flex-col items-center">
          <PrintEmblemBadge profile={profile} monogram={details.monogram} size="sm" />
          <p
            style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
            className={compact ? 'mt-3 text-[25px] leading-tight' : 'mt-3 text-[31px] leading-tight'}
          >
            {details.groomFull}
          </p>
          <p
            style={{ color: profile.inkSecondary }}
            className="mx-auto mt-3 line-clamp-5 max-w-[235px] text-[9.5px] leading-relaxed"
          >
            {details.storyNote ||
              'Rất vui và hạnh phúc khi được đón những người thân yêu nhất đến chung vui, thổi nến và lưu giữ kỷ niệm đáng nhớ trong ngày sinh nhật!'}
          </p>
        </div>

        <div
          style={{ borderColor: `${profile.goldFoilColor}66` }}
          className="w-full border-t pt-3 text-center"
        >
          <p
            style={{ color: profile.inkSecondary }}
            className="text-[8.5px] font-semibold uppercase tracking-[0.16em]"
          >
            Tổ chức tại {details.banquetVenue}
          </p>
          <div
            style={{ color: profile.inkPrimary, fontFamily: profile.headingFont }}
            className="mt-1.5 flex items-center justify-center gap-2 text-[13px] font-bold"
          >
            <span>Vào lúc {details.banquetTime}</span>
            <span style={{ color: profile.accentColor }}>|</span>
            <span>
              {details.dayPadded}.{details.monthPadded}.{details.yearFull}
            </span>
          </div>
          {details.banquetAddress && (
            <p style={{ color: profile.inkMuted }} className="mt-1 line-clamp-2 text-[8px] leading-snug">
              {details.banquetAddress}
            </p>
          )}
        </div>
      </div>
    );
  }

  const leftSide =
    options.hostSide === 'bride-first'
      ? {
          label: 'NHÀ GÁI',
          father: details.brideFather,
          mother: details.brideMother,
          address: details.brideAddress,
        }
      : {
          label: 'NHÀ TRAI',
          father: details.groomFather,
          mother: details.groomMother,
          address: details.groomAddress,
        };

  const rightSide =
    options.hostSide === 'bride-first'
      ? {
          label: 'NHÀ TRAI',
          father: details.groomFather,
          mother: details.groomMother,
          address: details.groomAddress,
        }
      : {
          label: 'NHÀ GÁI',
          father: details.brideFather,
          mother: details.brideMother,
          address: details.brideAddress,
        };

  const firstPerson =
    options.hostSide === 'bride-first'
      ? { name: details.brideFull, role: details.brideRole }
      : { name: details.groomFull, role: details.groomRole };
  const secondPerson =
    options.hostSide === 'bride-first'
      ? { name: details.groomFull, role: details.groomRole }
      : { name: details.brideFull, role: details.brideRole };

  return (
    <div
      className={`relative z-20 flex h-full w-full flex-col items-center justify-between text-center ${
        compact ? 'px-5 py-6' : 'px-7 py-8'
      }`}
    >
      {/* 2-Column Parents Header */}
      <div className="grid w-full grid-cols-2 gap-3 text-center">
        {[leftSide, rightSide].map((fam) => (
          <div key={fam.label} className="space-y-0.5">
            <p
              style={{ color: profile.accentColor }}
              className="text-[8.5px] font-bold uppercase tracking-[0.2em]"
            >
              {fam.label}
            </p>
            <p
              style={{ color: profile.inkPrimary }}
              className="text-[9.5px] font-semibold leading-snug"
            >
              {fam.father}
            </p>
            <p
              style={{ color: profile.inkPrimary }}
              className="text-[9.5px] font-semibold leading-snug"
            >
              {fam.mother}
            </p>
            <p
              style={{ color: profile.inkMuted }}
              className="line-clamp-2 text-[7.8px] leading-snug"
            >
              {fam.address}
            </p>
          </div>
        ))}
      </div>

      {/* Hairline Divider + Announcement Heading */}
      <div className="w-full">
        <div
          style={{ backgroundColor: profile.borderColor }}
          className="mx-auto mb-2.5 h-px w-20 opacity-60"
        />
        <p
          style={{ color: profile.inkMuted }}
          className="text-[8.5px] font-semibold uppercase tracking-[0.2em]"
        >
          TRÂN TRỌNG BÁO TIN
        </p>
        <p
          style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
          className="mt-0.5 text-[14px] font-bold uppercase tracking-[0.14em]"
        >
          {details.ceremonyTitle} CỦA CON CHÚNG TÔI
        </p>
      </div>

      {/* Full Names of Groom & Bride with Traditional Emblem */}
      <div className="my-1 flex w-full flex-col items-center">
        <p
          style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
          className={compact ? 'text-[22px] leading-tight' : 'text-[27px] leading-tight'}
        >
          {firstPerson.name}
        </p>
        <p
          style={{ color: profile.inkMuted }}
          className="text-[8.5px] font-medium uppercase tracking-[0.18em]"
        >
          {firstPerson.role}
        </p>

        <div className="my-2 flex items-center gap-2.5">
          <span style={{ backgroundColor: profile.goldFoilColor }} className="h-px w-8 opacity-65" />
          <PrintEmblemBadge profile={profile} monogram={details.monogram} size="sm" />
          <span style={{ backgroundColor: profile.goldFoilColor }} className="h-px w-8 opacity-65" />
        </div>

        <p
          style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
          className={compact ? 'text-[22px] leading-tight' : 'text-[27px] leading-tight'}
        >
          {secondPerson.name}
        </p>
        <p
          style={{ color: profile.inkMuted }}
          className="text-[8.5px] font-medium uppercase tracking-[0.18em]"
        >
          {secondPerson.role}
        </p>
      </div>

      {/* Ceremony Time, Date, Lunar Date & Venue */}
      <div
        style={{ borderColor: `${profile.goldFoilColor}66` }}
        className="w-full border-t pt-3 text-center"
      >
        <p
          style={{ color: profile.inkSecondary }}
          className="text-[8.5px] font-semibold uppercase tracking-[0.16em]"
        >
          Hôn lễ được cử hành tại {details.ceremonyVenue}
        </p>
        <div
          style={{ color: profile.inkPrimary, fontFamily: profile.headingFont }}
          className="mt-1.5 flex items-center justify-center gap-2 text-[13px] font-bold"
        >
          <span>Vào lúc {details.ceremonyTime}</span>
          <span style={{ color: profile.accentColor }}>|</span>
          <span>
            {details.dayPadded}.{details.monthPadded}.{details.yearFull}
          </span>
        </div>
        {details.ceremonyLunar && (
          <p style={{ color: profile.inkMuted }} className="mt-0.5 text-[8.5px] italic">
            ({details.ceremonyLunar})
          </p>
        )}
        {details.ceremonyAddress && (
          <p style={{ color: profile.inkMuted }} className="mt-1 line-clamp-2 text-[8px] leading-snug">
            {details.ceremonyAddress}
          </p>
        )}
      </div>
    </div>
  );
};

/** SHEET 3: RECEPTION / BANQUET INVITATION + OPTIONAL ONLINE QR (TỜ MỜI TIỆC) */
const ReceptionFaceContent: React.FC<{
  profile: PrintPaperProfile;
  details: PrintWeddingDetails;
  options: PrintCardOptions;
  compact?: boolean;
}> = ({ profile, details, options, compact = false }) => {
  const guestLabel = options.customGuestName.trim();

  return (
    <div
      className={`relative z-20 flex h-full w-full flex-col items-center justify-between text-center ${
        compact ? 'px-5 py-6' : 'px-7 py-8'
      }`}
    >
      {/* Invitation Header */}
      <div className="w-full">
        <p
          style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
          className="text-[13px] font-bold uppercase tracking-[0.22em]"
        >
          TRÂN TRỌNG KÍNH MỜI
        </p>
        {guestLabel ? (
          <p
            style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
            className="mt-1.5 text-[14px] font-bold"
          >
            {guestLabel}
          </p>
        ) : (
          <div
            style={{ borderColor: `${profile.inkMuted}99` }}
            className="mx-auto mt-3.5 w-[76%] border-b border-dotted"
          />
        )}
        <p
          style={{ color: profile.inkSecondary }}
          className="mx-auto mt-2.5 max-w-[230px] text-[9.5px] leading-relaxed"
        >
          {details.isBirthday
            ? `Đến dự buổi tiệc mừng sinh nhật chung vui cùng ${details.groomShort} tại`
            : 'Đến dự buổi tiệc rượu chung vui cùng gia đình chúng tôi tại'}
        </p>
      </div>

      {/* Venue Name & Address */}
      <div className="w-full">
        <p
          style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
          className={compact ? 'text-[16px] font-bold leading-snug' : 'text-[19px] font-bold leading-snug'}
        >
          {details.banquetVenue}
        </p>
        {details.banquetAddress && (
          <p
            style={{ color: profile.inkMuted }}
            className="mx-auto mt-1 max-w-[240px] text-[9px] leading-snug"
          >
            {details.banquetAddress}
          </p>
        )}
      </div>

      {/* Structured Date / Time Block */}
      <div
        style={{
          borderColor: `${profile.goldFoilColor}88`,
          backgroundColor: profile.isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.55)',
        }}
        className="w-full rounded-xl border px-3 py-2.5"
      >
        <div className="grid grid-cols-3 items-center divide-x" style={{ borderColor: `${profile.goldFoilColor}55` }}>
          <div className="px-1">
            <p style={{ color: profile.inkMuted }} className="text-[7.5px] uppercase tracking-wider">
              Vào lúc
            </p>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
              className="mt-0.5 text-[14px] font-bold"
            >
              {details.banquetTime}
            </p>
          </div>
          <div className="px-1" style={{ borderColor: `${profile.goldFoilColor}55` }}>
            <p style={{ color: profile.inkMuted }} className="text-[7.5px] uppercase tracking-wider">
              {details.weekdayVi}
            </p>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
              className="mt-0.5 text-[18px] font-bold leading-none"
            >
              {details.dayPadded}
            </p>
          </div>
          <div className="px-1" style={{ borderColor: `${profile.goldFoilColor}55` }}>
            <p style={{ color: profile.inkMuted }} className="text-[7.5px] uppercase tracking-wider">
              Tháng {details.monthPadded}
            </p>
            <p
              style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
              className="mt-0.5 text-[14px] font-bold"
            >
              {details.yearFull}
            </p>
          </div>
        </div>
        {details.banquetLunar && (
          <p style={{ color: profile.inkMuted }} className="mt-1.5 text-[8.5px] italic">
            ({details.banquetLunar})
          </p>
        )}
        <p style={{ color: profile.inkSecondary }} className="mt-1 text-[8px] font-medium">
          Đón khách: {details.welcomeTime} • Khai tiệc: {details.banquetTime}
        </p>
      </div>

      {/* Bottom: Closing Note + Optional Online QR Bridge */}
      <div className="w-full">
        {options.showOnlineQr ? (
          <div className="flex items-center justify-between gap-2.5 text-left">
            <div className="min-w-0 flex-1">
              <p style={{ color: profile.inkSecondary }} className="text-[8.5px] italic leading-relaxed">
                Sự hiện diện của Quý khách là niềm vinh hạnh lớn của gia đình chúng tôi!
              </p>
              <p
                style={{ fontFamily: profile.scriptFont, color: profile.accentColor }}
                className="mt-1 text-[16px] leading-none"
              >
                Rất hân hạnh đón tiếp!
              </p>
              <p style={{ color: profile.inkMuted }} className="mt-1 text-[7.2px]">
                Quét mã QR xem thiệp online &amp; chỉ đường Google Maps
              </p>
            </div>
            <div className="shrink-0 rounded-lg border border-[#E2D6C5] bg-white p-1.5 shadow-2xs">
              <QRCodeSVG
                data-qr="true"
                value={details.onlineUrl}
                size={compact ? 48 : 54}
                bgColor="#FFFFFF"
                fgColor="#1E1815"
                level="M"
              />
            </div>
          </div>
        ) : (
          <div className="text-center">
            <p style={{ color: profile.inkSecondary }} className="text-[9px] italic leading-relaxed">
              Sự hiện diện của Quý khách là niềm vinh hạnh lớn cho gia đình chúng tôi!
            </p>
            <p
              style={{ fontFamily: profile.scriptFont, color: profile.accentColor }}
              className="mt-1.5 text-[19px] leading-none"
            >
              Rất hân hạnh được đón tiếp!
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

/** BACK COVER PANEL (Used on left side of Bifold Outer spread) */
const BifoldBackCoverContent: React.FC<{
  profile: PrintPaperProfile;
  details: PrintWeddingDetails;
  options: PrintCardOptions;
}> = ({ profile, details, options }) => (
  <div className="relative z-20 flex h-full w-full flex-col items-center justify-between px-6 py-8 text-center">
    <p
      style={{ color: profile.inkMuted }}
      className="text-[8px] font-semibold uppercase tracking-[0.26em]"
    >
      THANK YOU FOR CELEBRATING WITH US
    </p>

    <div className="flex flex-col items-center">
      <PrintEmblemBadge profile={profile} monogram={details.monogram} />
      <p
        style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
        className="mt-3 text-[24px] leading-none"
      >
        {details.isBirthday ? details.groomShort : `${details.groomShort} & ${details.brideShort}`}
      </p>
      <p style={{ color: profile.inkMuted }} className="mt-1.5 text-[9px] tracking-[0.2em]">
        {details.dayPadded} • {details.monthPadded} • {details.yearFull}
      </p>
      {options.showOnlineQr && (
        <div className="mt-4 flex flex-col items-center">
          <div className="rounded-lg border border-[#E2D6C5] bg-white p-1.5 shadow-2xs">
            <QRCodeSVG data-qr="true" value={details.onlineUrl} size={58} bgColor="#FFFFFF" fgColor="#1E1815" level="M" />
          </div>
          <p style={{ color: profile.inkMuted }} className="mt-1.5 text-[7.5px]">
            Quét mã QR xem bản đồ &amp; xác nhận tham dự
          </p>
        </div>
      )}
    </div>

    <p style={{ color: profile.inkMuted }} className="text-[8px] italic">
      Trân trọng cảm ơn!
    </p>
  </div>
);

/** ENVELOPE FACE (Landscape 18×13cm matching stationery envelope) */
const EnvelopeFaceContent: React.FC<{
  profile: PrintPaperProfile;
  details: PrintWeddingDetails;
  options: PrintCardOptions;
}> = ({ profile, details, options }) => {
  const guestLabel = options.customGuestName.trim();
  return (
    <div className="relative z-20 flex h-full w-full flex-col justify-between px-9 py-8">
      {/* Top-Left Return / Couple Crest */}
      <div className="flex items-start justify-between">
        <div>
          <p
            style={{ color: profile.accentColor }}
            className="text-[8.5px] font-bold uppercase tracking-[0.26em]"
          >
            {details.isBirthday ? 'THIỆP MỜI SINH NHẬT' : 'THIỆP MỜI CƯỚI'}
          </p>
          <p
            style={{ fontFamily: profile.scriptFont, color: profile.inkPrimary }}
            className="mt-1 text-[24px] leading-none"
          >
            {details.isBirthday ? details.groomShort : `${details.groomShort} & ${details.brideShort}`}
          </p>
          <p style={{ color: profile.inkMuted }} className="mt-1 text-[9px] tracking-[0.22em]">
            {details.dayPadded}.{details.monthPadded}.{details.yearFull}
          </p>
        </div>
        <PrintEmblemBadge profile={profile} monogram={details.monogram} />
      </div>

      {/* Bottom-Right Recipient Lines */}
      <div className="ml-auto w-[68%] text-left">
        <p
          style={{ fontFamily: profile.headingFont, color: profile.accentColor }}
          className="text-[11px] font-bold uppercase tracking-[0.2em]"
        >
          Trân Trọng Kính Mời:
        </p>
        {guestLabel ? (
          <p
            style={{ fontFamily: profile.headingFont, color: profile.inkPrimary }}
            className="mt-2 border-b border-dotted pb-1 text-[16px] font-bold"
          >
            {guestLabel}
          </p>
        ) : (
          <div className="mt-4 space-y-5">
            <div style={{ borderColor: `${profile.inkMuted}99` }} className="w-full border-b border-dotted" />
            <div style={{ borderColor: `${profile.inkMuted}77` }} className="w-[82%] border-b border-dotted" />
          </div>
        )}
      </div>
    </div>
  );
};

export const PrintPaperSheet: React.FC<PrintPaperSheetProps> = ({
  card,
  profile,
  options,
  sheetKind,
  previewWidthPx,
}) => {
  const sizeSpec = PRINT_PAPER_SIZES[options.paperSize];
  const details = extractPrintWeddingDetails(card, options.hostSide);

  const isBifold = sheetKind === 'bifold-outer' || sheetKind === 'bifold-inner';
  const isEnvelope = sheetKind === 'envelope';

  const sheetWidthMm = isBifold
    ? sizeSpec.widthMm * 2
    : isEnvelope
      ? sizeSpec.heightMm + 10
      : sizeSpec.widthMm;
  const sheetHeightMm = isEnvelope ? sizeSpec.widthMm + 10 : sizeSpec.heightMm;

  const aspectRatio = sheetWidthMm / sheetHeightMm;
  const previewHeightPx = previewWidthPx ? Math.round(previewWidthPx / aspectRatio) : undefined;

  const paperStyle: React.CSSProperties = {
    backgroundColor: profile.paperBg,
    backgroundImage: profile.paperBgImageUrl
      ? `linear-gradient(180deg, ${profile.paperBg}d9 0%, ${profile.paperBgSecondary}cc 100%), url("${profile.paperBgImageUrl}")`
      : `linear-gradient(180deg, ${profile.paperBg} 0%, ${profile.paperBgSecondary} 100%)`,
    backgroundSize: 'cover',
    backgroundPosition: 'center',
    fontFamily: profile.bodyFont,
    color: profile.inkPrimary,
    ...(previewWidthPx
      ? { width: `${previewWidthPx}px`, height: `${previewHeightPx}px` }
      : { width: `${sheetWidthMm}mm`, height: `${sheetHeightMm}mm` }),
  };

  return (
    <div
      data-print-sheet={sheetKind}
      data-width-mm={sheetWidthMm}
      data-height-mm={sheetHeightMm}
      style={paperStyle}
      className="print-paper-sheet relative overflow-hidden select-none shadow-[0_18px_45px_-16px_rgba(30,22,16,0.28)]"
    >
      {/* Subtle Corner Botanical Ornament when template provides one */}
      {profile.cornerOrnamentUrl && !isBifold && (
        <>
          <img
            src={profile.cornerOrnamentUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -top-2 z-[12] h-20 w-20 object-contain opacity-80 mix-blend-multiply"
          />
          <img
            src={profile.cornerOrnamentUrl}
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 -left-2 z-[12] h-20 w-20 rotate-180 object-contain opacity-75 mix-blend-multiply"
          />
        </>
      )}

      {options.showCropMarks && (
        <PrintCropMarksOverlay isDark={profile.isDark} showFoldCenter={isBifold} />
      )}

      {isBifold ? (
        <div className="relative z-20 grid h-full w-full grid-cols-2">
          <div className="relative h-full w-full overflow-hidden">
            <PrintFrameVector profile={profile} />
            {sheetKind === 'bifold-outer' ? (
              <BifoldBackCoverContent profile={profile} details={details} options={options} />
            ) : (
              <CeremonyFaceContent profile={profile} details={details} options={options} compact />
            )}
          </div>
          <div className="relative h-full w-full overflow-hidden">
            <PrintFrameVector profile={profile} />
            {sheetKind === 'bifold-outer' ? (
              <CoverFaceContent card={card} profile={profile} details={details} options={options} compact />
            ) : (
              <ReceptionFaceContent profile={profile} details={details} options={options} compact />
            )}
          </div>
        </div>
      ) : isEnvelope ? (
        <>
          <div
            aria-hidden="true"
            style={{ borderColor: profile.borderColor }}
            className="pointer-events-none absolute inset-[14px] z-10 rounded-[6px] border opacity-75"
          />
          <EnvelopeFaceContent profile={profile} details={details} options={options} />
        </>
      ) : (
        <>
          <PrintFrameVector profile={profile} />
          {sheetKind === 'cover' && (
            <CoverFaceContent card={card} profile={profile} details={details} options={options} />
          )}
          {sheetKind === 'ceremony' && (
            <CeremonyFaceContent profile={profile} details={details} options={options} />
          )}
          {sheetKind === 'reception' && (
            <ReceptionFaceContent profile={profile} details={details} options={options} />
          )}
        </>
      )}
    </div>
  );
};
