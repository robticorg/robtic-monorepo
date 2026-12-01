import { BaseMessageOptions, Interaction, MessageFlags } from "discord.js";
import { Logger } from "@robo/logger";
import { JsonValue } from "@/types";

export class InteractionUtils {
    static async safeReply(
        interaction: Interaction,
        content: JsonValue,
        ephemeral = true
    ): Promise<void> {
        try {
            if (!interaction.isRepliable()) return;

            if (interaction.replied) {
                await interaction.followUp({
                    content,
                    flags: ephemeral ? MessageFlags.Ephemeral : undefined,
                });
                return;
            }

            if (interaction.deferred) {
                await interaction.editReply({
                    content,
                });
                return;
            }

            await interaction.reply({
                content,
                flags: ephemeral ? MessageFlags.Ephemeral : undefined,
            });
        } catch (err) {
            Logger.error("[InteractionUtils.safeReply] Error:", err);
        }
    }

    static async safeDefer(
        interaction: Interaction,
        ephemeral = true
    ): Promise<void> {
        try {
            if (!interaction.isRepliable()) return;
            if (interaction.deferred || interaction.replied) return;

            await interaction.deferReply({ flags: ephemeral ? MessageFlags.Ephemeral : undefined });
        } catch (err) {
            Logger.error("[InteractionUtils.safeDefer] Error:", err);
        }
    }

    /// Same reply/followUp/editReply branching as safeReply, but accepts a full
    /// message payload (content/embeds/components/flags) instead of a plain string.
    static async safeReplyPayload(
        interaction: Interaction,
        payload: BaseMessageOptions & { flags?: MessageFlags.IsComponentsV2 },
        ephemeral = true
    ): Promise<void> {
        try {
            if (!interaction.isRepliable()) return;

            const flags = ephemeral
                ? (payload.flags ? (payload.flags | MessageFlags.Ephemeral) : MessageFlags.Ephemeral)
                : payload.flags;

            if (interaction.replied) {
                await interaction.followUp({ ...payload, flags });
                return;
            }

            if (interaction.deferred) {
                await interaction.editReply({ ...payload });
                return;
            }

            await interaction.reply({ ...payload, flags });
        } catch (err) {
            Logger.error("[InteractionUtils.safeReplyPayload] Error:", err);
        }
    }
}
