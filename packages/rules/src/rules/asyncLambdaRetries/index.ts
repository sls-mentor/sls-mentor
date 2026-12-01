import {
  fetchAllAsyncLambdasArns,
  fetchAllLambdaInvokeEventConfigs,
} from '@sls-mentor/aws-api';

import { Rule } from 'types';

const run: Rule['run'] = async resourceArns => {
  const asyncLambdasArns = await fetchAllAsyncLambdasArns(resourceArns);

  const invokeConfigs = await fetchAllLambdaInvokeEventConfigs(
    asyncLambdasArns,
  );

  const results = invokeConfigs.map(({ arn, config }) => {
    const maximumRetryAttempts = config?.MaximumRetryAttempts;

    return {
      arn,
      success:
        maximumRetryAttempts === undefined || maximumRetryAttempts > 0,
    };
  });

  return { results };
};

export const asyncLambdaRetries: Rule = {
  ruleName: 'Lambda: Async Functions Should Have > 0 Retries',
  errorMessage:
    'The function is asynchronous and has MaximumRetryAttempts set to 0',
  run,
  fileName: 'asyncLambdaRetries',
  categories: ['Stability'],
  level: 5,
  service: 'Lambda',
  easyToFix: true,
  severity: 'medium',
};
