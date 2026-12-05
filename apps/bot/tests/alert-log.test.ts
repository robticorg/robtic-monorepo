import { describe, expect, test } from "bun:test";
import { defaultStaffAlert, defaultTicketSettings, newTicketOption } from "@robo/shared";
import { alertPayload, resolveStaffAlert } from "../src/ticket/StaffAlert";
import { logCard } from "../src/ticket/TicketAuditService";

const on = (channelId: string) => ({ ...defaultStaffAlert(), enabled: true, channelId });

describe("call the staff", () => {
    test("server default, its own, or off", () => {
        const g = { ...defaultTicketSettings().general, staffAlert: on("100000000000000001") };
        expect(resolveStaffAlert(g, { ...newTicketOption(), staffAlertMode: "server" })?.channelId).toBe("100000000000000001");
        expect(resolveStaffAlert(g, { ...newTicketOption(), staffAlertMode: "own", staffAlert: on("100000000000000002") })?.channelId).toBe("100000000000000002");
        expect(resolveStaffAlert(g, { ...newTicketOption(), staffAlertMode: "off" })).toBeNull();
    });
    test("turned off or without a channel: no alert", () => {
        const g = defaultTicketSettings().general;
        expect(resolveStaffAlert(g, newTicketOption())).toBeNull();
        expect(resolveStaffAlert({ ...g, staffAlert: { ...on("1"), channelId: null } }, newTicketOption())).toBeNull();
    });
    test("the alert pings only its roles and always has a Go to ticket button", () => {
        const p = alertPayload({ ...on("1"), roleIds: ["200000000000000001"] }, { number: "0007", user: "<@3>", channel: "<#4>", option: "Support", answers: "" }, "https://discord.com/channels/9/4", "en");
        expect(p.allowedMentions).toEqual({ roles: ["200000000000000001"], users: [] });
        expect(JSON.stringify(p)).toContain("https://discord.com/channels/9/4");
        expect(JSON.stringify(p)).toContain("<@&200000000000000001>");
    });
});

describe("log cards", () => {
    test("a Components card: no plain text, accent per type, title and facts", () => {
        const p = logCard("closed", { by: "<@1>", ticket: "**ticket-0007**", option: "Support", number: "0007" }, "en");
        expect(p.content).toBeUndefined();
        expect(p.flags).toBe(1 << 15);
        const box = p.components![0] as { type: number; accent_color: number; components: { content: string }[] };
        expect(box.type).toBe(17);
        expect(box.accent_color).toBe(0xf0b232);
        expect(box.components[0]!.content).toContain("Ticket closed");
        expect(box.components[1]!.content).toContain("<@1>");
        expect(p.allowedMentions).toEqual({ parse: [] });
    });
    test("Arabic servers get Arabic titles", () => {
        const p = logCard("opened", { by: "<@1>", ticket: "<#2>", option: null, number: "0001" }, "ar");
        expect(JSON.stringify(p)).toContain("فُتحت تذكرة");
    });
});

describe("transcript message", () => {
    const file = { attachment: Buffer.from("x"), name: "ticket-0007.html" };
    test("the Open button's custom emoji is sent as an emoji id, not as text", async () => {
        const { transcriptMessage } = await import("../src/ticket/transcript/archive");
        const p = transcriptMessage(defaultTicketSettings().general.transcriptPost, { number: "0007", channel: "ticket-0007", server: "S", link: "u" }, "https://x/t/1", file) as { components: unknown[] };
        expect(JSON.stringify(p.components)).toContain('"id":"1578768158175789267"');
    });
    test("the Components default shows the attached file inside the message", async () => {
        const { transcriptMessage } = await import("../src/ticket/transcript/archive");
        const p = transcriptMessage(defaultTicketSettings().general.transcriptPost, { number: "0007", channel: "ticket-0007", server: "S", link: "u" }, "https://x/t/1", file) as { components: unknown[] };
        expect(JSON.stringify(p.components)).toContain("attachment://ticket-0007.html");
    });
});
