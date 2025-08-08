const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('unban').setDescription('Odebírá ban (admin)').addStringOption(o=>o.setName('id').setDescription('UUID nebo jméno').setRequired(true)),
  async execute(interaction, pool) {
    const [inv] = await pool.query('SELECT user,permissions FROM accounts WHERE discord = ?', [interaction.user.id]);
    if (!inv[0] || parseInt(inv[0].permissions) < 3) return interaction.reply({content:'Nemáš admin oprávnění.', ephemeral:true});
    const target = interaction.options.getString('id');
    await pool.query('DELETE FROM bans WHERE uuid = ? OR id = ?', [target, target]);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['unban', `Unban ${target}`, inv[0].user]);
    return interaction.reply({content:`Unban proveden pro: ${target}`, ephemeral:true});
  }
};
