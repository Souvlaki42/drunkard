import type { Event } from "~/lib/utils";

export default {
	name: "clientReady",
	displayName: "Ready",
	category: "Client",
	once: true,
	rest: false,
	execute: async (client) => {
		client.user.setActivity(`with ${client.guilds.cache.size} guilds(s)`);
		console.info(`Logged in as ${client.user.tag}!`);
	},
} satisfies Event<"clientReady">;
