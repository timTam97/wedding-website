import {
    aws_s3,
    aws_s3_deployment,
    aws_cloudfront,
    aws_cloudfront_origins,
    Stack,
    Duration,
    RemovalPolicy,
    CfnOutput,
    aws_apigatewayv2,
} from "aws-cdk-lib";

export default function PublicWebsite(
    stack: Stack,
    rsvpApi: aws_apigatewayv2.HttpApi
) {
    const publicSiteFrontendBucket = new aws_s3.Bucket(
        stack,
        "PublicWebsiteFrontendBucket",
        {
            enforceSSL: true,
            blockPublicAccess: aws_s3.BlockPublicAccess.BLOCK_ALL,
            encryption: aws_s3.BucketEncryption.S3_MANAGED,
            removalPolicy: RemovalPolicy.DESTROY,
            autoDeleteObjects: true,
        }
    );
    new aws_s3_deployment.BucketDeployment(stack, "PublicWebsiteDeployment", {
        sources: [
            aws_s3_deployment.Source.jsonData("settings.json", {
                rsvpApiUrl: rsvpApi.apiEndpoint,
            }),
            aws_s3_deployment.Source.asset("lib/frontend/public-site/dist"),
        ],
        destinationBucket: publicSiteFrontendBucket,
    });
    const distro = new aws_cloudfront.Distribution(
        stack,
        "PublicWebsiteDistribution",
        {
            defaultBehavior: {
                origin: aws_cloudfront_origins.S3BucketOrigin.withOriginAccessControl(
                    publicSiteFrontendBucket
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
            comment: "Distribution for public wedding website",
        }
    );
    new CfnOutput(stack, "PublicWebsiteDomainName", {
        value: distro.domainName,
    });
}
