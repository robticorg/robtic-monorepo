import { expect, test } from "bun:test";
import { ActivityType } from "discord.js";
import client from "../src/lib/Client";

test("the bot logs in with its custom status", () => {
    const activity = client.options.presence?.activities?.[0];
    expect(activity?.type).toBe(ActivityType.Custom);
    // Discord shows `state` for a custom status, not `name`.
    expect(activity?.state).toBe("Join us at robtic.org");
});
