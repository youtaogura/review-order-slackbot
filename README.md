# Review Order Slack Bot

## Setup

```
npm install
```

## Local Development

```
npm install serverless -g

serverless offline --noPrependStageInUrl
```

If you want to integrate the app with your slack workspace, use `ngrok` to expose the endpoint and register it on the slack app configuration.

## Deployment

Before deployment, configure AWS credentials ( `aws configure` )

```
serverless deploy
```