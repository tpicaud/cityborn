import { styled, View } from 'tamagui';
import { BodyText } from './BodyText';

const NoticeLayer = styled(View, {
  position: 'absolute',
  t: '0',
  l: '0',
  r: '0',
  pt: 'safe',
  px: '4',
  items: 'center',
  pointerEvents: 'none',
});

const NoticeFrame = styled(View, {
  mt: '2',
  px: '4',
  py: '2',
  rounded: 'full',
  backgroundColor: 'badge-fill',
});

type NoticeProps = {
  messages: string[];
};

export function Notice({ messages }: NoticeProps) {
  if (messages.length === 0) return null;

  return (
    <NoticeLayer>
      <NoticeFrame role="status">
        {messages.map((message: string) => (
          <BodyText key={message}>{message}</BodyText>
        ))}
      </NoticeFrame>
    </NoticeLayer>
  );
}
