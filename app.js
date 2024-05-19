import bolt from '@slack/bolt';
import { order, nameMap } from './const.js';
import dotenv from 'dotenv'

dotenv.config()

const app = new bolt.App({
  token: process.env.SLACK_BOT_TOKEN,
  signingSecret: process.env.SLACK_SIGNING_SECRET,
  socketMode: true,
  appToken: process.env.SLACK_APP_TOKEN,
  port: process.env.PORT || 3000
});

const confirm = (channel, postedUser, nextReviewer) => {
  return app.client.chat.postEphemeral({
    channel,
    user: postedUser,
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*${nameMap[nextReviewer]}* へのレビュー依頼ですね。次のレビュワーを更新する場合はOKをクリック。`
        }
      },
      {
        type: "actions",
        elements: [
          {
            type: "button",
            text: {
              type: "plain_text",
              text: "OK",
              emoji: true
            },
            value: nextReviewer,
            style: "primary",
            action_id: "next-reviewer"
          },
        ]
      }
    ]
  })
}
const setTopic = (channel, user) => {
  return app.client.conversations.setTopic({
    channel,
    topic: `次のレビュワー: @${nameMap[user]}\nレビュー順: イム、岩田、小椋、鬼村、髙野、堀内`
  })
}

// Event Handlers
app.message(/<@U[A-Z0-9]+>.*(レビュー|れびゅー|review|REVIEW|Review)/s, async ({ message, context, say }) => {
  const idx = order.findIndex(id => {
    return message.text.includes(id)
  })
  const nextReviewer = order[idx + 1]
  await confirm(message.channel, context.userId ,nextReviewer)
});
app.action("next-reviewer", async ({ payload, body, ack }) => {
  await ack()
  await setTopic(body.channel.id, payload.value)
});

// Bootstrap
(async () => {
  await app.start();
  console.log('⚡️ Bolt app is running!');
})();