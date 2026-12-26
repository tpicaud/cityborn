'use client';

import { type Session, SessionIdSchema } from '@cityborn/api';
import { zodResolver } from '@hookform/resolvers/zod';
import { type QueryClient, useQueryClient } from '@tanstack/react-query';
import { type UseFormReturn, useForm } from 'react-hook-form';
import { z } from 'zod';
import { type DomainApis, useDomainApis } from '../../domains/apiProvider';
import { sessionQueryOptions } from '../../domains/session/sessionQueries';
import type { Navigation } from '../../platform/navigation';
import {
  type ErrorReporter,
  useErrorReporter,
} from '../../shared/errorReporter';
import type { FormSubmitHandler } from '../../shared/formSubmitHandler';
import { joinableSessionPath } from './sessionPath';

const sessionCodeLength: number = 6;
const sessionCodePattern: RegExp = new RegExp(`^\\d{${sessionCodeLength}}$`);

const JoinSessionSchema = z.object({
  code: z
    .string()
    .min(1, 'Il manque le code du lobby.')
    .regex(
      sessionCodePattern,
      `Le code doit contenir ${sessionCodeLength} chiffres`,
    )
    .pipe(SessionIdSchema),
});

export function formatSessionCodeInput(sessionCodeInput: string): string {
  return sessionCodeInput.replace(/\D/g, '').slice(0, sessionCodeLength);
}

type JoinSessionFormInput = z.input<typeof JoinSessionSchema>;
type JoinSessionFormValues = z.output<typeof JoinSessionSchema>;

type JoinSessionForm = UseFormReturn<
  JoinSessionFormInput,
  undefined,
  JoinSessionFormValues
>;

export type SessionJoinOptions = {
  navigation: Navigation;
};

export type SessionJoin = {
  joinSessionForm: JoinSessionForm;
  joinSession: FormSubmitHandler;
};

const joinSessionFormDefaultValues: JoinSessionFormInput = { code: '' };

export function useSessionJoin({
  navigation,
}: SessionJoinOptions): SessionJoin {
  const { sessionApi }: DomainApis = useDomainApis();
  const queryClient: QueryClient = useQueryClient();
  const { reportError }: ErrorReporter = useErrorReporter();
  const joinSessionForm: JoinSessionForm = useForm<
    JoinSessionFormInput,
    undefined,
    JoinSessionFormValues
  >({
    resolver: zodResolver(JoinSessionSchema),
    defaultValues: joinSessionFormDefaultValues,
  });

  const joinSession: (values: JoinSessionFormValues) => Promise<void> = async ({
    code,
  }: JoinSessionFormValues): Promise<void> => {
    try {
      const session: Session = await queryClient.query(
        sessionQueryOptions({ sessionApi, sessionId: code }),
      );
      navigation.push(joinableSessionPath(session));
    } catch (error: unknown) {
      reportError(error);
    }
  };

  return {
    joinSessionForm,
    joinSession: joinSessionForm.handleSubmit(joinSession),
  };
}
