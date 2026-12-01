import { describe, expect, test } from 'bun:test';
import { DELETED_FORMAT, TRANSCRIPT_FORMAT, type DeletedMessagesDoc, type TranscriptMessageView } from '@robo/shared';
import { asTranscriptDoc } from '../../transcript/src/deleted-doc';

const msg = (id: string, authorId: string, over: Partial<TranscriptMessageView> = {}): TranscriptMessageView => ({
    messageId: id, authorId, content: 'hi', createdAt: '2026-12-01T10:00:00.000Z', editedAt: null, deleted: false, deletedAt: null, revision: 0,
    referenceMessageId: null, isBot: false, isSystem: false, mentions: { users: [], roles: [], channels: [], everyone: false }, embeds: [], components: [],
    stickers: [], reactions: [], attachments: [], incompleteFields: [], editHistory: [], ...over,
});

const doc: DeletedMessagesDoc = {
    format: DELETED_FORMAT, id: 'dl_x', generatedAt: '2026-12-01T10:05:00.000Z', guild: { id: 'g', name: 'Guild', iconUrl: null }, channel: { id: 'c', name: 'general' },
    count: 3, missing: 1, users: { u1: { id: 'u1', username: 'sam', displayName: 'Sam', avatarUrl: null, bot: false } },
    messages: [msg('m1', 'u1'), msg('m2', 'u1', { editedAt: '2026-12-01T10:01:00.000Z', attachments: [{ id: 'a', url: 'u', proxyUrl: null, filename: 'a.png', contentType: 'image/png', size: 1, width: 1, height: 1, durationSeconds: null, spoiler: false, description: null, isImage: true }] })],
    by: { id: 'mod', name: 'Mod' }, at: '2026-12-01T10:05:00.000Z',
};

describe('deleted messages page', () => {
    test('becomes a transcript document the viewer can render', () => {
        const t = asTranscriptDoc(doc);
        expect(t.format).toBe(TRANSCRIPT_FORMAT);
        expect(t.messages.length).toBe(2);
        expect(t.stats.messageCount).toBe(2);
        expect(t.stats.editedCount).toBe(1);
        expect(t.stats.imageCount).toBe(1);
        expect(t.ticket.ownerId).toBe('');
        expect(t.ticket.channelName).toBe('general');
        expect(t.users.u1?.displayName).toBe('Sam');
    });
    test('a channel without a name still has one', () => {
        expect(asTranscriptDoc({ ...doc, channel: { id: 'c', name: null } }).ticket.channelName).toBe('deleted-channel');
    });
});
