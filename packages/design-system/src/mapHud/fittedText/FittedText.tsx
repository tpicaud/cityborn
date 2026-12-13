import { type ComponentType, useState } from 'react';
import { type GetProps, styled, type TextProps, useMedia, View } from 'tamagui';
import {
  type FontSizeStep,
  fittedFontSizeStep,
  legibleFontSizeSteps,
  lineHeightStep,
} from './fittedFontSize';
import { type LineBreakSegment, lineBreakSegments } from './lineBreakSegments';

type FittedTextProps = {
  text: string;
  maxFontSize: { phone: FontSizeStep; tablet: FontSizeStep };
  align: 'start' | 'center';
  Text: ComponentType<TextProps>;
};

type MeasureLayout = GetProps<typeof View>['onLayout'];

const FittedFrame = styled(View, {
  position: 'relative',
  w: '100%',
});

const MeasurementLayer = styled(View, {
  position: 'absolute',
  t: '0',
  l: '0',
  r: '0',
  h: '0',
  overflow: 'scroll',
  flexDirection: 'row',
  items: 'flex-start',
  opacity: 0,
  pointerEvents: 'none',
});

const SegmentRow = styled(View, {
  flexDirection: 'row',
  variants: {
    align: {
      start: { justify: 'flex-start' },
      center: { justify: 'center' },
    },
  } as const,
});

type SegmentedTextProps = {
  segments: LineBreakSegment[];
  step: FontSizeStep;
  Text: ComponentType<TextProps>;
};

function SegmentedText({ segments, step, Text }: SegmentedTextProps) {
  return segments.map(({ start, text }: LineBreakSegment) => (
    <Text
      key={start}
      fontSize={`${step}`}
      lineHeight={`${lineHeightStep(step)}`}
      whiteSpace="pre"
    >
      {text}
    </Text>
  ));
}

function FittedTextLayout({ text, maxFontSize, align, Text }: FittedTextProps) {
  const { md }: ReturnType<typeof useMedia> = useMedia();
  const maxStep: FontSizeStep = md ? maxFontSize.tablet : maxFontSize.phone;
  const steps: FontSizeStep[] = legibleFontSizeSteps(maxStep);
  const segments: LineBreakSegment[] = lineBreakSegments(text);
  const [availableWidth, setAvailableWidth] = useState<number>();
  const [textWidths, setTextWidths] = useState<
    Partial<Record<FontSizeStep, number>>
  >({});
  const fittedStep: FontSizeStep | undefined = fittedFontSizeStep({
    steps,
    textWidths,
    availableWidth,
  });
  const shownStep: FontSizeStep = fittedStep ?? steps.at(-1) ?? maxStep;

  const measureAvailableWidth: MeasureLayout = ({ nativeEvent: { layout } }) =>
    setAvailableWidth(layout.width);

  const measureTextWidth =
    (step: FontSizeStep): MeasureLayout =>
    ({ nativeEvent: { layout } }) =>
      setTextWidths((widths: Partial<Record<FontSizeStep, number>>) => ({
        ...widths,
        [step]: layout.width,
      }));

  return (
    <FittedFrame onLayout={measureAvailableWidth}>
      <MeasurementLayer aria-hidden>
        {steps.map((step: FontSizeStep) => (
          <SegmentRow key={step} shrink={0} onLayout={measureTextWidth(step)}>
            <SegmentedText segments={segments} step={step} Text={Text} />
          </SegmentRow>
        ))}
      </MeasurementLayer>
      <SegmentRow
        align={align}
        flexWrap="wrap"
        opacity={fittedStep === undefined ? 0 : 1}
      >
        <SegmentedText segments={segments} step={shownStep} Text={Text} />
      </SegmentRow>
    </FittedFrame>
  );
}

export function FittedText(props: FittedTextProps) {
  return <FittedTextLayout key={props.text} {...props} />;
}
