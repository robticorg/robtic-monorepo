import { describe, expect, test } from "bun:test";
import {
    defaultTicketSettings, newTicketOption, newTicketPanel, normalizeTicketSettings, OLD_TRANSCRIPT_POST, ticketVariables, validateTicketSection,
} from "@robo/shared";

const withOption = (option: Record<string, unknown>) => normalizeTicketSettings({ panels: [{ ...newTicketPanel(), options: [option] }] });

describe("answers message settings", () => {
    test("an option saved before answers existed keeps the built-in look and posts in the ticket", () => {
        const { answers: _a, staffAlertMode: _m, staffAlert: _s, ...old } = newTicketOption() as unknown as Record<string, unknown>;
        const o = withOption(old).panels[0]!.options[0]!;
        expect(o.answers).toEqual({ inTicket: true, inWelcome: false, design: null });
        expect(o.staffAlertMode).toBe("server");
    });
    test("a new option gets a Components answers design using {answers}", () => {
        const o = newTicketOption();
        expect(o.answers?.design?.format).toBe("components");
        expect(JSON.stringify(o.answers?.design)).toContain("{answers}");
    });
    test("a deleted answers message stays deleted", () => {
        expect(withOption({ ...newTicketOption(), answers: null }).panels[0]!.options[0]!.answers).toBeNull();
    });
    test("answer variables are offered with each question's label", () => {
        const vars = ticketVariables("ticket", [{ label: "Order number" }, { label: "What happened?" }]).map(([k, d]) => `${k} ${d}`);
        expect(vars).toContain("{answers} Every question with its answer");
        expect(vars.some((v) => v.startsWith("{answer:2}") && v.includes("What happened?"))).toBe(true);
        expect(ticketVariables("ticket").some(([k]) => k === "{answers}")).toBe(false);
    });
});

describe("call the staff settings", () => {
    test("off by default for the server, server default for options", () => {
        expect(defaultTicketSettings().general.staffAlert.enabled).toBe(false);
        expect(newTicketOption().staffAlertMode).toBe("server");
    });
    test("turned on without a channel is refused", () => {
        const g = defaultTicketSettings().general;
        const errors = validateTicketSection("general", { ...g, staffAlert: { ...g.staffAlert, enabled: true, channelId: null } });
        expect(errors.join(" ")).toContain("Call the staff");
    });
    test("more than 10 roles is refused", () => {
        const g = defaultTicketSettings().general;
        const roleIds = Array.from({ length: 11 }, (_, i) => `1${String(i).padStart(17, "0")}`);
        expect(validateTicketSection("general", { ...g, staffAlert: { ...g.staffAlert, enabled: true, channelId: "123456789012345678", roleIds } }).join(" ")).toContain("10 roles");
    });
});

describe("transcript defaults", () => {
    test("the default transcript message is Components", () => {
        const t = defaultTicketSettings().general.transcriptPost;
        expect(t.style).toBe("design");
        expect(t.design.format).toBe("components");
    });
    test("a server still on the old default switches; a changed one keeps it", () => {
        const fresh = normalizeTicketSettings({ general: { transcriptPost: OLD_TRANSCRIPT_POST } }).general.transcriptPost;
        expect(fresh.design.format).toBe("components");
        const mine = { ...OLD_TRANSCRIPT_POST, text: "Transcript: {link}" };
        expect(normalizeTicketSettings({ general: { transcriptPost: mine } }).general.transcriptPost.text).toBe("Transcript: {link}");
    });
});

describe("transcript defaults saved before the icon emojis", () => {
    test("a server that saved the 📄 default also switches to Components", () => {
        const paper = JSON.parse(JSON.stringify(OLD_TRANSCRIPT_POST).replaceAll("<:document:1578768158175789267>", "📄"));
        expect(normalizeTicketSettings({ general: { transcriptPost: paper } }).general.transcriptPost.design.format).toBe("components");
    });
});
