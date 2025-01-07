import * as cdk from "aws-cdk-lib";
import { aws_s3 } from "aws-cdk-lib";
import { Construct } from "constructs";
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export class WeddingSiteStack extends cdk.Stack {
    constructor(scope: Construct, id: string, props?: cdk.StackProps) {
        super(scope, id, props);

        const publicSiteFrontendBucket = new aws_s3.Bucket(
            this,
            "ContentOwnerFrontendBucket",
            {
                enforceSSL: true,
                blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
                encryption: aws_s3.BucketEncryption.S3_MANAGED,
                removalPolicy: cdk.RemovalPolicy.DESTROY,
                autoDeleteObjects: true,
            }
        );
    }
}
