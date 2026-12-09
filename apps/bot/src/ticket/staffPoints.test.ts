import { describe, expect, test } from "bun:test";
import { createHash, createHmac } from "node:crypto";
import { connectorHeaders } from "./staffPoints";

describe("connector-signed calls to Robtic Staff", () => {
    test("signs as ticket with STAFF_CONNECTOR_SECRET, never sending it", () => {
        process.env.STAFF_CONNECTOR_SECRET = "t".repeat(43);
        const url = "http://robtic-staff:8788/internal/staff/points";
        const body = JSON.stringify({ guildId: "1", userId: "2", amount: 3 });
        const h = connectorHeaders("POST", url, body);
        expect(h["x-robtic-connector"]).toBe("ticket");
        const text = ["v1", "ticket", h["x-robtic-timestamp"], h["x-robtic-nonce"], "POST", "/internal/staff/points", createHash("sha256").update(body).digest("hex")].join("\n");
        expect(h["x-robtic-signature"]).toBe(`v1=${createHmac("sha256", "t".repeat(43)).update(text).digest("hex")}`);
        expect(JSON.stringify(h)).not.toContain("t".repeat(43));
    });
});
