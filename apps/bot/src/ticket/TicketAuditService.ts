import type { Guild } from "discord.js";
import { Logger } from "@robo/logger";
import { SettingsRepository } from "@robo/db";
import { t, type Locale, type MessageKey } from "@robo/shared";
import type { Payload } from "@/lib/messagePayload";

// The log channel: one Components card per open, claim, close, reopen and delete, in the server's language. Which
// channel is the ticket option's, else its panel's, else the server's (resolved by the caller with resolvePlaces);
// null: no log. Mentions show but nobody is pinged.
const settings = new SettingsRepository();

export type LogType = "opened" | "claimed" | "closed" | "reopened" | "deleted";
export interface LogFacts { by: string; ticket: string; option: string | null; number: string | null }

const LOOK: Record<LogType, { color: number; icon: string }> = {
    opened: { color: 0x1793ff, icon: "<:message:1578768380893204541>" },
    claimed: { color: 0x23a55a, icon: "<:usercheck:1578768648447721593>" },
    closed: { color: 0xf0b232, icon: "<:padlock:1578768396554739732>" },
    reopened: { color: 0x1793ff, icon: "<:padlockunlocked:1578768405249400882>" },
    deleted: { color: 0xf23f43, icon: "<:trash:1578768629367832606>" },
};

/** One log entry as a Components V2 card. */
export function logCard(type: LogType, f: LogFacts, locale: Locale, at = new Date()): Payload {
    const label = (k: string) => t(locale, `logcard.${k}` as MessageKey);
    const lines = [
        `**${label("by")}:** ${f.by}`,
        `**${label("ticket")}:** ${f.ticket}`,
        ...(f.option ? [`**${label("option")}:** ${f.option}`] : []),
        ...(f.number ? [`**${label("number")}:** #${f.number}`] : []),
        `**${label("when")}:** <t:${Math.floor(at.getTime() / 1000)}:R>`,
    ];
    return {
        components: [{ type: 17, accent_color: LOOK[type].color, components: [
            { type: 10, content: `### ${LOOK[type].icon} ${label(type)}` },
            { type: 10, content: lines.join("\n") },
        ] }],
        flags: 1 << 15,
        allowedMentions: { parse: [] },
    };
}

export class TicketAuditService {
    async log(guild: Guild, channelId: string | null, type: LogType, facts: LogFacts) {
        if (!channelId) return;
        const s = await settings.get(guild.id);
        try {
            const channel = guild.channels.cache.get(channelId) ?? (await guild.channels.fetch(channelId).catch(() => null));
            if (channel?.isSendable()) await channel.send(logCard(type, facts, s.general.language) as never);
        } catch (err) {
            Logger.warn(`[TicketLog] ${guild.id}: ${(err as Error).message}`);
        }
    }
}
