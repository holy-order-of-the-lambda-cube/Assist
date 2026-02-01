import * as cdk from 'aws-cdk-lib';
import * as organizations from 'aws-cdk-lib/aws-organizations';
import { Construct } from 'constructs';

export interface AwsSubAccountStackProps extends cdk.StackProps {
  /**
   * Email address for the new AWS account.
   * Must be unique across all AWS accounts.
   */
  accountEmail: string;

  /**
   * Name for the new AWS account.
   */
  accountName: string;

  /**
   * Optional: The ID of the Organizational Unit (OU) to place the account in.
   * If not specified, the account will be placed in the organization root.
   */
  organizationalUnitId?: string;

  /**
   * Optional: IAM role name for cross-account access.
   * Defaults to 'OrganizationAccountAccessRole'.
   */
  roleName?: string;
}

export class AwsSubAccountStack extends cdk.Stack {
  /**
   * The created AWS account resource
   */
  public readonly account: organizations.CfnAccount;

  /**
   * The AWS account ID of the created account
   */
  public readonly accountId: string;

  constructor(scope: Construct, id: string, props: AwsSubAccountStackProps) {
    super(scope, id, props);

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(props.accountEmail)) {
      throw new Error(`Invalid email format: ${props.accountEmail}`);
    }

    // Create the AWS sub-account using AWS Organizations
    this.account = new organizations.CfnAccount(this, 'SubAccount', {
      accountName: props.accountName,
      email: props.accountEmail,

      // Optional: Specify the parent OU
      parentIds: props.organizationalUnitId ? [props.organizationalUnitId] : undefined,

      // IAM role for cross-account access from the management account
      roleName: props.roleName || 'OrganizationAccountAccessRole',
    });

    // Store the account ID
    this.accountId = this.account.attrAccountId;

    // Output the new account details
    new cdk.CfnOutput(this, 'AccountId', {
      value: this.account.attrAccountId,
      description: 'The AWS Account ID of the created sub-account',
      exportName: `${props.accountName}-AccountId`,
    });

    new cdk.CfnOutput(this, 'AccountEmail', {
      value: props.accountEmail,
      description: 'The email address of the created sub-account',
    });

    new cdk.CfnOutput(this, 'AccountName', {
      value: props.accountName,
      description: 'The name of the created sub-account',
    });

    new cdk.CfnOutput(this, 'AccountArn', {
      value: this.account.attrArn,
      description: 'The ARN of the created sub-account',
    });

    new cdk.CfnOutput(this, 'AccountStatus', {
      value: this.account.attrStatus,
      description: 'The status of the account creation',
    });

    // Add tags to the account
    cdk.Tags.of(this.account).add('ManagedBy', 'CDK');
    cdk.Tags.of(this.account).add('AccountName', props.accountName);
  }
}
