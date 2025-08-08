const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('warn').setDescription('Upozornit hráče (admin)').addStringOption(o=>o.setName('hrac').setDescription('ID nebo jméno').setRequired(true)).addStringOption(o=>o.setName('duvod').setDescription('Důvod').setRequired(true)),
  async execute(interaction, pool) {
    const [inv] = await pool.query('SELECT user,permissions FROM accounts WHERE discord = ?', [interaction.user.id]);
    if (!inv[0] || parseInt(inv[0].permissions) < 3) return interaction.reply({content:'Nemáš admin oprávnění.', ephemeral:true});
    const target = interaction.options.getString('hrac');
    const reason = interaction.options.getString('duvod');
    await pool.query('CREATE TABLE IF NOT EXISTS warns (id INT AUTO_INCREMENT PRIMARY KEY, uuid VARCHAR(255), staff VARCHAR(255), reason TEXT, created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)');
    await pool.query('INSERT INTO warns (uuid,staff,reason) VALUES (?,?,?)', [target, inv[0].user, reason]);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['warn', `Warn ${target} — ${reason}`, inv[0].user]);
    return interaction.reply({content:`Upozornil(a) jsi ${target}`, ephemeral:true});
  }
};
