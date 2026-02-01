# AWS Sub-Account CDK

CDK stack for creating AWS sub-accounts using AWS Organizations.

## Prerequisites

1. **AWS Organizations**: Your AWS account must be set up as an organization management account
2. **AWS CLI**: Configured with credentials for the management account
3. **Node.js**: Version 18 or higher
4. **AWS CDK**: Installed globally (`npm install -g aws-cdk`)

## Installation

```bash
npm install
```

## Usage

### Deploy a new sub-account

```bash
# Using context parameters
cdk deploy -c accountEmail=newaccount@example.com -c accountName=MyNewAccount

# With an Organizational Unit (OU)
cdk deploy -c accountEmail=newaccount@example.com -c accountName=MyNewAccount -c ouId=ou-xxxx-xxxxxxxx
```

### Using environment variables

```bash
export ACCOUNT_EMAIL=newaccount@example.com
export ACCOUNT_NAME=MyNewAccount
export OU_ID=ou-xxxx-xxxxxxxx  # Optional

cdk deploy
```

## Stack Parameters

| Parameter | Description | Required |
|-----------|-------------|----------|
| `accountEmail` | Unique email address for the new account | Yes |
| `accountName` | Display name for the new account | Yes |
| `ouId` | Organizational Unit ID to place the account in | No |

## Outputs

After deployment, the stack outputs:

- **AccountId**: The AWS Account ID of the created sub-account
- **AccountEmail**: The email address of the sub-account
- **AccountName**: The name of the sub-account
- **AccountArn**: The ARN of the sub-account
- **AccountStatus**: The creation status

## Cross-Account Access

The created account will have an IAM role named `OrganizationAccountAccessRole` that allows the management account to assume access. To access the new account:

```bash
aws sts assume-role \
  --role-arn arn:aws:iam::NEW_ACCOUNT_ID:role/OrganizationAccountAccessRole \
  --role-session-name AdminSession
```

## Commands

- `npm run build` - Compile TypeScript
- `npm run synth` - Synthesize CloudFormation template
- `npm run deploy` - Deploy the stack
- `npm run diff` - Compare deployed stack with current state

## Important Notes

- Each AWS account requires a **unique email address**
- Account creation can take several minutes to complete
- The stack must be deployed from the **AWS Organizations management account**
- Deleting the stack will **not** delete the AWS account (accounts can only be closed manually)
