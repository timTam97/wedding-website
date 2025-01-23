#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { WeddingSiteStack } from "../lib/cdk/wedding-site-stack";
import { CloudFrontCertStack } from "../lib/cdk/cloudfront-cert-stack";

const app = new cdk.App();

const CertStack = new CloudFrontCertStack(app, "CloudfrontCertStack", {
    env: { region: "us-east-1" },
    crossRegionReferences: true,
});

new WeddingSiteStack(
    app,
    "WeddingSiteStack",
    {
        env: { region: "ap-southeast-2" },
        crossRegionReferences: true,
    },
    CertStack.cert,
    CertStack.domainName,
    CertStack.hostedZone
);
