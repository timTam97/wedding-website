# WeddingSite

This repository contains code for:

-   A wedding website to display details about the event, and allow invited guests to RSVP
-   An admin page to add guests and to view responses
-   Backend infrastructure on AWS to support these two websites

## Deploying

The admin page is integrated with Auth0. Create an Auth0 project, and then create 2 parameters in Parameter Store on AWS:

-   `AUTH0_DOMAIN`
    -   This your Auth0 application domain
-   `AUTH0_CLIENT_ID`
    -   This will be specific to the application you create on Auth0

Then, build the frontends:

-   In both `lib/frontend/wedding-website` and `lib/frontend/admin-portal`, run:
    -   `npm i`
    -   `npm run build`

Then, from the root directory run `cdk deploy`. You will need the CDK (`npm i -g aws-cdk`) and Docker installed.

## Code Layout

The codebase is organized into three main directories under `lib/`:

-   `cdk/` contains AWS CDK infrastructure code that defines:

    -   CloudFront distributions for both websites
    -   S3 buckets for static hosting
    -   API Gateway and Lambda functions
    -   DynamoDB tables for storing RSVP data
    -   Auth0 integration for the admin portal

-   `frontend/` contains two React applications:

    -   `wedding-website/`: The public-facing wedding website with RSVP functionality
    -   `admin-portal/`: The authenticated admin interface for managing guest lists (integrated with Auth0)

-   `lambda/` contains Python Lambda functions that power the RSVP API:
    -   `name_to_grouping_set/`: Handles guest lookups
    -   `handle_submit_data/`: Processes RSVP submissions

## RSVP API Reference

### `/grouping`

Takes one person's full name, and returns all the people that they are grouped with.

**Query Parameters:**

-   `normalisedFullName` (required): The normalized full name of the person to look up (ie. uppercase to lowercase, and remove all spaces and special characters)

**Responses:**

-   `200 Success`: Returns an object containing an array of people in the same group
-   `404 Not Found`: Returns an empty array if no matching person is found
-   `400 Bad Request`: Returns an error if normalisedFullName parameter is missing

### `/submit`

Handles submission of RSVP responses for one or more people.

**Request Body:**

-   `members`: Array of RSVP responses containing attendance and dietary information

**Response:**

-   `200 Success`: Confirms successful submission of RSVP data
-   `400 Bad Request`: Returns an error if request body is missing or invalid
