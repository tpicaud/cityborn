import type { ComponentType } from 'react';
import { styled, Text, View } from 'tamagui';
import { type AssetImageProps, useAssetImage } from './assetImage';
import { Caption } from './Caption';
import { PressableFrame } from './PressableFrame';

type RosterStatusTone = 'online' | 'offline';

export type RosterStatus = {
  label: string;
  tone: RosterStatusTone;
};

type RosterRemoval = {
  label: string;
  onPress: () => void;
};

type RosterRowProps = {
  label: string;
  crownLabel?: string;
  status?: RosterStatus;
  removal?: RosterRemoval;
};

const RosterRowFrame = styled(View, {
  flexDirection: 'row',
  items: 'center',
  gap: '1.5 md:2.5',
  minH: '9 md:16',
  py: '1 md:2.5',
  pr: '2 md:4',
  rounded: 'full',
  borderWidth: '1 md:2',
  variants: {
    crowned: {
      true: {
        pl: '2 md:4',
        borderColor: 'roster-highlight-border',
        backgroundColor: 'roster-highlight-fill',
      },
      false: {
        pl: '3.5 md:7',
        borderColor: 'transparent',
        backgroundColor: 'roster-row-fill',
      },
    },
  } as const,
});

const Crown = styled(View, {
  w: '5 md:10',
  h: '5 md:10',
  pointerEvents: 'none',
});

const RosterLabel = styled(Text, {
  flex: 1,
  minW: '0',
  fontFamily: 'body',
  fontSize: '3 md:7',
  lineHeight: '3 md:7',
  fontWeight: '500',
  color: 'white',
});

const StatusTag = styled(View, {
  flexDirection: 'row',
  items: 'center',
  gap: '1 md:2',
  px: '2 md:4',
  py: '1.5 md:3',
  rounded: 'full',
  borderWidth: '1 md:2',
  variants: {
    tone: {
      online: {
        borderColor: 'status-online',
        backgroundColor: 'status-online-fill',
      },
      offline: {
        borderColor: 'status-offline-border',
        backgroundColor: 'status-offline-fill',
      },
    },
  } as const,
});

const StatusDot = styled(View, {
  w: '2.5 md:5',
  h: '2.5 md:5',
  rounded: 'full',
  variants: {
    tone: {
      online: { backgroundColor: 'status-online' },
      offline: { backgroundColor: 'status-offline' },
    },
  } as const,
});

const StatusLabel = styled(Caption, {
  fontSize: '2 md:6',
  lineHeight: '2 md:6',
  select: 'none',
  variants: {
    tone: {
      online: { color: 'status-online' },
      offline: { color: 'status-offline' },
    },
  } as const,
});

const RemoveFrame = styled(PressableFrame, {
  w: '6 md:10',
  h: '6 md:10',
  p: '0',
  rounded: 'full',
  backgroundColor: 'transparent',
  opacity: 'press:0.7',
});

export function RosterRow({
  label,
  crownLabel,
  status,
  removal,
}: RosterRowProps) {
  const AssetImage: ComponentType<AssetImageProps> = useAssetImage();

  return (
    <RosterRowFrame crowned={crownLabel !== undefined}>
      {crownLabel !== undefined && (
        <Crown role="img" aria-label={crownLabel}>
          <AssetImage asset="common/crown" />
        </Crown>
      )}
      <RosterLabel numberOfLines={1}>{label}</RosterLabel>
      {status && (
        <StatusTag tone={status.tone}>
          <StatusDot tone={status.tone} />
          <StatusLabel tone={status.tone}>{status.label}</StatusLabel>
        </StatusTag>
      )}
      {removal && (
        <RemoveFrame aria-label={removal.label} onPress={removal.onPress}>
          <AssetImage asset="common/close" />
        </RemoveFrame>
      )}
    </RosterRowFrame>
  );
}
