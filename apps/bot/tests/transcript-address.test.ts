import { describe, expect, test } from 'bun:test';
import { dashboardAddress } from '../../transcript/address';

// Transcripts open on discord.robtic.org: the dashboard's session is there and nowhere else. Links already posted in
// Discord point at robtic.org and have to keep working.

const on = (host: string, path: string) => dashboardAddress(new Request(`http://robtic-ticket-transcripts:5180${path}`, { headers: { host } }));

describe('transcript address', () => {
    test('a link on robtic.org goes to the same page on discord.robtic.org', () => {
        expect(on('robtic.org', '/discord/transcripts/tr_showcase?lang=ar')).toBe('https://discord.robtic.org/discord/transcripts/tr_showcase?lang=ar');
        expect(on('www.robtic.org', '/discord/deleted/dl_mock1')).toBe('https://discord.robtic.org/discord/deleted/dl_mock1');
    });

    test('no redirect anywhere else, so the dashboard can fetch the page', () => {
        expect(on('robtic-ticket-transcripts:5180', '/discord/transcripts/tr_showcase')).toBeNull();
        expect(on('discord.robtic.org', '/discord/transcripts/tr_showcase')).toBeNull();
        expect(on('localhost:5180', '/transcript/tr_showcase')).toBeNull();
    });

    test('a path can not send people to another site', () => {
        expect(new URL(on('robtic.org', '//evil.example/x')!).host).toBe('discord.robtic.org');
    });
});
