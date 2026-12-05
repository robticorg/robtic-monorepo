import type { APIMessageComponentEmoji } from "discord.js";
import type { InfoBlock, MessageDesign, PanelEmbed, TicketButtonStyle } from "@robo/shared";

// A message designed on the dashboard, as Discord wants it: a classic embed (with optional text above) or a Components
// V2 container. Its interactive part, the "slot" (the panel's ticket options or a ticket's controls), is passed in as
// ready action rows. Pictures uploaded on the dashboard arrive as data URLs: they go up as attachments.

const IS_COMPONENTS_V2 = 1 << 15;
const STYLE: Record<TicketButtonStyle, number> = { primary: 1, secondary: 2, success: 3, danger: 4 };

export type Vars = Record<string, string>;
export type Row = { type: 1; components: Record<string, unknown>[] };
export interface Payload {
    content?: string;
    embeds?: Record<string, unknown>[];
    components: Record<string, unknown>[];
    flags?: number;
    files?: { attachment: Buffer; name: string }[];
    allowedMentions?: { parse?: ("users" | "roles" | "everyone")[]; users?: string[]; roles?: string[] };
}

/** `{user}` → its value; unknown words stay as they are. */
// Words in braces, including numbered ones like {answer:2}.
export const fill = (text: string, vars: Vars) => text.replace(/\{(\w+(?::\d+)?)\}/g, (m, k: string) => vars[k] ?? m);

/** Discord's limit for all text in one Components message. */
const COMPONENTS_TEXT = 4000;

/** A button's or option's emoji: a server emoji `<:name:id>` / `<a:name:id>`, or plain unicode. */
export function emojiOf(text: string | undefined | null): APIMessageComponentEmoji | undefined {
    const v = text?.trim();
    if (!v) return undefined;
    const custom = /^<(a?):(\w{2,32}):(\d{15,22})>$/.exec(v);
    if (custom) return { id: custom[3], name: custom[2], animated: custom[1] === "a" };
    return { name: v };
}

export function button(customId: string, label: string, emoji: string, style: TicketButtonStyle, disabled = false): Record<string, unknown> {
    const e = emojiOf(emoji);
    return { type: 2, style: STYLE[style], custom_id: customId, ...(label.trim() ? { label: label.trim().slice(0, 80) } : {}), ...(e ? { emoji: e } : {}), disabled };
}

/** Up to 5 buttons per row. */
export function buttonRows(buttons: Record<string, unknown>[]): Row[] {
    const rows: Row[] = [];
    for (let i = 0; i < buttons.length; i += 5) rows.push({ type: 1, components: buttons.slice(i, i + 5) });
    return rows;
}

export function menuRow(customId: string, placeholder: string, options: { label: string; value: string; description?: string; emoji?: string }[]): Row {
    return {
        type: 1,
        components: [{
            type: 3,
            custom_id: customId,
            ...(placeholder.trim() ? { placeholder: placeholder.trim().slice(0, 150) } : {}),
            options: options.slice(0, 25).map((o) => {
                const e = emojiOf(o.emoji);
                return {
                    label: (o.label.trim() || "Option").slice(0, 100),
                    value: o.value,
                    ...(o.description?.trim() ? { description: o.description.trim().slice(0, 100) } : {}),
                    ...(e ? { emoji: e } : {}),
                };
            }),
        }],
    };
}

/** One entry of a message's interactive part: drawn as a button, or as an option of the message's one menu. */
export interface SlotItem {
    placement: "button" | "menu";
    button: Record<string, unknown>;
    option: { label: string; value: string; description?: string; emoji?: string };
}

/** Buttons first (rows of 5; 20 at most when there's a menu, Discord allows 5 rows), then one menu with the rest. */
export function slotRows(items: readonly SlotItem[], menuId: string, placeholder: string): Row[] {
    const menu = items.filter((i) => i.placement === "menu").map((i) => i.option);
    const rows = buttonRows(items.filter((i) => i.placement === "button").map((i) => i.button).slice(0, menu.length ? 20 : 25));
    if (menu.length) rows.push(menuRow(menuId, placeholder, menu));
    return rows;
}

/** An info block: a row of buttons (`tk:v:<panel>:<item>`) or one menu (`tk:vm:<block>`, values `v:<panel>:<item>`). */
export function infoRows(b: InfoBlock): Row[] {
    const items = b.items.filter((i) => i.panelId);
    if (!items.length) return [];
    if (b.display === "menu") return [menuRow(`tk:vm:${b.id}`, b.placeholder, items.map((i) => ({ label: i.label, value: `v:${i.panelId}:${i.id}`, description: i.description, emoji: i.emoji })))];
    return buttonRows(items.slice(0, 5).map((i) => button(`tk:v:${i.panelId}:${i.id}`, i.label, i.emoji, i.style)));
}

/** Uploaded pictures (data URLs) become attachments; https links are used as they are. */
class Files {
    readonly list: { attachment: Buffer; name: string }[] = [];
    url(value: string): string {
        const m = /^data:image\/(png|jpe?g|gif|webp);base64,(.+)$/s.exec(value);
        if (!m) return value;
        const name = `image-${this.list.length + 1}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
        this.list.push({ attachment: Buffer.from(m[2]!, "base64"), name });
        return `attachment://${name}`;
    }
}

const hex = (c: string | null) => (c ? parseInt(c.slice(1), 16) : undefined);

/** Discord's limit for all text in one embed (title, description, fields, footer, author). */
const EMBED_TEXT = 6000;

function embedJson(e: PanelEmbed, vars: Vars, files: Files, budget = { room: EMBED_TEXT }): Record<string, unknown> {
    // Each part is filled first, then cut to its own limit and to what's left of the message's embed total (shared by
    // every embed in it); a part that comes out empty (an answer that isn't there) is left out.
    const take = (raw: string, max: number) => { const s = fill(raw, vars).slice(0, Math.max(0, Math.min(max, budget.room))); budget.room -= s.length; return s; };
    const title = take(e.title, 256);
    const description = take(e.description, 4096);
    const author = take(e.author, 256);
    const footer = take(e.footer, 2048);
    const fields = e.fields.slice(0, 25).map((f) => ({ name: take(f.name, 256), value: take(f.value, 1024), inline: f.inline }))
        .filter((f) => f.name.trim() || f.value.trim()).map((f) => ({ ...f, name: f.name || "​", value: f.value || "​" }));
    return {
        ...(title.trim() ? { title } : {}),
        ...(e.url ? { url: e.url } : {}),
        ...(description.trim() ? { description } : {}),
        ...(hex(e.color) !== undefined ? { color: hex(e.color) } : {}),
        ...(author.trim() ? { author: { name: author } } : {}),
        ...(fields.length ? { fields } : {}),
        ...(e.thumbnail ? { thumbnail: { url: files.url(e.thumbnail) } } : {}),
        ...(e.image ? { image: { url: files.url(e.image) } } : {}),
        ...(footer.trim() ? { footer: { text: footer } } : {}),
    };
}

const isMenuRow = (r: Row) => (r.components[0] as { type?: number } | undefined)?.type === 3;

/** The whole message. `slot` is the interactive rows; `mentions` lists who may actually be pinged. */
export function renderMessage(m: MessageDesign, vars: Vars, slot: Row[], mentions: Payload["allowedMentions"] = { parse: [] }): Payload {
    const files = new Files();
    if (m.format === "components") {
        const children: Record<string, unknown>[] = [];
        // The controls' menu can sit in a block of its own (moved anywhere); without one it follows the buttons.
        const split = m.blocks.some((b) => b.type === "slotMenu");
        // Text is cut to what's left of Discord's limit, so a long answer can't make the message fail.
        let room = COMPONENTS_TEXT;
        const text = (raw: string) => { const s = fill(raw, vars).slice(0, Math.max(0, room)); room -= s.length; return s; };
        for (const b of m.blocks) {
            if (b.type === "text" && b.content.trim()) {
                const content = text(b.content);
                if (content.trim()) children.push({ type: 10, content });
                // Came out empty: drop it, and a separator right before it (no stray divider).
                else if ((children[children.length - 1] as { type?: number } | undefined)?.type === 14) children.pop();
            }
            else if (b.type === "image" && b.url) children.push({ type: 12, items: [{ media: { url: files.url(b.url) } }] });
            else if (b.type === "thumbText" && b.content.trim()) {
                children.push(b.thumbnail
                    ? { type: 9, components: [{ type: 10, content: text(b.content) || "​" }], accessory: { type: 11, media: { url: files.url(b.thumbnail) } } }
                    : { type: 10, content: text(b.content) || "​" });
            } else if (b.type === "separator") children.push({ type: 14, divider: b.divider, spacing: b.spacing });
            else if (b.type === "slot") children.push(...(split ? slot.filter((r) => !isMenuRow(r)) : slot));
            else if (b.type === "slotMenu") children.push(...slot.filter(isMenuRow));
            else if (b.type === "info") children.push(...infoRows(b));
        }
        if (!m.blocks.some((b) => b.type === "slot")) children.push(...slot);
        return {
            components: [{ type: 17, ...(hex(m.accent) !== undefined ? { accent_color: hex(m.accent) } : {}), components: children }],
            flags: IS_COMPONENTS_V2,
            files: files.list,
            allowedMentions: mentions,
        };
    }
    const content = m.content.trim() ? fill(m.content, vars).slice(0, 2000) : undefined;
    const budget = { room: EMBED_TEXT };
    const main = embedJson(m.embed, vars, files, budget);
    // Extra embeds: kept when something is left in them after filling (an embed of only {answers} with no answers goes).
    const extra = (m.embeds ?? []).slice(0, 9).map((x) => embedJson(x, vars, files, budget))
        .filter((x) => Object.keys(x).some((k) => k !== "color"));
    return { ...(content ? { content } : {}), embeds: [main, ...extra], components: slot, files: files.list, allowedMentions: mentions };
}

/** A plain one-line notice (the bot's own replies), optionally with rows. */
export const notice = (text: string, rows: Row[] = []): Payload => ({ content: text, components: rows, allowedMentions: { parse: [] } });

/** A short embed notice in a colour (closed / reopened cards). */
export const card = (title: string, text: string, color: number, rows: Row[] = []): Payload => ({
    embeds: [{ title, description: text, color }],
    components: rows,
    allowedMentions: { parse: [] },
});
