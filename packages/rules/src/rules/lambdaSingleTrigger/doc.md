# Lambda: Functions Should Be Triggered By Only One Service

Each Lambda function should be triggered by a single AWS service (for example, only SQS queues, or only API Gateway).

Triggering a single Lambda function from multiple services (such as API Gateway and EventBridge) adds complexity to the handler to branch on multiple event payload formats, which increases the risk of bugs and hurts maintainability.

## Suggested Remediation

- Split the handler into separate Lambda functions, one per triggering service, sharing common business logic via a library or layer.
