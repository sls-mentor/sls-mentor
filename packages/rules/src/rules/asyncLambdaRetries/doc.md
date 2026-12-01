# Lambda: Async Functions Should Have > 0 Retries

Asynchronous Lambda invocations (such as those triggered by S3, SNS, or EventBridge) should have at least one retry attempt configured (`MaximumRetryAttempts > 0`).

By default, AWS Lambda retries asynchronous invocations twice (`MaximumRetryAttempts = 2`). Setting `MaximumRetryAttempts` to `0` disables automatic retries, which can lead to lost events on transient failures.

## Suggested Remediation

- Remove `MaximumRetryAttempts: 0` from the function's `EventInvokeConfig` to use the default of 2 retries, or set `MaximumRetryAttempts` to `1` or `2`.
