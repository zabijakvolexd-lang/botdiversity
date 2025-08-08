const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('login')
    .setDescription('Propojí existující účet s tvým Discordem')
    .addStringOption(o=>o.setName('username').setDescription('Uživatelské jméno').setRequired(true))
    .addStringOption(o=>o.setName('password').setDescription('Heslo').setRequired(true)),
  async execute(interaction, pool) {
    const username = interaction.options.getString('username');
    const password = interaction.options.getString('password');
    const [rows] = await pool.query('SELECT password FROM accounts WHERE user = ?', [username]);
    if (!rows[0]) return interaction.reply({content:'Uživatel nenalezen.', ephemeral:true});
    if (rows[0].password !== password) return interaction.reply({content:'Špatné heslo.', ephemeral:true});
    await pool.query('UPDATE accounts SET discord = ? WHERE user = ?', [interaction.user.id, username]);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['login', `Login ${username} via bot`, interaction.user.tag]);
    return interaction.reply({content:'Účet propojen s Discordem.', ephemeral:true});
  }
};
