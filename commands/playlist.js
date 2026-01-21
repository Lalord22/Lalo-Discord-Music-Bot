const songQueue = require('../utils/songQueue');

module.exports = {
    name: 'playlist',
    async run(message, args) {
        const guildId = message.guild.id;
        const voiceChannel = message.member.voice.channel;

        if (!voiceChannel) {
            return message.reply('You need to be in a voice channel to view the playlist!');
        }

        const playlist = songQueue.printPlaylist(guildId);

        if (!playlist || playlist.length === 0) {
            return message.reply('The playlist is empty!');
        }

        // Format the playlist into a string
        const formattedPlaylist = playlist
            .map((song, index) => `${index + 1}. ${song.title || 'Unknown Title'}`)
            .join('\n');

        return message.reply(`**Playlist:**\n${formattedPlaylist}`);
    },
};
