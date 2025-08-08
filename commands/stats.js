const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('stats').setDescription('Zobrazí stručné statistiky tvého účtu'),
  async execute(interaction, pool) {
    const [rows] = await pool.query('SELECT coins,email FROM accounts WHERE discord = ? OR user = ?', [interaction.user.id, interaction.user.username]);
    if (!rows[0]) return interaction.reply({content:'Účet nenalezen.', ephemeral:true});
    return interaction.reply({content:`Coins: ${rows[0].coins} — Email: ${rows[0].email}`, ephemeral:true});
  }
};
