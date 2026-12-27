
const {
    Client,
    GatewayIntentBits,
    Events,
    REST,
    Routes,
    SlashCommandBuilder,
    PermissionFlagsBits,
    ChannelType,
    EmbedBuilder
} = require("discord.js");

// ==========================================
// BLOCKHOST BOT - CONFIGURATION
// ==========================================

const TOKEN = process.env.DISCORD_TOKEN;
const CLIENT_ID = process.env.CLIENT_ID;
const GUILD_ID = process.env.GUILD_ID;

const WELCOME_CHANNEL_ID = "YOUR_WELCOME_CHANNEL_ID";
const SUPPORT_ROLE_ID = "YOUR_SUPPORT_ROLE_ID";

// ==========================================
// CLIENT
// ==========================================

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMembers
    ]
});

// ==========================================
// SLASH COMMANDS
// ==========================================

const commands = [

    new SlashCommandBuilder()
        .setName("ping")
        .setDescription("Check bot latency"),

    new SlashCommandBuilder()
        .setName("help")
        .setDescription("View all BlockHost commands"),

    new SlashCommandBuilder()
        .setName("about")
        .setDescription("About BlockHost"),

    new SlashCommandBuilder()
        .setName("serverinfo")
        .setDescription("View server information"),

    new SlashCommandBuilder()
        .setName("userinfo")
        .setDescription("View user information")
        .addUserOption(option =>
            option.setName("user")
                .setDescription("Select a user")
        ),

    new SlashCommandBuilder()
        .setName("warn")
        .setDescription("Warn a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addUserOption(option =>
            option.setName("user")
                .setDescription("Member to warn")
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("reason")
                .setDescription("Reason for warning")
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName("kick")
        .setDescription("Kick a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.KickMembers)
        .addUserOption(option =>
            option.setName("user")
                .setDescription("Member to kick")
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("reason")
                .setDescription("Reason")
        ),

    new SlashCommandBuilder()
        .setName("ban")
        .setDescription("Ban a member")
        .setDefaultMemberPermissions(PermissionFlagsBits.BanMembers)
        .addUserOption(option =>
            option.setName("user")
                .setDescription("Member to ban")
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("reason")
                .setDescription("Reason")
        ),

    new SlashCommandBuilder()
        .setName("clear")
        .setDescription("Delete recent messages")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addIntegerOption(option =>
            option.setName("amount")
                .setDescription("Number of messages (1-100)")
                .setMinValue(1)
                .setMaxValue(100)
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName("announce")
        .setDescription("Send an announcement")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption(option =>
            option.setName("channel")
                .setDescription("Announcement channel")
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("message")
                .setDescription("Announcement content")
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName("embed")
        .setDescription("Create an announcement embed")
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageGuild)
        .addChannelOption(option =>
            option.setName("channel")
                .setDescription("Destination channel")
                .addChannelTypes(ChannelType.GuildText)
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("title")
                .setDescription("Embed title")
                .setRequired(true)
        )
        .addStringOption(option =>
            option.setName("description")
                .setDescription("Embed description")
                .setRequired(true)
        ),

    new SlashCommandBuilder()
        .setName("ticket")
        .setDescription("Create a support ticket"),

    new SlashCommandBuilder()
        .setName("close")
        .setDescription("Close the current support ticket")

].map(command => command.toJSON());

// ==========================================
// REGISTER COMMANDS
// ==========================================

async function registerCommands() {
    const rest = new REST({ version: "10" })
        .setToken(TOKEN);

    await rest.put(
        Routes.applicationGuildCommands(
            CLIENT_ID,
            GUILD_ID
        ),
        { body: commands }
    );

    console.log("Slash commands registered!");
}

// ==========================================
// BOT READY
// ==========================================

client.once(Events.ClientReady, async () => {
    console.log("--------------------------------");
    console.log("       BLOCKHOST BOT");
    console.log("--------------------------------");
    console.log(`Logged in as ${client.user.tag}`);
    console.log("Bot is online!");

    try {
        await registerCommands();
    } catch (error) {
        console.error("Registration error:", error);
    }
});

// ==========================================
// WELCOME SYSTEM
// ==========================================

client.on(Events.GuildMemberAdd, async member => {
    try {
        const channel = await member.guild.channels.fetch(
            WELCOME_CHANNEL_ID
        );

        if (!channel || !channel.isTextBased()) return;

        await channel.send({
            content: `Welcome ${member} to **BlockHost**! 🎉\nWe're glad to have you here!`,
            allowedMentions: {
                users: [member.id]
            }
        });

    } catch (error) {
        console.error("Welcome error:", error);
    }
});

// ==========================================
// INTERACTION HANDLER
// ==========================================

client.on(Events.InteractionCreate, async interaction => {

    if (!interaction.isChatInputCommand()) return;

    const { commandName, guild, member } = interaction;

    try {

        // PING
        if (commandName === "ping") {
            return interaction.reply({
                content: `Pong! 🏓 ${client.ws.ping}ms`,
                ephemeral: true
            });
        }

        // HELP
        if (commandName === "help") {
            const embed = new EmbedBuilder()
                .setColor(0x3498db)
                .setTitle("BlockHost Bot Commands")
                .addFields(
                    {
                        name: "Community",
                        value: "`/welcome` is configured automatically"
                    },
                    {
                        name: "Moderation",
                        value: "`/warn` `/kick` `/ban` `/clear`"
                    },
                    {
                        name: "Support",
                        value: "`/ticket` `/close`"
                    },
                    {
                        name: "Administration",
                        value: "`/announce` `/embed`"
                    },
                    {
                        name: "Utility",
                        value: "`/ping` `/about` `/help`"
                    },
                    {
                        name: "Information",
                        value: "`/userinfo` `/serverinfo`"
                    }
                )
                .setFooter({ text: "BlockHost | Official Bot" });

            return interaction.reply({ embeds: [embed] });
        }

        // ABOUT
        if (commandName === "about") {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x3498db)
                        .setTitle("About BlockHost")
                        .setDescription(
                            "Official all-in-one Discord bot for BlockHost."
                        )
                        .addFields(
                            { name: "Library", value: "discord.js v14" },
                            { name: "Language", value: "JavaScript" }
                        )
                        .setFooter({ text: "BlockHost" })
                ]
            });
        }

        // SERVER INFO
        if (commandName === "serverinfo") {
            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x3498db)
                        .setTitle(guild.name)
                        .addFields(
                            {
                                name: "Members",
                                value: `${guild.memberCount}`,
                                inline: true
                            },
                            {
                                name: "Server ID",
                                value: guild.id
                            }
                        )
                ]
            });
        }

        // USER INFO
        if (commandName === "userinfo") {
            const user = interaction.options.getUser("user")
                || interaction.user;

            return interaction.reply({
                embeds: [
                    new EmbedBuilder()
                        .setColor(0x3498db)
                        .setTitle("User Information")
                        .setThumbnail(user.displayAvatarURL())
                        .addFields(
                            { name: "Username", value: user.tag },
                            { name: "User ID", value: user.id }
                        )
                ]
            });
        }

        // WARN
        if (commandName === "warn") {
            const user = interaction.options.getUser("user");
            const reason = interaction.options.getString("reason");

            if (user.id === interaction.user.id) {
                return interaction.reply({
                    content: "You cannot warn yourself.",
                    ephemeral: true
                });
            }

            if (user.id === client.user.id) {
                return interaction.reply({
                    content: "You cannot warn the bot.",
                    ephemeral: true
                });
            }

            try {
                await user.send(
                    `You received a warning in ${guild.name}.\nReason: ${reason}`
                );
            } catch {
                // User may have DMs disabled.
            }

            return interaction.reply({
                content: `⚠️ ${user.tag} has been warned.\nReason: ${reason}`,
                ephemeral: true
            });
        }

        // KICK
        if (commandName === "kick") {
            const user = interaction.options.getUser("user");
            const reason = interaction.options.getString("reason")
                || "No reason provided";

            if (user.id === interaction.user.id ||
                user.id === client.user.id) {
                return interaction.reply({
                    content: "You cannot kick yourself or the bot.",
                    ephemeral: true
                });
            }

            const target = await guild.members.fetch(user.id);

            if (!target.kickable) {
                return interaction.reply({
                    content: "I cannot kick this member. Check role hierarchy and permissions.",
                    ephemeral: true
                });
            }

            await target.kick(reason);

            return interaction.reply({
                content: `👢 ${user.tag} was kicked.\nReason: ${reason}`
            });
        }

        // BAN
        if (commandName === "ban") {
            const user = interaction.options.getUser("user");
            const reason = interaction.options.getString("reason")
                || "No reason provided";

            if (user.id === interaction.user.id ||
                user.id === client.user.id) {
                return interaction.reply({
                    content: "You cannot ban yourself or the bot.",
                    ephemeral: true
                });
            }

            const target = await guild.members.fetch(user.id);

            if (!target.bannable) {
                return interaction.reply({
                    content: "I cannot ban this member. Check role hierarchy and permissions.",
                    ephemeral: true
                });
            }

            await target.ban({ reason });

            return interaction.reply({
                content: `🔨 ${user.tag} was banned.\nReason: ${reason}`
            });
        }

        // CLEAR
        if (commandName === "clear") {
            const amount = interaction.options.getInteger("amount");

            const messages = await interaction.channel.bulkDelete(
                amount,
                true
            );

            return interaction.reply({
                content: `🧹 Deleted ${messages.size} messages. Messages older than 14 days cannot be bulk deleted.`,
                ephemeral: true
            });
        }

        // ANNOUNCEMENT
        if (commandName === "announce") {
            const channel = interaction.options.getChannel("channel");
            const message = interaction.options.getString("message");

            await channel.send({
                content: `📢 **BlockHost Announcement**\n\n${message}`,
                allowedMentions: { parse: [] }
            });

            return interaction.reply({
                content: "Announcement sent!",
                ephemeral: true
            });
        }

        // EMBED
        if (commandName === "embed") {
            const channel = interaction.options.getChannel("channel");
            const title = interaction.options.getString("title");
            const description = interaction.options.getString("description");

            const embed = new EmbedBuilder()
                .setColor(0x3498db)
                .setTitle(title)
                .setDescription(description)
                .setFooter({ text: "BlockHost" })
                .setTimestamp();

            await channel.send({ embeds: [embed] });

            return interaction.reply({
                content: "Embed sent!",
                ephemeral: true
            });
        }

        // CREATE TICKET
        if (commandName === "ticket") {
            const existing = guild.channels.cache.find(channel =>
                channel.type === ChannelType.GuildText &&
                channel.topic === `ticket-owner:${interaction.user.id}`
            );

            if (existing) {
                return interaction.reply({
                    content: `You already have an open ticket: ${existing}`,
                    ephemeral: true
                });
            }

            const overwrites = [
                {
                    id: guild.roles.everyone.id,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ReadMessageHistory
                    ]
                },
                {
                    id: client.user.id,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ManageChannels,
                        PermissionFlagsBits.ReadMessageHistory
                    ]
                }
            ];

            if (SUPPORT_ROLE_ID !== "YOUR_SUPPORT_ROLE_ID") {
                overwrites.push({
                    id: SUPPORT_ROLE_ID,
                    allow: [
                        PermissionFlagsBits.ViewChannel,
                        PermissionFlagsBits.SendMessages,
                        PermissionFlagsBits.ReadMessageHistory
                    ]
                });
            }

            const ticket = await guild.channels.create({
                name: `ticket-${interaction.user.username}`
                    .toLowerCase()
                    .replace(/[^a-z0-9-]/g, "-")
                    .slice(0, 90),
                type: ChannelType.GuildText,
                topic: `ticket-owner:${interaction.user.id}`,
                permissionOverwrites: overwrites
            });

            await ticket.send({
                content: `Welcome ${interaction.user}!\nPlease explain your BlockHost support issue.\nUse \`/close\` when your ticket is resolved.`,
                allowedMentions: {
                    users: [interaction.user.id]
                }
            });

            return interaction.reply({
                content: `Your ticket has been created: ${ticket}`,
                ephemeral: true
            });
        }

        // CLOSE TICKET
        if (commandName === "close") {
            const channel = interaction.channel;

            if (
                channel.type !== ChannelType.GuildText ||
                !channel.topic?.startsWith("ticket-owner:")
            ) {
                return interaction.reply({
                    content: "This command can only be used inside a ticket.",
                    ephemeral: true
                });
            }

            const ownerId = channel.topic.split(":")[1];

            const isOwner = interaction.user.id === ownerId;

            const isSupport = SUPPORT_ROLE_ID !== "YOUR_SUPPORT_ROLE_ID"
                && member.roles.cache.has(SUPPORT_ROLE_ID);

            const isAdmin = interaction.memberPermissions?.has(
                PermissionFlagsBits.ManageChannels
            );

            if (!isOwner && !isSupport && !isAdmin) {
                return interaction.reply({
                    content: "You cannot close this ticket.",
                    ephemeral: true
                });
            }

            await interaction.reply({
                content: "Ticket closing in 5 seconds..."
            });

            setTimeout(async () => {
                try {
                    await channel.delete("BlockHost support ticket closed");
                } catch (error) {
                    console.error("Ticket close error:", error);
                }
            }, 5000);

            return;
        }

    } catch (error) {
        console.error("Command error:", error);

        const response = {
            content: "Something went wrong while executing this command.",
            ephemeral: true
        };

        if (interaction.replied || interaction.deferred) {
            await interaction.followUp(response).catch(() => {});
        } else {
            await interaction.reply(response).catch(() => {});
        }
    }
});

// ==========================================
// ERROR HANDLING
// ==========================================

client.on(Events.Error, error => {
    console.error("Discord client error:", error);
});

// ===================================
