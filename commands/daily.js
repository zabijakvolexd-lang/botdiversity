const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('daily').setDescription('Vyzvedni denní bonus (coins)'),
  async execute(interaction, pool) {
    const uid = interaction.user.id;
    await pool.query('CREATE TABLE IF NOT EXISTS daily_claims (discord VARCHAR(64) PRIMARY KEY, last_claim INT)');
    const [rows] = await pool.query('SELECT last_claim FROM daily_claims WHERE discord = ?', [uid]);
    const now = Math.floor(Date.now()/1000);
    if (rows[0] && now - rows[0].last_claim < 86400) return interaction.reply({content:'Užsis vzal denní bonus.', ephemeral:true});
    const amount = 100;
    await pool.query('INSERT INTO daily_claims (discord,last_claim) VALUES (?,?) ON DUPLICATE KEY UPDATE last_claim = ?', [uid, now, now]);
    await pool.query('UPDATE accounts SET coins = coins + ? WHERE discord = ?', [amount, uid]);
    return interaction.reply({content:`Dostal jsi ${amount} coins.`, ephemeral:true});
  }
};
