import type { Client } from '@reciple/core';
import { EventModule } from './EventModule.js';
import { useClient } from '../../../helpers/hooks.js';
import type { ClientEvents } from 'discord.js';

export abstract class ClientEventModule<Event extends keyof ClientEvents> extends EventModule<ClientEvents, Event> {
    public emitter: Client = useClient();
    public abstract event: Event;
}
