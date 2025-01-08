import {
    aws_s3,
    aws_s3_deployment,
    aws_cloudfront,
    aws_cloudfront_origins,
    Stack,
    Duration,
    RemovalPolicy,
    CfnOutput,
} from "aws-cdk-lib";

export default function AdminPortal(stack: Stack) {
    const adminPortalFrontendBucket = new aws_s3.Bucket(
        stack,
        "AdminPortalFrontendBucket",
        {
            enforceSSL: true,
            blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
            encryption: aws_s3.BucketEncryption.S3_MANAGED,
            removalPolicy: RemovalPolicy.DESTROY,
            autoDeleteObjects: true,
        }
    );
    new aws_s3_deployment.BucketDeployment(stack, "AdminPortalDeployment", {
        sources: [
            aws_s3_deployment.Source.asset("lib/frontend/admin-portal/dist"),
        ],
        destinationBucket: adminPortalFrontendBucket,
    });
    const distro = new aws_cloudfront.Distribution(
        stack,
        "AdminPortalDistribution",
        {
            defaultBehavior: {
                origin: aws_cloudfront_origins.S3BucketOrigin.withOriginAccessControl(
                    adminPortalFrontendBucket
                ),
                viewerProtocolPolicy:
                    aws_cloudfront.ViewerProtocolPolicy.REDIRECT_TO_HTTPS,
            },
            errorResponses: [
                {
                    httpStatus: 404,
                    responseHttpStatus: 200,
                    responsePagePath: "/index.html",
                    ttl: Duration.seconds(10),
                },
            ],
            defaultRootObject: "index.html",
            comment: "Distribution for admin portal",
        }
    );
    new CfnOutput(stack, "AdminPortalDomainName", {
        value: distro.domainName,
    });
}
