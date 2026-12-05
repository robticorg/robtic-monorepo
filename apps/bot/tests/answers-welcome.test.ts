import { describe, expect, test } from "bun:test";
import { newTicketOption, newTicketPanel, normalizeTicketSettings } from "@robo/shared";
import { answerVars, welcomeWithAnswers } from "../src/ticket/TicketEmbed";

const qa = (n: number, len = 20) => Array.from({ length: n }, (_, i) => ({ question: `Question ${i + 1}`, answer: "y".repeat(len) }));
const embedText = (e: Record<string, unknown>) => JSON.stringify([e.title, e.description, e.fields, e.footer, e.author]).length;

describe("answers inside the welcome message", () => {
    test("off by default; a saved one becomes an extra embed of the welcome message", () => {
        expect(newTicketOption().answers?.inWelcome).toBe(false);
        const o = normalizeTicketSettings({ panels: [{ ...newTicketPanel(), options: [{ ...newTicketOption(), answers: { inTicket: true, inWelcome: true, design: null } }] }] }).panels[0]!.options[0]!;
        expect(o.answers?.inWelcome).toBe(false);
        expect(o.welcome.embeds?.[0]?.description).toBe("{answers}");
    });
    test("an embed welcome gets the answers as a second embed, above the controls", () => {
        const o = { ...newTicketOption(), questions: [{ label: "Q" }] as never, answers: { inTicket: true, inWelcome: true, design: null } };
        const p = welcomeWithAnswers(o, answerVars(qa(2)), "1", qa(2), "en");
        expect(p.embeds?.length).toBe(2);
        expect(p.answersInside).toBe(true);
    });
    test("both embeds together stay within Discord's 6,000 characters", () => {
        const o = { ...newTicketOption(), questions: [{ label: "Q" }] as never, answers: { inTicket: true, inWelcome: true, design: null } };
        const p = welcomeWithAnswers(o, answerVars(qa(5, 4000)), "1", qa(5, 4000), "en");
        expect(p.embeds!.reduce((n, e) => n + embedText(e as Record<string, unknown>), 0)).toBeLessThanOrEqual(6000 + 200);
    });
    test("a Components welcome can't hold an embed: the answers stay their own message", () => {
        const base = newTicketOption();
        const o = { ...base, questions: [{ label: "Q" }] as never, welcome: { ...base.welcome, format: "components" as const }, answers: { inTicket: true, inWelcome: true, design: null } };
        expect(welcomeWithAnswers(o, answerVars(qa(1)), "1", qa(1), "en").answersInside).toBe(false);
    });
});
