# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a wedding website application with two main frontends (public website and admin portal) and a serverless backend, all deployed to AWS using CDK. The project consists of:

- **Public wedding website**: React SPA with RSVP functionality
- **Admin portal**: React SPA with Auth0 authentication for managing guest lists and RSVPs
- **RSVP API**: API Gateway + Lambda + DynamoDB backend for RSVP management
- **Infrastructure**: AWS CDK for deploying all resources

## Build and Deployment Commands

### Frontend Development
```bash
# Admin portal local development
cd lib/frontend/admin-portal
npm ci
npm run dev  # Runs on http://localhost:5173

# Public website local development
cd lib/frontend/wedding-website
npm ci
npm run dev  # Runs on http://localhost:5173
```

### Building and Deployment
```bash
# Build all frontends (admin portal + wedding website)
npm run build-all

# Build CDK TypeScript
npm run build

# Watch mode for CDK changes
npm run watch

# Deploy to AWS
npm run build-and-deploy  # Builds frontends and deploys all stacks

# Preview changes
npm run build-and-diff  # Shows what will change
```

### Testing
```bash
# Run CDK tests
npm test

# Lint frontend code
cd lib/frontend/admin-portal && npm run lint
cd lib/frontend/wedding-website && npm run lint
```

### CDK Operations
```bash
# Deploy specific stack
npm run cdk deploy WeddingSiteStack

# Deploy all stacks
npm run cdk deploy --all

# Synthesize CloudFormation templates
npm run cdk synth

# Destroy stacks
npm run cdk destroy --all
```

## Architecture

### Stack Structure

The application uses two CDK stacks deployed to different AWS regions:

1. **CloudfrontCertStack** (us-east-1): Creates ACM certificate for CloudFront distributions with DNS validation
2. **WeddingSiteStack** (ap-southeast-2): Main application stack containing all other resources

Cross-region references are enabled between stacks to share the certificate.

### Infrastructure Components

**RsvpApi** (`lib/cdk/rsvp-api.ts`):
- DynamoDB table with partition key `normalisedFullName` and GSI on `groupingId`
- Two Lambda functions (Python 3.13, ARM64):
  - `name_to_grouping_set`: Queries DynamoDB to retrieve people grouped together
  - `handle_submit_data`: Processes RSVP submissions
- HTTP API Gateway with CORS enabled for public website and localhost

**PublicWebsite** (`lib/cdk/public-site.ts`):
- S3 bucket for static hosting
- CloudFront distribution with custom domain and ACM certificate
- Deploys built React app from `lib/frontend/wedding-website/dist`
- Injects `settings.json` with RSVP API endpoint URL

**AdminPortal** (`lib/cdk/admin-portal.ts`):
- S3 bucket for static hosting
- CloudFront distribution on `admin.{domain}` subdomain
- Auth0 OIDC provider integration
- Cognito Identity Pool for AWS credentials
- Grants authenticated users read/write access to DynamoDB table
- Injects `settings.json` with Auth0 config and DynamoDB details
- Deploys built React app from `lib/frontend/admin-portal/dist`

### Frontend Architecture

Both frontends are Vite-based React applications using TypeScript:

**Public Website** (`lib/frontend/wedding-website/`):
- Single-page React app with RSVP form
- Uses Motion library for animations
- Fetches guest groupings and submits RSVPs via API Gateway
- Reads configuration from `/settings.json` (injected at deployment)

**Admin Portal** (`lib/frontend/admin-portal/`):
- Material-UI (MUI) based admin interface
- Auth0 authentication with `@auth0/auth0-react`
- Direct DynamoDB access using AWS SDK with Cognito Identity Pool credentials
- Excel export functionality using SheetJS (`xlsx`)
- Reads configuration from `/settings.json` (injected at deployment)

### Lambda Functions

All Lambda functions use:
- Python 3.13 runtime
- ARM64 architecture
- AWS Lambda Powertools for logging and tracing
- Dependencies bundled from `requirements.txt` in each function directory

**name_to_grouping_set** (`lib/lambda/name_to_grouping_set/`):
- Takes `normalisedFullName` query parameter
- Returns all people in the same family grouping
- Queries DynamoDB table and GSI

**handle_submit_data** (`lib/lambda/handle_submit_data/`):
- Takes RSVP submission data in request body
- Updates DynamoDB with RSVP responses

### Configuration Management

The build process removes `settings.json` from frontend dist folders after building (see `"build"` scripts in package.json) because settings are injected by CDK at deployment time with environment-specific values:

- Public website: receives `rsvpApiUrl`
- Admin portal: receives `identityPoolId`, `auth0Domain`, `tableName`, `clientId`

### SSM Parameters

The following SSM parameters must be created before deployment:
- `WEBSITE_DOMAIN_NAME`: The root domain for the wedding website
- `AUTH0_CLIENT_ID`: Auth0 application client ID for admin portal

## DynamoDB Schema

The RSVP table uses the following structure:
- **Partition Key**: `normalisedFullName` (STRING) - Normalized full name (lowercase, no spaces/special chars)
- **GSI**: `familyGroupingIdIndex` on `groupingId` (STRING) - Groups people together (e.g., families)
- Additional attributes store RSVP status, dietary requirements, etc.

## RSVP API Endpoints

### GET /grouping
Query parameter: `normalisedFullName` (required)
Returns: Array of people in the same grouping

### POST /submit
Body: RSVP data with `members` array
Returns: Success confirmation

See README.md for complete API documentation.

## Frontend Development Notes

- Both frontends use Vite for development and building
- Local dev servers expect settings.json in `public/` directories (not committed to Git)
- For local development, manually create `lib/frontend/*/public/settings.json` with appropriate config
- Admin portal requires Auth0 configuration for authentication to work locally
- Public website CORS is configured to allow `http://localhost:5173`

## Testing

CDK tests are located in `test/` and use Jest with ts-jest for TypeScript support. Run tests with `npm test`.
