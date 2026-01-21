const { Client, GatewayIntentBits, Events } = require('discord.js');
const path = require('path');
const fs = require('fs');

// Function to read the token from token.txt
const readTokenFromFile = () => {
    const tokenPath = path.join(__dirname, 'utils', 'token.txt');  
    try {
        const content = fs.readFileSync(tokenPath, 'utf8').trim(); 
        const tokenMatch = content.match(/^ytapi=(.+)$/); 
        
        if (tokenMatch && tokenMatch[1]) {
            return tokenMatch[1];  // Return the token
        } else {
            console.error('Token format is incorrect in the file');
            return null;
        }
    } catch (err) {
        console.error('Error reading token from file:', err);
        return null;
    }
};

// Function to read the guild ID from guild.txt
const readGuildIdFromFile = () => {
    const guildPath = path.join(__dirname, 'utils', 'guild.txt');
    try {
        const content = fs.readFileSync(guildPath, 'utf8').trim();
        if (content) {
            return content;  // Return the guild ID
        } else {
            console.error('Guild ID is empty in the file');
            return null;
        }
    } catch (err) {
        console.error('Error reading guild ID from file:', err);
        return null;
    }
};

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildVoiceStates,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
    ],
});

client.on(Events.ClientReady, async () => {
    console.log(`Bot is ready ${client.user.username}!`);

    const guildId = readGuildIdFromFile();
    if (!guildId) return console.log("Guild ID could not be read.");

    const guild = client.guilds.cache.get(guildId); // Use the read guild ID
    if (!guild) return console.log("Guild not found.");

    const botMember = guild.members.cache.get(client.user.id);
    if (!botMember) return console.log("Bot is not a member of this guild.");

    // Log the bot's permissions in the guild
    console.log(`Bot's permissions in ${guild.name}:`, botMember.permissions.toArray());
});

const commandModules = {
    play: require('./commands/play'),
    skip: require('./commands/skip'),
    queue: require('./commands/queue'),
    playlist: require('./commands/playlist'),
    // Add more commands here
};

client.on(Events.MessageCreate, async (message) => {
    if (message.author.bot || !message.content.startsWith('-')) return;

    const [commandName, ...args] = message.content.slice(1).trim().split(/\s+/);
    const command = commandModules[commandName];

    if (command && typeof command.run === 'function') {
        try {
            await command.run(message, args.join(" "));
        } catch (error) {
            console.error(`Error executing the command: -${commandName}`, error.message);
        }
    } else {
        console.log(`Command not found or invalid: -${commandName}`);
    }
});


// Read the token from the file and login
const token = readTokenFromFile();
if (token) {
    client.login(token)
        .then(() => {
            console.log('Bot successfully logged in');
        })
        .catch(err => {
            console.error('Error logging in:', err);
        });
} else {
    console.error('Token could not be read from file');
}
