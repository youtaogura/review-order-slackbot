const bolt = require('@slack/bolt');
const { order, nameMap } = require('./const.js');
const dotenv = require('dotenv');

dotenv.config()

const awsLambdaReceiver = new bolt.AwsLambdaReceiver({
  signingSecret: process.env.SLACK_SIGNING_SECRET,
});

const app = new bolt.App({
  receiver: awsLambdaReceiver,
  token: process.env.SLACK_BOT_TOKEN,
});

const confirm = (channel, postedUser, reviewerIndex) => {
  return app.client.chat.postEphemeral({
    channel,
    user: postedUser,
    text: "レビュー依頼確認",
    blocks: [
      {
        type: "section",
        text: {
          type: "mrkdwn",
          text: `*${nameMap[order[reviewerIndex]]}* へのレビュー依頼ですね。次のレビュワーを更新する場合はOKをクリック。`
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
            value: order[reviewerIndex + 1],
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
app.message(/<@U(\w+)>.*(レビュー|れびゅー|review)/si, async ({ message, context, say }) => {
  const idx = order.findIndex(id => {
    return message.text.includes(id)
  })
  await confirm(message.channel, context.userId, idx)
});
app.action("next-reviewer", async ({ payload, body, ack }) => {
  await ack()
  await setTopic(body.channel.id, payload.value)
});

// Bootstrap
module.exports.handler = async (event, context, callback) => {
  const handler = await awsLambdaReceiver.start();
  return handler(event, context, callback);
}
