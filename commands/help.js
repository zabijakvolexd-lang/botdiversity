const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('help').setDescription('Zobrazí nápovědu a dostupné příkazy'),
  async execute(interaction, pool) {
    const embed = new EmbedBuilder().setTitle('Nápověda').setDescription('/register /login /postavy /profil /stats /leaderboard /daily /ban /unban /warn /mute /unmute');
    return interaction.reply({embeds:[embed], ephemeral:true});
  }
};
