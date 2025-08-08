const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('profil').setDescription('Zobrazí detailní profil postavy').addIntegerOption(o=>o.setName('id').setDescription('ID postavy')),
  async execute(interaction, pool) {
    const id = interaction.options.getInteger('id');
    if (!id) return interaction.reply({content:'Zadej ID.', ephemeral:true});
    const [rows] = await pool.query('SELECT * FROM personages WHERE id = ?', [id]);
    if (!rows[0]) return interaction.reply({content:'Postava nenalezena.', ephemeral:true});
    const c = rows[0];
    const embed = new EmbedBuilder().setTitle(c.name).addFields(
      {name:'Level', value:String(c.level), inline:true},
      {name:'EXP', value:String(c.exp), inline:true},
      {name:'Peníze', value:String(c.money), inline:true},
      {name:'Bank', value:String(c.bank), inline:true},
      {name:'Job', value:String(c.job || '-') , inline:true}
    );
    return interaction.reply({embeds:[embed], ephemeral:true});
  }
};
