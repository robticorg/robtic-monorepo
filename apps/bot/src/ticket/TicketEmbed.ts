import type { Guild, GuildMember } from "discord.js";
import { t, type Locale, type MessageKey, type TicketAction, type TicketAnswers, type TicketCome, type TicketOption, type TicketPanel, type TicketSleep } from "@robo/shared";
import { button, emojiOf, fill, renderMessage, slotRows, type Payload, type Row, type SlotItem, type Vars } from "@/lib/messagePayload";
import { controlRows } from "@/Permissions/buttons";
import { IDS, type TicketContext } from "./types";

// The messages the bot posts: a panel (its design with the ticket options), a new ticket's welcome (with its controls),
// the form answers, the closed message (with Reopen / Transcript / Delete), the !come direct message, and the one-line
// notices after a control (the dashboard's text, or the built-in line in the server's language).

/** A panel: all its ticket options as buttons (with its info buttons beside them), or all in one menu. */
export function panelPayload(panel: TicketPanel, guild: Guild): Payload {
    const place = panel.display === "menu" ? "menu" as const : "button" as const;
    const items: SlotItem[] = [
        ...panel.options.map((o): SlotItem => ({
            placement: place,
            button: button(IDS.open(panel.id, o.id), o.label, o.emoji, o.style),
            option: { label: o.label, value: o.id, description: o.description, emoji: o.emoji },
        })),
        ...(place === "button" ? panel.infoButtons.filter((i) => i.panelId).map((i): SlotItem => ({
            placement: "button",
            button: button(IDS.info(i.panelId, i.id), i.label, i.emoji, i.style),
            option: { label: i.label, value: IDS.infoValue(i.panelId, i.id), emoji: i.emoji },
        })) : []),
    ];
    return renderMessage(panel.message, { server: guild.name }, slotRows(items, IDS.menu(panel.id), panel.placeholder));
}

/** Sleep's two messages: in the ticket (pings the owner), and the direct message with a link back to the ticket. */
export function sleepPayloads(z: TicketSleep, vars: Vars, url: string, ownerId: string): { inTicket: Payload; dm: Payload } {
    const link: Row = { type: 1, components: [{ type: 2, style: 5, url, label: "Go to the ticket", emoji: { name: "🎫" } }] };
    return {
        inTicket: renderMessage(z.ticketMessage, vars, [], { users: [ownerId], roles: [] }),
        dm: renderMessage(z.dmMessage, vars, [link], { users: [], roles: [] }),
    };
}

export function ticketVars(guild: Guild, owner: GuildMember | { id: string; displayName: string }, option: Pick<TicketOption, "label" | "supportRoleIds">, number: number, channelId?: string): Vars {
    return {
        user: `<@${owner.id}>`,
        username: owner.displayName,
        support: option.supportRoleIds.map((id) => `<@&${id}>`).join(" "),
        option: option.label,
        number: String(number).padStart(4, "0"),
        server: guild.name,
        channel: channelId ? `<#${channelId}>` : "",
    };
}

/** The words of a ticket that already exists. */
export async function varsOf(guild: Guild, ctx: TicketContext): Promise<Vars> {
    const owner = await guild.members.fetch(ctx.ticket.ownerId).catch(() => null);
    const option = ctx.option ?? { label: ctx.ticket.optionLabel, supportRoleIds: [] };
    return ticketVars(guild, owner ?? { id: ctx.ticket.ownerId, displayName: ctx.ticket.ownerId }, option, ctx.ticket.number, ctx.ticket.channelId);
}

/** The welcome message: the option's design with its controls; it pings the owner and the support roles only. */
export function welcomePayload(option: TicketOption, vars: Vars, ownerId: string): Payload {
    return renderMessage(option.welcome, vars, controlRows(option.controls, false), { users: [ownerId], roles: option.supportRoleIds });
}

/** One answer as the form gave it. */
export interface FormAnswer { question: string; answer: string }

const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, Math.max(0, n - 1))}…` : s);

/**
 * The answer variables: {answers} (every question and answer), {answer:1}…{answer:5}, {question:1}…{question:5}.
 * Long answers are shortened (the full ones stay in the database and the transcript); messages also cut text to fit.
 */
export function answerVars(answers: readonly FormAnswer[]): Vars {
    const list = answers.slice(0, 5);
    const each = list.length ? Math.floor(3000 / list.length) : 0;
    const vars: Vars = {
        answers: list.map((a) => `**${cut(a.question || "?", 200)}**\n> ${cut(a.answer || "—", Math.max(50, each - Math.min(a.question.length, 200) - 10)).replace(/\n/g, "\n> ")}`).join("\n"),
    };
    for (let i = 0; i < 5; i++) {
        vars[`answer:${i + 1}`] = list[i] ? cut(list[i]!.answer, 1000) : "";
        vars[`question:${i + 1}`] = list[i] ? cut(list[i]!.question, 200) : "";
    }
    return vars;
}

/** Discord's limit for all embed text in one message (every embed together). */
const MESSAGE_EMBED_TEXT = 6000;

/** Cuts the last embed so all of them together fit Discord's per-message limit. */
function fitEmbeds(embeds: Record<string, unknown>[]): Record<string, unknown>[] {
    const len = (e: Record<string, unknown>) => {
        const f = (e.fields as { name: string; value: string }[] | undefined) ?? [];
        return String(e.title ?? "").length + String(e.description ?? "").length + String((e.footer as { text?: string } | undefined)?.text ?? "").length
            + String((e.author as { name?: string } | undefined)?.name ?? "").length + f.reduce((n, x) => n + x.name.length + x.value.length, 0);
    };
    const before = embeds.slice(0, -1).reduce((n, e) => n + len(e), 0);
    const last = { ...embeds[embeds.length - 1]! };
    let room = Math.max(0, MESSAGE_EMBED_TEXT - before);
    const keep = (s: string) => { const out = s.slice(0, room); room -= out.length; return out; };
    if (last.title) last.title = keep(String(last.title));
    if (last.description) last.description = keep(String(last.description));
    if (Array.isArray(last.fields)) last.fields = (last.fields as { name: string; value: string; inline?: boolean }[]).map((x) => ({ ...x, name: keep(x.name) || "​", value: keep(x.value) || "​" })).filter((x) => x.name !== "​" || x.value !== "​");
    if (last.footer) last.footer = { text: keep(String((last.footer as { text?: string }).text ?? "")) };
    return [...embeds.slice(0, -1), last];
}

/**
 * The welcome message, with the answers as a second embed inside it when the option asks for that and the welcome is
 * an embed (a Components message can't hold one: there the answers stay their own message).
 */
export function welcomeWithAnswers(option: TicketOption, vars: Vars, ownerId: string, answers: readonly FormAnswer[], locale: Locale): Payload & { answersInside: boolean } {
    const p = welcomePayload(option, vars, ownerId);
    const a = option.answers;
    if (!a?.inWelcome || option.welcome.format !== "embed" || !answers.length || !option.questions.length) return { ...p, answersInside: false };
    let extra: Record<string, unknown> | undefined;
    try {
        extra = a.design?.format === "embed" ? renderMessage(a.design, vars, []).embeds?.[0] : answersPayload(locale, ownerId, [...answers]).embeds?.[0];
    } catch { extra = answersPayload(locale, ownerId, [...answers]).embeds?.[0]; }
    if (!extra) return { ...p, answersInside: false };
    return { ...p, embeds: fitEmbeds([...(p.embeds ?? []), extra]), answersInside: true };
}

/** The answers message: the option's design, or Robtic's built-in look when it has none (design null). */
export function answersMessage(a: TicketAnswers, vars: Vars, answers: readonly FormAnswer[], locale: Locale, ownerId: string): Payload {
    if (!a.design) return answersPayload(locale, ownerId, [...answers]);
    // A saved design that can't be read (damaged document) must never stop a ticket opening: the built-in look then.
    try { return renderMessage(a.design, vars, [], { parse: [] }); } catch { return answersPayload(locale, ownerId, [...answers]); }
}

export function answersPayload(locale: Locale, ownerId: string, answers: { question: string; answer: string }[]): Payload {
    return {
        embeds: [{
            description: t(locale, "open.answers", { user: `<@${ownerId}>` }),
            color: 0x1793ff,
            fields: answers.slice(0, 25).map((a) => ({ name: a.question.slice(0, 256) || "?", value: (a.answer || "—").slice(0, 1024) })),
        }],
        components: [],
        allowedMentions: { parse: [] },
    };
}

/** The closed message: the option's design ({closer} and {reason} filled in) with the closed controls. Pings nobody. */
export function closedPayload(locale: Locale, option: TicketOption, vars: Vars, by: string, reason: string | null): Payload {
    return renderMessage(option.closed, { ...vars, closer: `<@${by}>`, reason: reason || t(locale, "closed.noReason") }, controlRows(option.controls, true), { users: [], roles: [] });
}

/** The !come direct message, with its "Go to the ticket" link button. */
export function comePayload(come: TicketCome, vars: Vars, url: string): Payload {
    const e = emojiOf(come.button.emoji);
    const label = come.button.label.trim();
    const link: Row = { type: 1, components: [{ type: 2, style: 5, url, ...(label ? { label: label.slice(0, 80) } : {}), ...(e ? { emoji: e } : {}) }] };
    return renderMessage(come.message, vars, [link], { users: [], roles: [] });
}

const BUILT_IN: Partial<Record<TicketAction, MessageKey>> = {
    claim: "claimed", rename: "renamed", add: "added", remove: "removed", transfer: "transferred", reopen: "reopened",
};

/**
 * What the bot says after a control: the dashboard's text for it ({staff} {member} {name} and the ticket's words), else
 * the built-in line in the server's language. `builtIn` forces a built-in line (e.g. "unclaimed").
 */
export function noticeText(ctx: TicketContext, action: TicketAction, vars: Vars, who: { staff: string; member?: string; name?: string }, builtIn?: MessageKey): string {
    const custom = ctx.option?.controls.items[action]?.notice?.trim();
    if (custom && !builtIn) return fill(custom, { ...vars, staff: who.staff, member: who.member ?? "", name: who.name ?? "" });
    const key = builtIn ?? BUILT_IN[action];
    if (!key) return "";
    // The built-in lines call whoever acted (or the member added/removed) {user}, and a transfer {from} → {to}.
    const user = action === "add" || action === "remove" ? who.member ?? "" : who.staff;
    return t(ctx.settings.general.language, key, { user, from: who.staff, to: who.member ?? "", name: who.name ?? "" });
}
