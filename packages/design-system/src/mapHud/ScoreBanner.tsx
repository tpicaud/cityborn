import type { ReactNode } from 'react';
import { styled, Text, View } from 'tamagui';
import { linearGradient } from '../palette';
import { FittedText } from './fittedText/FittedText';

const plateSlant: string = '-14deg';

type ScoreBannerProps = {
  caption: string;
  title: string;
  score: number;
};

const BannerRow = styled(View, {
  flexDirection: 'row',
  items: 'stretch',
  gap: '2',
});

const Plate = styled(View, {
  position: 'relative',
  justify: 'center',
  minH: '20 md:32',
  py: '3 md:4',
  variants: {
    tone: {
      title: {
        flex: 1,
        maxW: '60 md:96',
        pl: '5 md:8 max-xxs:3',
        pr: '8 md:12 max-xxs:6',
      },
      score: {
        ml: 'auto',
        w: '44 md:72',
        items: 'center',
        pl: '6 md:10',
        pr: '3 md:6',
      },
    },
  } as const,
});

const PlateBackdrop = styled(View, {
  position: 'absolute',
  t: '0',
  b: '0',
  rounded: '6 md:9',
  skewX: plateSlant,
  variants: {
    tone: {
      title: {
        l: '-8',
        r: '0',
        backgroundImage: linearGradient({
          name: 'dark-blue',
          angleInDegrees: 270,
        }),
        boxShadow: 'banner-plate-blue',
      },
      score: {
        l: '0',
        r: '-8',
        backgroundImage: linearGradient({
          name: 'yellow',
          angleInDegrees: 90,
        }),
        boxShadow: 'banner-plate-yellow',
      },
    },
  } as const,
});

const PlateInset = styled(View, {
  position: 'absolute',
  t: '1.5 md:2',
  b: '1.5 md:2',
  rounded: '4 md:7',
  borderWidth: '2 md:4',
  variants: {
    tone: {
      title: {
        l: '0',
        r: '2 md:3',
        bg: 'banner-title-shade',
        borderColor: 'banner-title-rim',
      },
      score: {
        l: '2 md:3',
        r: '0',
        bg: 'banner-score-shade',
        borderColor: 'banner-score-rim',
      },
    },
  } as const,
});

const PlateContent = styled(View, {
  position: 'relative',
});

const Caption = styled(Text, {
  fontFamily: 'body',
  fontSize: '4 md:7',
  lineHeight: '4 md:7',
  fontWeight: '600',
  color: 'banner-caption',
});

const TitleHeading = styled(View, {
  role: 'heading',
});

const Title = styled(Text, {
  fontFamily: 'body',
  fontWeight: '600',
  color: 'secondary-cyan',
});

const ScoreLine = styled(View, {
  flexDirection: 'row',
  items: 'baseline',
  gap: '1',
});

const Score = styled(Text, {
  fontFamily: 'body',
  fontSize: '11 md:12',
  lineHeight: '11 md:12',
  fontWeight: '700',
  color: 'white',
  textShadow: 'banner-score',
});

const ScoreUnit = styled(Text, {
  fontFamily: 'body',
  fontSize: '6 md:9',
  lineHeight: '6 md:9',
  fontWeight: '600',
  color: 'banner-unit',
  textShadow: 'banner-score',
});

type BannerPlateProps = {
  tone: 'title' | 'score';
  children: ReactNode;
};

function BannerPlate({ tone, children }: BannerPlateProps) {
  return (
    <Plate tone={tone}>
      <PlateBackdrop tone={tone}>
        <PlateInset tone={tone} />
      </PlateBackdrop>
      <PlateContent>{children}</PlateContent>
    </Plate>
  );
}

export function ScoreBanner({ caption, title, score }: ScoreBannerProps) {
  return (
    <BannerRow role="status">
      <BannerPlate tone="title">
        <Caption>{caption}</Caption>
        <TitleHeading aria-label={title}>
          <FittedText
            text={title}
            maxFontSize={{ phone: 8, tablet: 11 }}
            align="start"
            Text={Title}
          />
        </TitleHeading>
      </BannerPlate>
      <BannerPlate tone="score">
        <ScoreLine>
          <Score>{score}</Score>
          <ScoreUnit>Pts</ScoreUnit>
        </ScoreLine>
      </BannerPlate>
    </BannerRow>
  );
}
