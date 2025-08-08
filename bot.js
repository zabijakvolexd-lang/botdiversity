require('dotenv').config();
const fs = require('fs');
const path = require('path');
const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const mysql = require('mysql2/promise');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers, GatewayIntentBits.GuildMessages, GatewayIntentBits.MessageContent],
  partials: [Partials.Channel]
});

const commands = new Collection();
const commandsPath = path.join(__dirname, 'commands');
fs.readdirSync(commandsPath).filter(f=>f.endsWith('.js')).forEach(file=>{
  const cmd = require(path.join(commandsPath, file));
  commands.set(cmd.data.name, cmd);
});

let pool;
async function initDb() {
  pool = mysql.createPool({
    host: process.env.MYSQL_HOST,
    user: process.env.MYSQL_USER,
    password: process.env.MYSQL_PASSWORD,
    database: process.env.MYSQL_DATABASE,
    waitForConnections: true,
    connectionLimit: 10
  });
  // ensure activity_logs exists
  await pool.query("CREATE TABLE IF NOT EXISTS activity_logs (id INT PRIMARY KEY AUTO_INCREMENT, type VARCHAR(64), description TEXT, user VARCHAR(128), created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP)");
}
let SETTINGS = { welcome_channel: null, welcome_message: 'Vítej {user}!', autorole: null, xp_multiplier: 1, admin_channel: null, level_roles: '{}' };

async function loadSettings() {
  try {
    const [rows] = await pool.query('SELECT * FROM bot_settings LIMIT 1');
    if (rows && rows[0]) {
      SETTINGS = {...SETTINGS, ...rows[0]};
      // parse JSON fields
      if (SETTINGS.level_roles && typeof SETTINGS.level_roles === 'string') {
        try { SETTINGS.level_roles = JSON.parse(SETTINGS.level_roles); } catch(e){ SETTINGS.level_roles = {}; }
      }
    }
  } catch(e){ console.error('loadSettings', e); }
}

async function logActivity(type, description, user) {
  try { await pool.query('INSERT INTO activity_logs (type,description,user) VALUES (?,?,?)', [type, description, user]); } catch(e){ console.error('logActivity', e); }
}

client.once('ready', async ()=>{
  await initDb();
  await loadSettings();
  setInterval(loadSettings, 15000);
  console.log('Bot ready', client.user.tag);
});

client.on('guildMemberAdd', async member => {
  try {
    if (SETTINGS.autorole) {
      const role = member.guild.roles.cache.get(String(SETTINGS.autorole));
      if (role) await member.roles.add(role).catch(()=>{});
    }
    if (SETTINGS.welcome_channel) {
      const ch = member.guild.channels.cache.get(String(SETTINGS.welcome_channel));
      if (ch) ch.send(SETTINGS.welcome_message.replace('{user}', `<@${member.id}>`)).catch(()=>{});
    }
    if (SETTINGS.admin_channel) {
      const ch = member.guild.channels.cache.get(String(SETTINGS.admin_channel));
      if (ch) ch.send(`Nový člen: ${member.user.tag} (${member.id})`).catch(()=>{});
    }
    await logActivity('registrace', `Nový člen ${member.user.tag} (${member.id})`, member.user.tag);
  } catch(e){ console.error(e); }
});

// simple automod: block invites and banned words
const bannedWords = ['badword1','badword2'];
client.on('messageCreate', async message => {
  try {
    if (message.author.bot) return;
    const lc = message.content.toLowerCase();
    if (lc.includes('discord.gg') || lc.includes('http://') || lc.includes('https://')) {
      // if automod should delete links (configurable later)
      if (SETTINGS.anti_links) { await message.delete().catch(()=>{}); await message.channel.send(`${message.author}, odkázání není povoleno.`).then(m=>setTimeout(()=>m.delete().catch(()=>{}),5000)).catch(()=>{}); await logActivity('automod','deleted link', message.author.tag); return; }
    }
    for (const w of bannedWords) if (lc.includes(w)) { await message.delete().catch(()=>{}); await logActivity('automod','deleted banned word', message.author.tag); return; }

    // leveling
    const key = message.author.id;
    await pool.query('CREATE TABLE IF NOT EXISTS xp (discord varchar(64) PRIMARY KEY, xp int, lvl int)');
    const [rows] = await pool.query('SELECT xp,lvl FROM xp WHERE discord = ?', [key]);
    const gain = Math.floor((Math.random()*8+5) * (SETTINGS.xp_multiplier || 1));
    if (!rows.length) {
      await pool.query('INSERT INTO xp (discord,xp,lvl) VALUES (?,?,?)', [key, gain, 1]);
    } else {
      let xp = rows[0].xp + gain;
      let lvl = rows[0].lvl;
      const needed = 100 * lvl;
      if (xp >= needed) {
        xp = xp - needed;
        lvl = lvl + 1;
        try { message.channel.send(`${message.author}, dosáhl(a) jsi level ${lvl}! 🎉`).catch(()=>{}); } catch(_){}
        await logActivity('levelup', `${message.author.tag} dosáhl level ${lvl}`, message.author.tag);
        // assign level role if configured
        if (SETTINGS.level_roles && SETTINGS.level_roles[lvl]) {
          const roleId = SETTINGS.level_roles[lvl];
          const role = message.guild.roles.cache.get(roleId);
          if (role) message.member.roles.add(role).catch(()=>{});
        }
      }
      await pool.query('UPDATE xp SET xp = ?, lvl = ? WHERE discord = ?', [xp, lvl, key]);
    }
  } catch(e){ console.error('msgCreate', e); }
});

client.on('interactionCreate', async interaction => {
  try {
    if (!interaction.isChatInputCommand()) return;
    const cmd = commands.get(interaction.commandName);
    if (!cmd) return interaction.reply({content:'Neznámý příkaz', ephemeral:true});
    await cmd.execute(interaction, pool);
  } catch(e){ console.error('interaction', e); try { if (!interaction.replied) interaction.reply({content:'Chyba při zpracování příkazu.', ephemeral:true}); } catch(_){} }
});

client.login(process.env.BOT_TOKEN);
