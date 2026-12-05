import { describe, expect, test } from "bun:test";
import { emptyEmbed, newTicketOption, newTicketPanel, normalizeTicketSettings, simpleDesign, validateTicketPanel } from "@robo/shared";
import { renderMessage } from "../src/lib/messagePayload";
import { answerVars } from "../src/ticket/TicketEmbed";

const e = (description: string) => ({ ...emptyEmbed(), title: "", description });
const total = (embeds: Record<string, unknown>[]) => embeds.reduce((n, x) => n + String(x.description ?? "").length + String(x.title ?? "").length, 0);

describe("more than one embed in a message", () => {
    test("extra embeds come after the main one", () => {
        const d = { ...simpleDesign("Hello"), embeds: [e("Second"), e("Third")] };
        const p = renderMessage(d, {}, []);
        expect(p.embeds!.map((x) => x.description)).toEqual(["Hello", "Second", "Third"]);
    });
    test("an extra embed that fills in empty is left out", () => {
        const d = { ...simpleDesign("Hello"), embeds: [e("{answers}")] };
        expect(renderMessage(d, answerVars([]), []).embeds!.length).toBe(1);
    });
    test("all embeds together stay within 6,000 characters", () => {
        const big = Array.from({ length: 5 }, (_, i) => ({ question: `Q${i}`, answer: "z".repeat(4000) }));
        const d = { ...simpleDesign("{answers}"), embeds: [e("{answers}"), e("{answer:1}")] };
        expect(total(renderMessage(d, answerVars(big), []).embeds!)).toBeLessThanOrEqual(6000);
    });
    test("at most 10 embeds", () => {
        const panel = newTicketPanel();
        const o = panel.options[0]!;
        o.welcome = { ...o.welcome, format: "embed", embeds: Array.from({ length: 10 }, () => e("x")) };
        expect(validateTicketPanel(panel).join(" ")).toContain("10 embeds");
    });
    test("answers saved as 'inside the welcome message' become an extra embed of it", () => {
        const opt = { ...newTicketOption(), answers: { inTicket: true, inWelcome: true, design: { ...simpleDesign("{answers}") } } };
        const o = normalizeTicketSettings({ panels: [{ ...newTicketPanel(), options: [opt] }] }).panels[0]!.options[0]!;
        expect(o.welcome.embeds?.length).toBe(1);
        expect(o.welcome.embeds![0]!.description).toBe("{answers}");
        expect(o.answers?.inWelcome).toBe(false);
        expect(o.answers?.inTicket).toBe(false);
    });
});
