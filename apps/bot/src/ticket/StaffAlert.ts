import type { Guild } from "discord.js";
import { Logger } from "@robo/logger";
import { t, type Locale, type TicketGeneral, type TicketOption, type TicketStaffAlert } from "@robo/shared";
import { renderMessage, type Payload, type Row, type Vars } from "@/lib/messagePayload";

// Call the staff: when a ticket opens, the alert goes to a staff channel: the option's own, the server's, or none.
// It pings only the roles picked for it and always carries a Go to ticket button. A failure never stops the ticket.

const GO_EMOJI = { name: "message", id: "1578768380893204541" };

/** The alert for a new ticket of this option, or null (off, or no channel). */
export function resolveStaffAlert(general: TicketGeneral, option: Pick<TicketOption, "staffAlertMode" | "staffAlert">): TicketStaffAlert | null {
    if (option.staffAlertMode === "off") return null;
    const a = option.staffAlertMode === "own" ? option.staffAlert : general.staffAlert;
    return a?.enabled && a.channelId ? a : null;
}

/** The alert message: the design, the roles' mentions (so they're pinged), and the Go to ticket link. */
export function alertPayload(a: TicketStaffAlert, vars: Vars, url: string, locale: Locale): Payload {
    const go: Row = { type: 1, components: [{ type: 2, style: 5, url, label: t(locale, "alert.go"), emoji: GO_EMOJI }] };
    const pings = a.roleIds.map((id) => `<@&${id}>`).join(" ");
    const mentions = { roles: [...a.roleIds], users: [] as string[] };
    const design = !pings ? a.design
        : a.design.format === "components"
            ? { ...a.design, blocks: [{ id: "pings", type: "text" as const, content: pings }, ...a.design.blocks] }
            : { ...a.design, content: [pings, a.design.content].filter((s) => s.trim()).join("\n") };
    return renderMessage(design, vars, [go], mentions);
}

/** Posts the alert for a new ticket (when there is one). */
export async function postStaffAlert(guild: Guild, general: TicketGeneral, option: TicketOption, vars: Vars, channelId: string): Promise<void> {
    const a = resolveStaffAlert(general, option);
    if (!a?.channelId) return;
    try {
        const ch = guild.channels.cache.get(a.channelId) ?? (await guild.channels.fetch(a.channelId).catch(() => null));
        if (!ch?.isSendable()) return void Logger.warn(`[alert] ${guild.id}: channel ${a.channelId} not found or not sendable`);
        await ch.send(alertPayload(a, vars, `https://discord.com/channels/${guild.id}/${channelId}`, general.language) as never);
    } catch (err) {
        Logger.warn(`[alert] ${guild.id}: ${(err as Error).message}`);
    }
}
