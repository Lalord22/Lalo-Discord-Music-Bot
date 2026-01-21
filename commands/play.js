// ---- Voice Encryption Setup ----
let sodium;
(async () => {
    try {
        sodium = require('sodium-native');
        console.log('✅ Using sodium-native for voice encryption');
    } catch {
        console.warn('⚠️ sodium-native not found, falling back to libsodium-wrappers');
        const libsodium = require('libsodium-wrappers');
        await libsodium.ready;
        sodium = libsodium;
        console.log('✅ libsodium-wrappers ready for voice encryption');
    }
})();

// ---- Imports ----
const { joinVoiceChannel, createAudioPlayer, AudioPlayerStatus } = require('@discordjs/voice');
const { createAudioResourceFromYtdl, getVideoInfo } = require('../utils/yt-utils');
const songQueue = require('../utils/songQueue');
const path = require('path');
const fs = require('fs');

// ---- Command ----
module.exports = {
    name: 'play',
    async run(message, url) {
        const guildId = message.guild.id;
        const voiceChannel = message.member.voice.channel;

        if (!voiceChannel) {
            return message.reply('You need to be in a voice channel to play music!');
        }

        if (!isValidYoutubeVideoUrl(url)) {
            return message.reply('Muerdase miher!!!, no ponga links de playlists dejate de esas pichas, pone solo links de canciones de YT');
        }

        let queue = songQueue.get(guildId);

        if (!queue) {
            queue = {
                connection: joinVoiceChannel({
                    channelId: voiceChannel.id,
                    guildId: message.guild.id,
                    adapterCreator: message.guild.voiceAdapterCreator,
                }),
                songs: [],
                player: createAudioPlayer(),
                isPlaying: false
            };

            songQueue.set(guildId, queue);

            queue.player.on(AudioPlayerStatus.Idle, () => {
                queue.isPlaying = false;
                console.log('Audio player is idle, moving to the next song in the queue');
                playNextInQueue(guildId, message);
            });
        }

        try {
            const videoInfo = await getVideoInfo(url);

            const song = {
                title: videoInfo.title || "Unknown Title",
                url,
                requester: message.author.username || "Unknown"
            };

            queue.songs.push(song);
            songQueue.set(guildId, queue);

            message.reply(`🎵 **Added to the queue:** [${song.title}](${song.url}) (Requested by **${song.requester}**)`);

            if (!queue.isPlaying) {
                playNextInQueue(guildId, message);
            }

        } catch (error) {
            console.error("Error fetching video info:", error);
            message.reply("Hubo un error obteniendo la información del video.");
        }
    }
};

// ---- Helpers ----
const isValidYoutubeVideoUrl = (url) => {
    const videoRegex = /^(https?:\/\/)?(www\.)?(youtube\.com\/watch\?v=|youtu\.be\/)[\w-]{11}(&.*)?$/;
    return videoRegex.test(url);
};

async function playNextInQueue(guildId, message) {
    const queue = songQueue.get(guildId);

    if (!queue || queue.songs.length === 0) {
        if (queue && queue.connection) queue.connection.destroy();
        songQueue.deleteQueue(guildId);
        cleanupDownloads();
        return;
    }

    const song = queue.songs.shift();
    queue.isPlaying = true;

    try {
        const resource = await createAudioResourceFromYtdl(song.url);
        if (!resource) throw new Error('No resource returned from yt-dlp');
        
        queue.player.play(resource);
        queue.connection.subscribe(queue.player);

        message.reply(`🎶 **Now playing:** [${song.title}](${song.url}) (Requested by **${song.requester}**)`);
    } catch (error) {
        console.error('Error playing audio:', error);
        message.reply("No papi, no se va a poder :(");
        queue.isPlaying = false;
        playNextInQueue(guildId, message);
    }
}

const cleanupDownloads = () => {
    const downloadsDir = path.join(process.cwd(), 'downloads');
    if (!fs.existsSync(downloadsDir)) return;

    fs.readdir(downloadsDir, (err, files) => {
        if (err) return console.error(`Error reading downloads directory: ${err.message}`);
        files.forEach(file => {
            fs.unlink(path.join(downloadsDir, file), err => {
                if (err) console.error(`Error deleting file ${file}: ${err.message}`);
            });
        });
    });
};
