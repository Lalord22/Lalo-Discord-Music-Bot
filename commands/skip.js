const { AudioPlayerStatus } = require('@discordjs/voice');
const songQueue = require('../utils/songQueue'); // Assuming queue is stored here

module.exports = {
    name: 'skip',
    async run(message) {
        const guildId = message.guild.id;
        const queue = songQueue.get(guildId);

        if (!queue || !queue.isPlaying) {
            return message.reply("There's no song currently playing to skip.");
        }

        // Skip the current song by stopping the player
        queue.player.stop(); // This triggers the `AudioPlayerStatus.Idle` event to play the next song
        message.reply('Skipped the current song.');
    }
};
