const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('postavy').setDescription('Zobrazí postavy hráče').addStringOption(o=>o.setName('hrac').setDescription('Jméno hráče (volitelně)')),
  async execute(interaction, pool) {
    const hrac = interaction.options.getString('hrac') || null;
    const owner = hrac || interaction.user.id;
    // find accounts with discord=interaction.user.id or user=hrac
    const [rows] = await pool.query('SELECT user FROM accounts WHERE discord = ? OR user = ?', [interaction.user.id, owner]);
    if (!rows.length) return interaction.reply({content:'Nenalezen žádný účet.', ephemeral:true});
    const user = rows[0].user;
    const [chars] = await pool.query('SELECT id,name,level FROM personages WHERE owner = ?', [user]);
    if (!chars.length) return interaction.reply({content:'Žádné postavy.', ephemeral:true});
    const embed = new EmbedBuilder().setTitle('Postavy ' + user);
    chars.forEach(c=>embed.addFields({name:c.name, value:`ID: ${c.id} — Level: ${c.level}`, inline:true}));
    return interaction.reply({embeds:[embed], ephemeral:true});
  }
};
