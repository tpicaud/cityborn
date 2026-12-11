import { SessionMode } from '@cityborn/api';
import type { DeepMocked } from '@golevelup/ts-jest';
import { createMock } from '@golevelup/ts-jest';
import { EventService } from './event.service';
import { type CreateEvent, createEvent, type Event } from './event.types';
import type { EventRepository } from './repositories/event.repository';

describe('createEvent', () => {
  it('preserves the typed event payload', () => {
    const event: CreateEvent<'session_created'> = createEvent({
      visitorId: 'visitor-1',
      name: 'session_created',
      properties: { mode: SessionMode.SOLO, quickPlay: false },
    });

    expect(event).toEqual({
      visitorId: 'visitor-1',
      name: 'session_created',
      properties: { mode: SessionMode.SOLO, quickPlay: false },
    });
  });
});

describe('EventService.trackEvent', () => {
  it('persists the event and its properties', async () => {
    const eventRepository: DeepMocked<EventRepository> =
      createMock<EventRepository>();
    const eventService: EventService = new EventService(eventRepository);
    const event: CreateEvent<'session_created'> = createEvent({
      visitorId: 'visitor-1',
      name: 'session_created',
      properties: { mode: SessionMode.SOLO, quickPlay: false },
    });
    eventRepository.create.mockResolvedValue({
      id: 'event-1',
      ...event,
      created_at: '2026-01-01T00:00:00.000Z',
    });

    const persistedEvent: Event = await eventService.trackEvent(event);

    expect(eventRepository.create).toHaveBeenCalledWith(event);
    expect(persistedEvent.id).toBe('event-1');
  });
});
