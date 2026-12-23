import React from 'react';
import {
  BespokeTemplateId,
  FlatLayInfoBlock,
  FlatLayPearlBespokeData,
  GildedArchBespokeData,
  OliveVinylBespokeData,
  WeddingCardData,
  WeddingTimelineItem,
} from '../../types/wedding';
import {
  FlatLayPearlInvitationView,
  FlatLaySectionFocusId,
} from './FlatLayPearlInvitationView';
import { BespokeLayerControls } from './BespokeDraggableItem';
import { GildedMoonlightArchView } from './GildedMoonlightArchView';
import { OliveVinylBotanicalView } from './OliveVinylBotanicalView';
import { StorybookBearBunnyView } from '../StorybookBearBunnyView';

export interface BespokeCardRendererProps {
  bespokeId: BespokeTemplateId;
  card: WeddingCardData;
  isPreview?: boolean;
  isMobileFrame?: boolean;
  envelopeOpenExternal?: boolean;
  onEnvelopeOpenChange?: (open: boolean) => void;
  guestName?: string;
  animationReplayNonce?: number;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  activeEditSection?: FlatLaySectionFocusId | null;
  onSelectEditSection?: (section: FlatLaySectionFocusId) => void;
  layerControls?: BespokeLayerControls;
  // Direct tap-to-edit callbacks (enabled in BespokeStudioEditor)
  onInlinePatchBespoke?: (patch: Partial<FlatLayPearlBespokeData>) => void;
  onInlinePatchOlive?: (patch: Partial<OliveVinylBespokeData>) => void;
  onInlinePatchGilded?: (patch: Partial<GildedArchBespokeData>) => void;
  onInlinePatchCouple?: (patch: { groomName?: string; brideName?: string }) => void;
  onInlinePatchFamily?: (patch: {
    side: 'groom' | 'bride';
    fatherName?: string;
    motherName?: string;
    familyAddress?: string;
  }) => void;
  onInlinePatchStory?: (text: string) => void;
  onInlinePatchTimeline?: (idx: number, patch: Partial<WeddingTimelineItem>) => void;
  onInlinePatchCircleBlock?: (idx: number, patch: Partial<FlatLayInfoBlock>) => void;
  onDirectUploadPhoto?: (
    slot: 'envelopePolaroidUrl' | 'polaroidTopUrl' | 'polaroidBottomUrl',
    file: File
  ) => void;
  onDirectUploadOlivePhoto?: (
    slot: 'heroPhotoUrl' | 'groomAvatar' | 'brideAvatar' | `gallery:${number}`,
    file: File
  ) => void;
  onDirectUploadGildedPhoto?: (
    slot: 'heroPhotoUrl' | 'venuePhotoUrl' | `gallery:${number}`,
    file: File
  ) => void;
  uploadingPhotoSlot?: string | null;
}

/**
 * Central renderer router for completely standalone bespoke wedding templates.
 * Add new bespoke templates here as new cases so they never inherit the standard web card layout.
 */
export const BespokeCardRenderer: React.FC<BespokeCardRendererProps> = ({
  bespokeId,
  ...rest
}) => {
  switch (bespokeId) {
    case 'storybook-bear-bunny':
      return <StorybookBearBunnyView {...rest} />;
    case 'gilded-moonlight-arch':
      return <GildedMoonlightArchView {...rest} />;
    case 'olive-vinyl-botanical':
      return <OliveVinylBotanicalView {...rest} />;
    case 'flatlay-pearl-couture':
    default:
      return <FlatLayPearlInvitationView {...rest} />;
  }
};
