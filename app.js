const { App } = require('@slack/bolt');
const { WebClient } = require('@slack/web-api');

require('dotenv').config()

const app = new App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  port: process.env.PORT || 3000
});
const web = new WebClient(process.env.SLACK_BOT_TOKEN);

let order = [
  "U06T0LANYNA", // "jonmin.imu",
  "U06T4BJDFJR", // "manabu.iwata",
  "U071U16BYAK", // "youta.ogura",
  "U0728E8DNQK", // "masashi.onimura",
  "U071F95U4HH", // "shinichiro.takano",
  "U06T0LALYR4", // "koji.horiuchi",

  "U06T0LANYNA", // "jonmin.imu",
]

const nameMap = {
  "U06T0LANYNA": "jonmin.imu",
  "U06T4BJDFJR": "manabu.iwata",
  "U071U16BYAK": "youta.ogura",
  "U0728E8DNQK": "masashi.onimura",
  "U071F95U4HH": "shinichiro.takano",
  "U06T0LALYR4": "koji.horiuchi",
}

const setTopic = (id) => {
  web.conversations.setTopic({
    channel: "C072H0T72LW", // #review channel
    topic: `次のレビュワー: @${nameMap[id]}\nレビュー順: イム、岩田、小椋、鬼村、髙野、堀内`
  })
}

app.message(/<@U[A-Z0-9]+>.*(レビュー|れびゅー|review|REVIEW|Review)/s, async ({ message, context, say }) => {
  console.log(message.text)

  const idx = order.findIndex(id => {
    return message.text.includes(id)
  })
  const reviewer = order[idx]
  const nextReviewer = order[idx + 1]
  // const reply = `<@${reviewer}> にレビュー依頼が来ました。次のレビュワーは <@${nextReviewer}> です。`
  // await say(reply)
  setTopic(nextReviewer)
});

(async () => {
  await app.start();

  console.log('⚡️ Bolt app is running!');
})();