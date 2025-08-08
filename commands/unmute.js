const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('unmute').setDescription('Odmutovat uživatele (admin)').addUserOption(o=>o.setName('member').setDescription('Člen').setRequired(true)),
  async execute(interaction, pool) {
    const [inv] = await pool.query('SELECT user,permissions FROM accounts WHERE discord = ?', [interaction.user.id]);
    if (!inv[0] || parseInt(inv[0].permissions) < 3) return interaction.reply({content:'Nemáš admin oprávnění.', ephemeral:true});
    const member = interaction.options.getUser('member');
    const guild = interaction.guild;
    const gMember = await guild.members.fetch(member.id).catch(()=>null);
    if (!gMember) return interaction.reply({content:'Člena nelze najít.', ephemeral:true});
    await gMember.timeout(null, `Unmute by ${inv[0].user}`);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['unmute', `Unmute ${member.tag} by ${inv[0].user}`, inv[0].user]);
    return interaction.reply({content:`${member.tag} odmutnut(a).`, ephemeral:true});
  }
};
