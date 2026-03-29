# Datadog Lambda POC (Serverless Framework)

## Overview

Proof of concept with AWS Lambda, Serverless Framework, and Datadog (APM + logs).

## Setup

1. Install dependencies:

```bash
cd c:\Users\DELL\Documents\PoC\my-serverless-poc
npm install
npm install -g serverless
```

2. Set AWS and Datadog environment variables:

PowerShell:
```powershell
$env:AWS_ACCESS_KEY_ID = '<your-aws-key>'
$env:AWS_SECRET_ACCESS_KEY = '<your-aws-secret>'
$env:AWS_REGION = 'us-east-1'
$env:DATADOG_API_KEY = '<your-datadog-api-key>'
```

3. Deploy:

```bash
npx serverless deploy
```

4. Test locally via invocation:

```bash
npx serverless invoke -f hello --log
```

## Datadog Notes

- Use Datadog Forwarder (https://docs.datadoghq.com/integrations/amazon_lambda/?tab=python)
- Make sure `custom.datadog.forwarder.arn` matches the deployed forwarder ARN.
- Validate APM in Datadog UI under Services and logs under Log Explorer.
