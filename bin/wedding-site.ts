#!/usr/bin/env node
import * as cdk from "aws-cdk-lib";
import { WeddingSiteStack } from "../lib/cdk/wedding-site-stack";

const app = new cdk.App();
new WeddingSiteStack(app, "WeddingSiteStack", {
    env: { region: "ap-southeast-2" },
});
