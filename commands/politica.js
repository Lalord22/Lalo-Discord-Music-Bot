const { joinVoiceChannel, createAudioPlayer, createAudioResource, AudioPlayerStatus, getVoiceConnection } = require('@discordjs/voice');
const path = require('path');

module.exports = {
    description: "La política de emociones de Saulo",
    run: async (message) => {
        const voiceChannel = message.member.voice.channel;

        if (!voiceChannel) {
            return message.reply("¡Debes estar en un canal de voz para usar este comando!");
        }

        // Check if the bot is already in a voice channel in this guild
        const existingConnection = getVoiceConnection(message.guild.id);
        if (existingConnection) {
            return message.reply("⚠️ El bot ya está ocupado en un canal de voz.");
        }

        // Reply in chat
        await message.reply("⚠️ CUIDADO!: La única política del server es tener cuidado con las emociones de Saulo (todavía está trabajando en ello)");

        // Create connection to the voice channel
        const connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator,
        });

        // Path to the MP3 file
        const filePath = path.join(__dirname, "../utils/politicaSaulo2.mp3");

        // Create an audio player and play the MP3 file
        const player = createAudioPlayer();
        const resource = createAudioResource(filePath);

        player.play(resource);
        connection.subscribe(player);

        // Disconnect after the audio finishes
        player.on(AudioPlayerStatus.Idle, () => {
            connection.destroy();
        });
    },
};
