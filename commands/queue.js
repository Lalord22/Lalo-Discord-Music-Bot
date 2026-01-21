const { generateQueueEmbed } = require('../utils/songQueue');

module.exports = {
    run: async (message) => {
        const response = generateQueueEmbed(message.guild.id);
        message.channel.send(response);
    }
};
