import { createHash, createHmac, randomBytes } from "node:crypto";
import { Logger } from "@robo/logger";
import type { TicketSettings } from "@robo/shared";

// Robtic Staff link: the staff member who claims a ticket gets the points set on the dashboard (Settings → Robtic
// Staff), through Robtic Staff's points API. Robtic Staff decides the rest: people who aren't its staff are ignored,
// staff on a break get break points, and the idempotency key means one claim never counts twice.
//
//   STAFF_POINTS_API_URL    defaults to robtic-staff on the stack's internal network
//   STAFF_CONNECTOR_SECRET  this bot's connector key for Robtic Staff (admin console → Vault → Connectors; Staff
//                           checks it against CONNECTOR_TICKET_SECRET). Never sent: each request is signed with it.

const URL_ = (process.env.STAFF_POINTS_API_URL?.trim() || "http://robtic-staff:8788/internal/staff/points").replace(/\/+$/, "");

/**
 * The signature Robtic Staff checks (robtic-staff src/modules/internal-api/connector.ts): HMAC-SHA256 with this bot's
 * connector key over v1, caller, timestamp, a one-time nonce, METHOD, path + query and sha256(body), one per line.
 */
export function connectorHeaders(method: string, url: string, body = ""): Record<string, string> {
    const secret = process.env.STAFF_CONNECTOR_SECRET?.trim() ?? "";
    if (!secret) Logger.warn("[staff points] STAFF_CONNECTOR_SECRET is not set: Robtic Staff will refuse this call");
    const u = new URL(url);
    const timestamp = String(Date.now());
    const nonce = randomBytes(16).toString("hex");
    const text = ["v1", "ticket", timestamp, nonce, method.toUpperCase(), u.pathname + u.search, createHash("sha256").update(body).digest("hex")].join("\n");
    return {
        "x-robtic-connector": "ticket",
        "x-robtic-timestamp": timestamp,
        "x-robtic-nonce": nonce,
        "x-robtic-signature": `v1=${createHmac("sha256", secret).update(text).digest("hex")}`,
    };
}

export async function sendClaimPoints(settings: TicketSettings, guildId: string, userId: string, ticket: { channelId: string; number: number }): Promise<void> {
    const sp = settings.general.staffPoints;
    if (!sp?.enabled || !(sp.perClaim > 0)) return;
    const body = JSON.stringify({
        guildId,
        userId,
        amount: sp.perClaim,
        type: "ticket",
        reason: `Claimed ticket #${ticket.number}`,
        idempotencyKey: `ticket-claim:${ticket.channelId}:${userId}`,
    });
    try {
        const res = await fetch(URL_, {
            method: "POST",
            headers: { "content-type": "application/json", ...connectorHeaders("POST", URL_, body) },
            body,
            signal: AbortSignal.timeout(5000),
        });
        const answer = (await res.json().catch(() => null)) as { ignored?: boolean; duplicate?: boolean; error?: string } | null;
        if (!res.ok) Logger.warn(`[staff points] ${res.status} for ${userId} in ${guildId}: ${answer?.error ?? "no reason"}`);
        else if (!answer?.ignored && !answer?.duplicate) Logger.info(`[staff points] +${sp.perClaim} to ${userId} for ticket #${ticket.number}`);
    } catch (err) {
        // Robtic Staff not in this stack or down: the claim itself still worked.
        Logger.warn(`[staff points] couldn't reach Robtic Staff: ${(err as Error).message}`);
    }
}
