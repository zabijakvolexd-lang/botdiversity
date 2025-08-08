const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder()
    .setName('register')
    .setDescription('Zaregistruje účet a spojí ho s tvým Discordem')
    .addStringOption(o=>o.setName('username').setDescription('Požadované uživatelské jméno').setRequired(true))
    .addStringOption(o=>o.setName('email').setDescription('Email')),
  async execute(interaction, pool) {
    const username = interaction.options.getString('username');
    const email = interaction.options.getString('email') || '';
    const [rows] = await pool.query('SELECT user FROM accounts WHERE user = ?', [username]);
    if (rows.length) return interaction.reply({content:'Uživatelské jméno existuje.', ephemeral:true});
    const password = Math.random().toString(36).slice(2,10);
    await pool.query('INSERT INTO accounts (`user`,`password`,`discord`,`email`,`coins`,`avatar`,`whitelist`,`permissions`) VALUES (?,?,?,?,0,0,0,0)', [username, password, interaction.user.id, email]);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['registrace', `Registrace ${username} via bot`, interaction.user.tag]);
    return interaction.reply({content:`Účet ${username} vytvořen. Dočasné heslo: ${password}`, ephemeral:true});
  }
};
