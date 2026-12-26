import { memo } from 'react';
import { styled, Text, View } from 'tamagui';
import { verticalGradient } from '../palette';

type CountdownUrgency = 'calm' | 'warning' | 'critical';

type CountdownGaugeProps = {
  secondsLeft: number;
  remainingShare: number;
  urgency: CountdownUrgency;
};

type Percentage = `${number}%`;

const ringCenterRadiusShare: number = 29.75 / 70;
const ringThicknessShare: number = 10.5 / 70;

function percentage(share: number): Percentage {
  return `${share * 100}%`;
}

const GaugeFrame = styled(View, {
  role: 'timer',
  position: 'relative',
  w: '20 md:32',
  h: '20 md:32',
  rounded: 'full',
  borderWidth: '1',
  borderColor: 'secondary-cyan',
  backgroundImage: verticalGradient('dark-blue'),
});

const Ring = styled(View, {
  position: 'absolute',
  t: '6.25%',
  l: '6.25%',
  w: '87.5%',
  h: '87.5%',
  rounded: 'full',
  bg: 'gauge-track',
});

const HalfClip = styled(View, {
  position: 'absolute',
  t: '0',
  w: '50%',
  h: '100%',
  overflow: 'hidden',
});

const Rotator = styled(View, {
  position: 'absolute',
  t: '0',
  w: '200%',
  h: '100%',
});

const HalfDiskMask = styled(View, {
  position: 'absolute',
  t: '0',
  w: '50%',
  h: '100%',
  overflow: 'hidden',
  variants: {
    side: {
      left: { l: '0' },
      right: { l: '50%' },
    },
  } as const,
});

const Disk = styled(View, {
  position: 'absolute',
  t: '0',
  w: '200%',
  h: '100%',
  rounded: 'full',
  variants: {
    side: {
      left: { l: '0' },
      right: { l: '-100%' },
    },
    urgency: {
      calm: { bg: 'white' },
      warning: { bg: 'cta-orange' },
      critical: { bg: 'common-red' },
    },
  } as const,
});

type HalfDiskProps = {
  side: 'left' | 'right';
  urgency: CountdownUrgency;
};

const HalfDisk = memo(function HalfDisk({ side, urgency }: HalfDiskProps) {
  return (
    <HalfDiskMask side={side}>
      <Disk side={side} urgency={urgency} />
    </HalfDiskMask>
  );
});

type HalfArcProps = {
  half: 'left' | 'right';
  angleInDegrees: number;
  urgency: CountdownUrgency;
};

const HalfArc = memo(function HalfArc({
  half,
  angleInDegrees,
  urgency,
}: HalfArcProps) {
  const isRightHalf: boolean = half === 'right';

  return (
    <HalfClip l={isRightHalf ? '50%' : '0'}>
      <Rotator l={isRightHalf ? '-100%' : '0'} rotate={`${angleInDegrees}deg`}>
        <HalfDisk side={isRightHalf ? 'left' : 'right'} urgency={urgency} />
      </Rotator>
    </HalfClip>
  );
});

const ArcCapRotator = styled(View, {
  position: 'absolute',
  t: '0',
  l: '0',
  w: '100%',
  h: '100%',
});

const ArcCapDisk = styled(View, {
  position: 'absolute',
  t: percentage(0.5 - ringCenterRadiusShare - ringThicknessShare / 2),
  l: percentage(0.5 - ringThicknessShare / 2),
  w: percentage(ringThicknessShare),
  h: percentage(ringThicknessShare),
  rounded: 'full',
  variants: {
    urgency: {
      calm: { bg: 'white' },
      warning: { bg: 'cta-orange' },
      critical: { bg: 'common-red' },
    },
  } as const,
});

const Hub = styled(View, {
  position: 'absolute',
  t: percentage(ringThicknessShare),
  l: percentage(ringThicknessShare),
  r: percentage(ringThicknessShare),
  b: percentage(ringThicknessShare),
  rounded: 'full',
  items: 'center',
  justify: 'center',
  backgroundImage: verticalGradient('dark-blue'),
});

const SecondsLeft = styled(Text, {
  fontFamily: 'body',
  fontSize: '7 md:10',
  lineHeight: '7 md:10',
  fontWeight: '600',
  color: 'white',
  text: 'center',
  select: 'none',
});

type ArcCapProps = {
  angleInDegrees: number;
  urgency: CountdownUrgency;
};

const ArcCap = memo(function ArcCap({ angleInDegrees, urgency }: ArcCapProps) {
  return (
    <ArcCapRotator rotate={`${angleInDegrees}deg`}>
      <ArcCapDisk urgency={urgency} />
    </ArcCapRotator>
  );
});

const SecondsHub = memo(function SecondsHub({
  secondsLeft,
}: Pick<CountdownGaugeProps, 'secondsLeft'>) {
  return (
    <Hub>
      <SecondsLeft>{secondsLeft}</SecondsLeft>
    </Hub>
  );
});

export function CountdownGauge({
  secondsLeft,
  remainingShare,
  urgency,
}: CountdownGaugeProps) {
  const arcAngle: number = Math.min(Math.max(remainingShare, 0), 1) * 360;
  const rightAngle: number = Math.min(arcAngle, 180);
  const leftAngle: number = Math.max(arcAngle - 180, 0);

  return (
    <GaugeFrame aria-label={`${secondsLeft} secondes restantes`}>
      <Ring>
        {arcAngle > 0 && (
          <>
            <HalfArc
              half="right"
              angleInDegrees={rightAngle}
              urgency={urgency}
            />
            <HalfArc half="left" angleInDegrees={leftAngle} urgency={urgency} />
            <ArcCap angleInDegrees={0} urgency={urgency} />
            <ArcCap angleInDegrees={arcAngle} urgency={urgency} />
          </>
        )}
        <SecondsHub secondsLeft={secondsLeft} />
      </Ring>
    </GaugeFrame>
  );
}
