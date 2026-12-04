'use client';

import { Notice } from '@cityborn/design-system';

type PlayerDepartureNoticeProps = {
  messages: string[];
};

export function PlayerDepartureNotice({
  messages,
}: PlayerDepartureNoticeProps) {
  return <Notice messages={messages} />;
}
