import {
	handleButtonInteractions,
	handleChatInputCommands,
} from "~/handlers/commands";
import type { Event } from "~/lib/utils";

export default {
	name: "interactionCreate",
	displayName: "Commands",
	category: "Interactions",
	once: false,
	rest: false,
	execute: async (interaction) => {
		if (interaction.isChatInputCommand())
			await handleChatInputCommands(interaction);
		else if (interaction.isButton())
			await handleButtonInteractions(interaction);
		else {
			if (interaction.channel?.isSendable()) {
				interaction.channel.send("This interaction is not available.");
			}
			console.error(`Interaction unavailable inside ${interaction.context}`);
		}
	},
} satisfies Event<"interactionCreate">;
