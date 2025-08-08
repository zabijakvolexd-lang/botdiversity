const { REST, Routes } = require('discord.js');
const fs = require('fs');
require('dotenv').config();
const commands = [];
const cmds = fs.readdirSync('./commands').filter(f=>f.endsWith('.js'));
for (const file of cmds) {
  const c = require('./commands/' + file);
  commands.push(c.data.toJSON());
}
const rest = new REST({ version: '10' }).setToken(process.env.BOT_TOKEN);
(async () => {
  try {
    console.log('Registering commands...');
    if (process.env.GUILD_ID) {
      await rest.put(Routes.applicationGuildCommands(process.env.CLIENT_ID, process.env.GUILD_ID), { body: commands });
      console.log('Registered (guild)');
    } else {
      await rest.put(Routes.applicationCommands(process.env.CLIENT_ID), { body: commands });
      console.log('Registered (global)');
    }
  } catch (e) { console.error(e); }
})();
