import { describe, expect, test } from "bun:test";
import { answerable, newQuestion, newTicketOption, newTicketPanel, ticketVariables, validateTicketPanel } from "@robo/shared";
import { questionsModal } from "../src/ticket/TicketModalCreate";

describe("channel and plain text in the form", () => {
    test("a channel question is a channel menu inside a label", () => {
        const o = { ...newTicketOption(), questions: [newQuestion("channel")] };
        const part = questionsModal("p", o, "en").components[0] as unknown as { type: number; component: { type: number } };
        expect(part.type).toBe(18);
        expect(part.component.type).toBe(8);
    });
    test("plain text is a text block on its own, with its heading and text", () => {
        const o = { ...newTicketOption(), questions: [newQuestion("text")] };
        const part = questionsModal("p", o, "en").components[0] as unknown as { type: number; content: string };
        expect(part.type).toBe(10);
        expect(part.content).toContain("Please read the rules");
    });
    test("plain text gets no answer and isn't counted in {answer:N}", () => {
        const qs = [newQuestion("text"), { ...newQuestion("short"), label: "Order" }];
        expect(answerable(qs).map((q) => q.label)).toEqual(["Order"]);
        expect(ticketVariables("ticket", qs).some(([k, d]) => k === "{answer:1}" && d.includes("Order"))).toBe(true);
    });
    test("plain text without text is refused", () => {
        const panel = newTicketPanel();
        panel.options[0]!.questions = [{ ...newQuestion("text"), description: "" }];
        expect(validateTicketPanel(panel).join(" ")).toContain("plain text needs its text");
    });
});
