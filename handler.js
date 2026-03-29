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
