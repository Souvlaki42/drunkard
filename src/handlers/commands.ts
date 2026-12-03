import fs from "node:fs/promises";
import { resolve } from "node:path";
import {
	type ButtonInteraction,
	type ChatInputCommandInteraction,
	type Client,
	Collection,
	MessageFlags,
} from "discord.js";
import { Table } from "~/lib/table";
import type { Command } from "~/lib/utils";

export async function loadCommands(client: Client) {
	const commandsTable = new Table("Commands", 15);

	if (!client.commands) client.commands = new Collection();
	client.commands.clear();

	if (!client.application) return console.error("Undefined command client");
	client.application.commands.cache.clear();

	const root = process.cwd();

	for await (const path of fs.glob("./src/commands/**/*.ts", { cwd: root })) {
		const file = resolve(root, path);
		try {
			const { default: command }: { default: Command } = await import(file);

			client.commands.set(command.builder.name, command);

			commandsTable.push({
				name: command.displayName,
				category: command.category,
				status: "✅",
			});
		} catch {
			commandsTable.push({
				name: file.split("/").at(-1),
				category: "Unknown",
				status: "🛑",
			});
		}
	}

	client.application?.commands.set(
		client.commands.map((command) => command.builder.toJSON()),
	);

	commandsTable.print();
}

export async function handleButtonInteractions(interaction: ButtonInteraction) {
	await interaction.reply({
		content: "There is no button interactions yet.",
		flags: MessageFlags.Ephemeral,
	});
	console.warn(`Button interactions unavailable inside ${interaction.context}`);
}

export async function handleChatInputCommands(
	interaction: ChatInputCommandInteraction,
) {
	const command = interaction.client.commands.get(interaction.commandName);

	if (!command) {
		console.warn(
			`Outdated command inside ${interaction.context}: ${interaction.commandName}`,
		);
		return await interaction.reply({
			content: "The command you specified is propably outdated.",
			flags: MessageFlags.Ephemeral,
		});
	}

	const interactionUser = interaction.guild?.members.cache.get(
		interaction.user.id,
	);

	if (!interactionUser) {
		console.warn(
			`User ${interaction.user.id} cannot execute ${interaction.commandName} inside ${interaction.context}`,
		);
		return await interaction.reply({
			content: "You cannot execute commands here.",
			flags: MessageFlags.Ephemeral,
		});
	}

	try {
		return await command.execute(interaction);
	} catch (error) {
		if (error instanceof Error) console.error(error);
		else
			console.error(
				`Command ${command.displayName} couldn't be handled: ${error}`,
			);
		return await interaction.reply({
			content: "Something went wrong. Please try again later.",
			flags: MessageFlags.Ephemeral,
		});
	}
}
