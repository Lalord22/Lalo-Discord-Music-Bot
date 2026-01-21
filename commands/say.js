module.exports = {
  description: "Repite los argumentos que le des.",
  run: async (message, args) => {
    if (!args) return message.reply("No has dado argumentos");

    message.reply(args);
  },
};
