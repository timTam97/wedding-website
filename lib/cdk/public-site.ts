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
    aws_certificatemanager as acm,
    aws_route53 as r53,
    aws_route53_targets as r53Targets,
} from "aws-cdk-lib";

export default function PublicWebsite(
    stack: Stack,
    rsvpApi: aws_apigatewayv2.HttpApi,
    acmCert: acm.Certificate,
    domainName: string,
    hostedZone: r53.HostedZone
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
            aws_s3_deployment.Source.asset("lib/frontend/wedding-website/dist"),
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
            httpVersion: aws_cloudfront.HttpVersion.HTTP2_AND_3,
            minimumProtocolVersion:
                aws_cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
            domainNames: [domainName, "www." + domainName],
            certificate: acmCert,
        }
    );
    const cnameRecord = new r53.ARecord(stack, "PublicWebsiteCnameRecord", {
        zone: hostedZone,
        target: r53.RecordTarget.fromAlias(
            new r53Targets.CloudFrontTarget(distro)
        ),
        ttl: Duration.seconds(10),
    });

    new CfnOutput(stack, "PublicWebsiteDomainName", {
        value: distro.domainName,
    });
}
