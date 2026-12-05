import { describe, expect, test } from "bun:test";
import { defaultStaffAlert, newTicketOption, simpleDesign, type MessageDesign } from "@robo/shared";
import { fill, renderMessage } from "../src/lib/messagePayload";
import { answersMessage, answerVars } from "../src/ticket/TicketEmbed";

const qa = (n: number, len = 20) => Array.from({ length: n }, (_, i) => ({ question: `Question ${i + 1}`, answer: "x".repeat(len) }));
const texts = (v: unknown): string[] => (Array.isArray(v) ? v.flatMap(texts) : v && typeof v === "object" ? [...(typeof (v as { content?: unknown }).content === "string" ? [(v as { content: string }).content] : []), ...Object.values(v).flatMap((x) => (typeof x === "object" ? texts(x) : []))] : []);
const totalText = (p: { components?: unknown[] }) => texts(p.components ?? []).reduce((n, s) => n + s.length, 0);

describe("answer variables", () => {
    test("{answer:2} and {question:2} fill in", () => {
        const v = answerVars([{ question: "Order", answer: "42" }, { question: "Why", answer: "Broken" }]);
        expect(fill("{question:2}: {answer:2}", v)).toBe("Why: Broken");
    });
    test("{answers} lists every question with its answer, skipped ones as —", () => {
        const v = answerVars([{ question: "Order", answer: "42" }, { question: "Notes", answer: "" }]);
        expect(v.answers).toBe("**Order**\n> 42\n**Notes**\n> —");
    });
    test("no questions: every answer variable is empty", () => {
        const v = answerVars([]);
        expect(v.answers).toBe("");
        expect(fill("[{answer:1}]", v)).toBe("[]");
    });
});

describe("rendering", () => {
    test("an empty text block and the separator before it are dropped", () => {
        const p = renderMessage(defaultStaffAlert().design, { ...answerVars([]), user: "<@1>", channel: "<#2>", option: "Support", number: "0001" }, []);
        const kids = (p.components![0] as { components: { type: number }[] }).components;
        expect(kids.map((c) => c.type)).toEqual([10]);
    });
    test("five 4,000-character answers still fit in one Components message", () => {
        const design: MessageDesign = { ...simpleDesign("x"), format: "components", blocks: [{ id: "a", type: "text", content: "{answers}" }, { id: "b", type: "text", content: "{answer:1}{answer:2}{answer:3}{answer:4}{answer:5}" }, { id: "slot", type: "slot" }] };
        expect(totalText(renderMessage(design, answerVars(qa(5, 4000)), []))).toBeLessThanOrEqual(4000);
    });
    test("an embed field that comes out empty is dropped", () => {
        const d = simpleDesign("hi");
        d.embed.fields = [{ id: "f", name: "{question:1}", value: "{answer:1}", inline: false }];
        const p = renderMessage(d, answerVars([]), []);
        expect((p.embeds![0] as { fields?: unknown[] }).fields).toBeUndefined();
    });
});

describe("answers message", () => {
    test("the built-in look (design null) is today's embed with one field per question", () => {
        const p = answersMessage({ inTicket: true, inWelcome: false, design: null }, {}, qa(2), "en", "1");
        expect((p.embeds![0] as { fields: unknown[] }).fields.length).toBe(2);
    });
    test("a design renders with the answers in it", () => {
        const p = answersMessage(newTicketOption().answers!, answerVars(qa(1)), qa(1), "en", "1");
        expect(JSON.stringify(p.components)).toContain("Question 1");
    });
});

describe("review fixes", () => {
    test("an embed never goes over Discord's 6,000-character total", () => {
        const d = simpleDesign("{answers}");
        d.embed.title = "{question:1}";
        d.embed.fields = [1, 2, 3, 4, 5].map((i) => ({ id: `f${i}`, name: `{question:${i}}`, value: `{answer:${i}}`, inline: false }));
        const e = renderMessage(d, answerVars(qa(5, 4000)), []).embeds![0] as { title?: string; description?: string; fields?: { name: string; value: string }[] };
        const total = (e.title ?? "").length + (e.description ?? "").length + (e.fields ?? []).reduce((n, f) => n + f.name.length + f.value.length, 0);
        expect(total).toBeLessThanOrEqual(6000);
    });
    test("an embed description that fills in empty is left out", () => {
        const e = renderMessage(simpleDesign("{answers}"), answerVars([]), []).embeds![0] as { description?: string };
        expect(e.description).toBeUndefined();
    });
    test("a broken saved answers design falls back to the built-in look instead of throwing", () => {
        const broken = { inTicket: true, inWelcome: false, design: { format: "components" } as unknown as MessageDesign };
        const p = answersMessage(broken, answerVars(qa(1)), qa(1), "en", "1");
        expect(p.embeds?.length).toBe(1);
    });
});
