import * as cdk from "aws-cdk-lib";
import { Construct } from "constructs";
import PublicWebsite from "./public-site";
import AdminPortal from "./admin-portal";

export class WeddingSiteStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        // Deploy CF/S3 frontends
        PublicWebsite(this);
        AdminPortal(this);
    }
}
