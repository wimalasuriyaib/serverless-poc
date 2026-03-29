# Building a Serverless POC with AWS Lambda, Serverless Framework, and Datadog APM

**Date:** March 29, 2026  
**Author:** GitHub Copilot (AI Assistant)  
**Tags:** AWS Lambda, Serverless Framework, Datadog, APM, Logging, CloudWatch

## Introduction

In today's cloud-native world, serverless architectures offer scalability and cost-efficiency, but observability is crucial for debugging and monitoring. This post walks through building a Proof of Concept (POC) using the Serverless Framework to deploy an AWS Lambda function, integrated with Datadog for Application Performance Monitoring (APM) and centralized logging. We'll cover setup, deployment, troubleshooting, and best practices to minimize costs.

By the end, you'll have a fully observable Lambda function that sends traces, metrics, and logs to Datadog while optimizing CloudWatch usage.

## Prerequisites

- **AWS Account**: With IAM permissions for Lambda, API Gateway, and CloudWatch.
- **Node.js**: Version 18+ installed.
- **Serverless Framework**: Install globally via `npm install -g serverless`.
- **Datadog Account**: Sign up at [datadoghq.com](https://www.datadoghq.com) (or your regional site, e.g., us5.datadoghq.com). Obtain an API key from Settings > API Keys.
- **Datadog Serverless Plugin**: We'll install it as part of the project.

## Step 1: Project Setup

Create a new directory and initialize the project:

```bash
mkdir my-serverless-datadog-poc
cd my-serverless-datadog-poc
npm init -y
npm install serverless-plugin-datadog datadog-lambda-js
```

## Step 2: Core Files

### serverless.yml

This is the heart of your Serverless deployment. It defines the Lambda function, Datadog integration, and CloudWatch settings.

```yaml
service: datadog-lambda-poc
frameworkVersion: "4"

plugins:
  - serverless-plugin-datadog

provider:
  name: aws
  runtime: nodejs20.x
  region: us-east-1
  environment:
    DD_ENV: dev
    DD_SERVICE: datadog-lambda-poc
    DD_VERSION: "0.1.0"
    DD_SITE: us5.datadoghq.com  # Adjust for your Datadog site (e.g., datadoghq.com for US1)
    DD_LOGS_INJECTION: "true"
    LOG_LEVEL: info

functions:
  hello:
    handler: handler.hello
    memorySize: 256
    timeout: 10
    events:
      - httpApi:
          path: /hello
          method: get
    logRetentionInDays: 1  # Best practice: Minimize CloudWatch costs

custom:
  datadog:
    addLayers: true
    addExtension: true  # Enables direct log shipping to Datadog
    flushMetricsToLogs: true
    apm:
      enabled: true
    site: us5.datadoghq.com
```

**Key Configurations:**
- **Datadog Plugin**: Adds layers and extensions for automatic instrumentation.
- **APM Enabled**: Captures traces for performance monitoring.
- **Log Retention**: Set to 1 day to reduce CloudWatch storage costs (Lambda always logs to CloudWatch, but we minimize retention).
- **Site**: Match your Datadog region (e.g., us5 for US5, datadoghq.eu for EU).

### handler.js

The Lambda function code, wrapped with Datadog for tracing.

```js
const { datadog } = require('datadog-lambda-js');

async function baseHandler(event) {
  console.log('Lambda invoked with event:', JSON.stringify(event));

  return {
    statusCode: 200,
    body: JSON.stringify({
      message: 'Hello from Datadog Lambda POC!',
      input: event,
    }),
  };
}

exports.hello = datadog(baseHandler, {
  service: 'datadog-lambda-poc',
  env: 'dev',
});
```

**Why Wrap with `datadog()`?** It injects tracing headers and sends spans to Datadog automatically.

### package.json

Dependencies and scripts for easy management.

```json
{
  "name": "datadog-lambda-poc",
  "version": "0.1.0",
  "description": "Serverless AWS Lambda POC with Datadog APM and logs",
  "main": "handler.js",
  "scripts": {
    "deploy": "sls deploy",
    "invoke": "sls invoke -f hello --log",
    "remove": "sls remove"
  },
  "dependencies": {
    "datadog-lambda-js": "^5.60.0"
  },
  "devDependencies": {
    "serverless-plugin-datadog": "^5.124.0"
  }
}
```

## Step 3: Deployment

Set your Datadog API key and deploy:

```bash
export DATADOG_API_KEY="your-api-key-here"
npx serverless deploy
```

- **Output**: You'll get an API Gateway endpoint (e.g., `https://abc123.execute-api.us-east-1.amazonaws.com/hello`).
- **What Happens**: Serverless creates the Lambda, API Gateway, and CloudWatch log group with 1-day retention.

## Step 4: Testing and Validation

Invoke the function:

```bash
npx serverless invoke -f hello --log
```

**Expected Output:**
- HTTP 200 response.
- Logs in CloudWatch (but retained only 1 day).
- Traces and logs in Datadog (via extension).

Test via HTTP:

```bash
curl https://your-endpoint.amazonaws.com/hello
```

**Datadog Dashboard:**
- **APM**: View traces at `https://app.us5.datadoghq.com/apm/service/datadog-lambda-poc`.
- **Logs**: Search in Logs Explorer with `service:datadog-lambda-poc`.
- **Metrics**: Enhanced Lambda metrics (invocations, duration, errors).

## Troubleshooting Common Issues

1. **404 Errors from Extension**:
   - Verify `DD_SITE` matches your Datadog region.
   - Confirm API key is valid (regenerate if needed).
   - Check for typos in environment variables.

2. **Logs Not in Datadog**:
   - Ensure `addExtension: true` for direct shipping.
   - If extension fails, fall back to Datadog Forwarder (deploy via CloudFormation and set `forwarder.arn` in `serverless.yml`).

3. **CloudWatch Costs**:
   - `logRetentionInDays: 1` is a best practice to auto-delete logs after 1 day.
   - Monitor via AWS Cost Explorer.

4. **Environment Variables**:
   - Use `export` in bash or `$env:` in PowerShell for `DATADOG_API_KEY`.

## Best Practices

- **Cost Optimization**: Always set `logRetentionInDays` to 1-7 days. Lambda logs to CloudWatch by default, but short retention minimizes storage fees.
- **Security**: Store API keys in environment variables or AWS Secrets Manager (not hardcoded).
- **Scalability**: Use Datadog's extension for direct log shipping to avoid CloudWatch subscription filters.
- **Monitoring**: Set up Datadog alerts for Lambda errors or high latency.
- **Versioning**: Tag deployments with `DD_VERSION` for trace correlation.

## Conclusion

This POC demonstrates a robust serverless setup with full observability. Serverless Framework simplifies deployment, while Datadog provides deep insights into performance and logs. By setting CloudWatch retention to 1 day, you balance debugging needs with cost control.

For production, consider adding error handling, custom metrics, and CI/CD pipelines. Explore Datadog's docs for advanced features like custom dashboards.

Happy coding! If you have questions, drop them in the comments. 🚀

**Resources:**
- [Serverless Framework Docs](https://www.serverless.com/framework/docs)
- [Datadog Lambda Integration](https://docs.datadoghq.com/serverless/aws_lambda)
- [AWS Lambda Best Practices](https://docs.aws.amazon.com/lambda/latest/dg/best-practices.html)