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

## RSVP API Reference (WIP)

### `/grouping`

Takes one person's full name, and returns all the people that they are grouped with
