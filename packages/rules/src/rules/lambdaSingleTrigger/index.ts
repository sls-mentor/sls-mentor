import {
  fetchAllLambdaEventSourceMappings,
  fetchAllLambdaPolicies,
} from '@sls-mentor/aws-api';

import { Rule } from 'types';

const getServiceFromPrincipal = (
  principal: unknown,
): string[] => {
  if (typeof principal === 'object' && principal !== null && 'Service' in principal) {
    const service = (principal as { Service?: unknown }).Service;
    if (typeof service === 'string') {
      return [service];
    }
    if (Array.isArray(service)) {
      return service.filter((s): s is string => typeof s === 'string');
    }
  }
  return [];
};

const run: Rule['run'] = async resourceArns => {
  const lambdaPolicies = await fetchAllLambdaPolicies(resourceArns);
  const eventSourceMappings = await fetchAllLambdaEventSourceMappings(
    resourceArns,
  );

  const results = lambdaPolicies.map(({ arn, policy }) => {
    const services = new Set<string>();

    for (const statement of policy?.Statement ?? []) {
      for (const svc of getServiceFromPrincipal(statement.Principal)) {
        services.add(svc);
      }
    }

    const mapping = eventSourceMappings.find(({ arn: mappingArn }) =>
      mappingArn.is(arn),
    );
    for (const esm of mapping?.eventSourceMappings ?? []) {
      const eventSourceArn = esm.EventSourceArn;
      if (eventSourceArn) {
        const parts = eventSourceArn.split(':');
        if (parts.length >= 3 && parts[2]) {
          services.add(parts[2]);
        }
      }
    }

    return {
      arn,
      success: services.size <= 1,
    };
  });

  return { results };
};

export const lambdaSingleTrigger: Rule = {
  ruleName: 'Lambda: Functions Should Be Triggered By Only One Service',
  errorMessage:
    'The Lambda function is triggered by multiple AWS services',
  run,
  fileName: 'lambdaSingleTrigger',
  categories: ['Stability'],
  level: 4,
  service: 'Lambda',
  easyToFix: false,
  severity: 'medium',
};
