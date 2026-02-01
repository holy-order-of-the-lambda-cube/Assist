#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { AwsSubAccountStack } from '../lib/aws-subaccount-stack';

const app = new cdk.App();

// Get configuration from context or environment
const accountEmail = app.node.tryGetContext('accountEmail') || process.env.ACCOUNT_EMAIL;
const accountName = app.node.tryGetContext('accountName') || process.env.ACCOUNT_NAME;
const organizationalUnitId = app.node.tryGetContext('ouId') || process.env.OU_ID;

if (!accountEmail || !accountName) {
  console.error('Error: accountEmail and accountName are required.');
  console.error('Usage: cdk deploy -c accountEmail=email@example.com -c accountName=MyAccount');
  process.exit(1);
}

new AwsSubAccountStack(app, 'AwsSubAccountStack', {
  accountEmail,
  accountName,
  organizationalUnitId,
  env: {
    // Deploy to the management account where AWS Organizations is configured
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  description: `AWS Sub-Account: ${accountName}`,
});

app.synth();
