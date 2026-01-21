// songQueue.js

// This will store the queue for each guild (server)
const songQueue = new Map();
const { EmbedBuilder } = require('discord.js');

/**
 * Get the queue for a specific guild
 * @param {string} guildId - The ID of the guild (server)
 * @returns {Object} The queue object for the guild
 */
function get(guildId) {
    return songQueue.get(guildId);
}

/**
 * Set the queue for a specific guild
 * @param {string} guildId - The ID of the guild (server)
 * @param {Object} queue - The queue object to set for the guild
 */
function set(guildId, queue) {
    songQueue.set(guildId, queue);
}

/**
 * Delete the queue for a specific guild when no longer needed
 * @param {string} guildId - The ID of the guild (server)
 */
function deleteQueue(guildId) {
    songQueue.delete(guildId);
}

/**
 * Return the playlist (array of songs) for a specific guild
 * @param {string} guildId - The ID of the guild (server)
 * @returns {Array|null} Array of songs or null if no queue exists
 */
function printPlaylist(guildId) {
    const queue = songQueue.get(guildId);
    return queue ? queue.songs : null;
}

function generateQueueEmbed(guildId) {
    const queue = songQueue.get(guildId);
    if (!queue || queue.songs.length === 0) {
        return { content: '🎵 The queue is currently empty.' };
    }

    const embed = new EmbedBuilder()
        .setTitle('🎶 Current Playlist')
        .setColor('#1DB954') // Spotify green
        .setFooter({ text: `Total songs: ${queue.songs.length}` });

    let description = '';
    queue.songs.forEach((song, index) => {
        description += `**${index + 1}.** [${song.title}](${song.url}) - 🎤 *${song.requester}*\n`;
    });

    embed.setDescription(description);
    return { embeds: [embed] };
}

module.exports = {
    get,
    set,
    deleteQueue,
    printPlaylist,
    generateQueueEmbed
};


