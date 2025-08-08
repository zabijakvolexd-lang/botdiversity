const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('ban').setDescription('Zabanovat hráče (admin)').addStringOption(o=>o.setName('hrac').setDescription('UUID nebo jméno').setRequired(true)).addStringOption(o=>o.setName('duvod').setDescription('Důvod').setRequired(true)),
  async execute(interaction, pool) {
    const [inv] = await pool.query('SELECT user,permissions FROM accounts WHERE discord = ?', [interaction.user.id]);
    if (!inv[0] || parseInt(inv[0].permissions) < 3) return interaction.reply({content:'Nemáš admin oprávnění.', ephemeral:true});
    const target = interaction.options.getString('hrac');
    const reason = interaction.options.getString('duvod');
    const start = Math.floor(Date.now()/1000);
    await pool.query('INSERT INTO bans (uuid,staff,reason,start_ban) VALUES (?,?,?,?)', [target, inv[0].user, reason, start]);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['ban', `Ban ${target} — ${reason}`, inv[0].user]);
    return interaction.reply({content:`Zabanoval(a) jsi ${target}`, ephemeral:true});
  }
};
