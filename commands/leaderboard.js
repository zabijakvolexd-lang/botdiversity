const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('leaderboard').setDescription('Žebříček nejlepších hráčů (podle levelu)'),
  async execute(interaction, pool) {
    const [rows] = await pool.query('SELECT name,level FROM personages ORDER BY level DESC LIMIT 10');
    if (!rows.length) return interaction.reply({content:'Žádná data', ephemeral:true});
    const embed = new EmbedBuilder().setTitle('Leaderboard');
    rows.forEach(r=>embed.addFields({name:r.name, value:'Level: ' + r.level}));
    return interaction.reply({embeds:[embed], ephemeral:false});
  }
};
