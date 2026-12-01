import { TRANSCRIPT_FORMAT, type DeletedMessagesDoc, type TicketTranscriptDocument } from '@robo/shared';

/**
 * A bulk delete's page as a transcript document, so the same message list renders it. The ticket block holds neutral
 * values: no owner or claimer badges, no form answers, no channel events.
 */
export function asTranscriptDoc(d: DeletedMessagesDoc): TicketTranscriptDocument {
    const messages = d.messages;
    const channelName = d.channel.name || 'deleted-channel';
    return {
        format: TRANSCRIPT_FORMAT,
        transcriptId: d.id,
        generatedAt: d.generatedAt,
        locale: 'en',
        guild: d.guild,
        ticket: {
            number: 0,
            channelId: d.channel.id,
            channelName,
            channelTopic: null,
            panelName: '',
            optionLabel: '',
            openedAt: messages[0]?.createdAt ?? null,
            closedAt: d.at ?? d.generatedAt,
            closedBy: d.by?.id ?? null,
            closeReason: null,
            ownerId: '',
            claimerId: null,
            participants: [],
            answers: [],
        },
        users: d.users,
        messages,
        channelEvents: [],
        stats: {
            messageCount: messages.length,
            deletedCount: 0,
            editedCount: messages.filter((m) => m.revision > 0 || m.editedAt).length,
            attachmentCount: messages.reduce((n, m) => n + m.attachments.length, 0),
            imageCount: messages.reduce((n, m) => n + m.attachments.filter((a) => a.isImage).length, 0),
            renameCount: 0,
            participantCount: Object.keys(d.users).length,
        },
    };
}
