import {
	Colors,
	MessageFlags,
	PermissionFlagsBits,
	SlashCommandBuilder,
} from "discord.js";
import { type Command, embed } from "~/lib/utils";

export default {
	builder: new SlashCommandBuilder()
		.setName("ban")
		.setDescription("Bans a member from the server.")
		.addUserOption((option) =>
			option
				.setName("target")
				.setDescription("The user you want to ban.")
				.setRequired(true),
		)
		.addStringOption((option) =>
			option
				.setName("reason")
				.setDescription("The reason you want to ban the member."),
		)
		.setDefaultMemberPermissions(PermissionFlagsBits.BanMembers),
	category: "Moderation",
	displayName: "Ban",
	async execute(interaction) {
		const target = interaction.options.getUser("target");
		const reason =
			interaction.options.getString("reason") ?? "No reason specified.";
		const member = await interaction.guild?.members.fetch(target?.id || "");
		if (!target || !member) {
			console.warn(
				`User ${interaction.user.id} tried banning a member who's no longer here`,
			);
			return await interaction.reply({
				content: "The user you selected is no longer a member of this server.",
				flags: MessageFlags.Ephemeral,
			});
		}

		if (interaction.user.id === target.id) {
			console.warn(`User ${interaction.user.id} tried banning themselves`);
			return await interaction.reply({
				content: "You cannot ban yourself.",
				flags: MessageFlags.Ephemeral,
			});
		}

		if (!member.bannable) {
			console.warn(
				`User ${interaction.user.id} tried banning an higher permission member ${target.id}`,
			);
			return await interaction.reply({
				content: "The user you selected has permissions above us.",
				flags: MessageFlags.Ephemeral,
			});
		}

		const dmEmbed = embed(
			"Ban",
			`:white_check_mark: You have been banned from **${interaction.guild?.name}** | ${reason}.`,
			interaction,
			Colors.Red,
		);

		const channelEmbed = embed(
			"Ban",
			`:white_check_mark: ${target.tag} has been **banned** | ${reason}.`,
			interaction,
			Colors.Red,
		);

		await target.send({ embeds: [dmEmbed] });

		await interaction.guild?.bans.create(target.id, { reason });

		return await interaction.reply({ embeds: [channelEmbed] });
	},
} satisfies Command;
