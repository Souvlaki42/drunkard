import fs from "node:fs/promises";
import { resolve } from "node:path";
import {
	type Client,
	type ClientEvents,
	Collection,
	type RestEvents,
} from "discord.js";
import { Table } from "~/lib/table";
import type { Event, EventName } from "~/lib/utils";

const isRestEvent = (_: EventName, rest: boolean): _ is keyof RestEvents =>
	rest;

const isClientEvent = (_: EventName, rest: boolean): _ is keyof ClientEvents =>
	!rest;

export async function loadEvents(client: Client) {
	const eventTable = new Table("Events", 16);

	if (!client.events) client.events = new Collection();
	client.events.clear();

	const root = process.cwd();

	for await (const path of fs.glob("./src/events/**/*.ts", {
		cwd: root,
	})) {
		const file = resolve(root, path);
		try {
			const { default: event }: { default: Event<EventName> } = await import(
				file
			);
			const rest = event.rest ?? false;

			if (isRestEvent(event.name, rest) && event.once)
				client.rest.once(event.name, event.execute);
			else if (isRestEvent(event.name, rest) && !event.once)
				client.rest.on(event.name, event.execute);
			else if (isClientEvent(event.name, rest) && event.once) {
				client.once(event.name, event.execute);
			} else if (isClientEvent(event.name, rest) && !event.once) {
				client.on(event.name, event.execute);
			} else {
				console.error(`Event handler for ${event.name} is not valid!`);
			}

			client.events.set(event.name, event);

			eventTable.push({
				name: event.displayName ?? file.split("/").at(-1),
				category: event.category,
				status: "✅",
			});
		} catch (err) {
			eventTable.push({
				name: file.split("/").at(-1),
				category: "Unknown",
				status: "🛑",
			});
			if (err instanceof Error) console.error(err);
			else
				console.error(
					`Event couldn't be registered: ${file.split("/").at(-1)}`,
				);
		}
	}

	eventTable.print();
}
