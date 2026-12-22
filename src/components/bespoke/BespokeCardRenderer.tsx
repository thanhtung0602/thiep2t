import React from 'react';
import { BespokeTemplateId, WeddingCardData } from '../../types/wedding';
import {
  FlatLayPearlInvitationView,
  FlatLaySectionFocusId,
} from './FlatLayPearlInvitationView';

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
    case 'flatlay-pearl-couture':
    default:
      return <FlatLayPearlInvitationView {...rest} />;
  }
};
