const { SlashCommandBuilder } = require('discord.js');
module.exports = {
  data: new SlashCommandBuilder().setName('mute').setDescription('Ztlumit uživatele na serveru (admin)').addUserOption(o=>o.setName('member').setDescription('Člen').setRequired(true)).addIntegerOption(o=>o.setName('minutes').setDescription('Délka v minutách')),
  async execute(interaction, pool) {
    const [inv] = await pool.query('SELECT user,permissions FROM accounts WHERE discord = ?', [interaction.user.id]);
    if (!inv[0] || parseInt(inv[0].permissions) < 3) return interaction.reply({content:'Nemáš admin oprávnění.', ephemeral:true});
    const member = interaction.options.getUser('member');
    const mins = interaction.options.getInteger('minutes') || 10;
    const guild = interaction.guild;
    const gMember = await guild.members.fetch(member.id).catch(()=>null);
    if (!gMember) return interaction.reply({content:'Člena nelze najít.', ephemeral:true});
    // try to add timeout (mute)
    await gMember.timeout(mins * 60000, `Mute by ${inv[0].user}`);
    await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', ['mute', `Mute ${member.tag} for ${mins}m by ${inv[0].user}`, inv[0].user]);
    return interaction.reply({content:`${member.tag} ztlumen(a) na ${mins} minut.`, ephemeral:true});
  }
};
