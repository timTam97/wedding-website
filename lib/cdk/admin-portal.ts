import {
    aws_s3,
    aws_s3_deployment,
    aws_cloudfront,
    aws_cloudfront_origins,
    Stack,
    Duration,
    RemovalPolicy,
    CfnOutput,
    aws_iam,
    aws_ssm,
    aws_dynamodb as ddb,
    aws_certificatemanager as acm,
    aws_route53 as r53,
} from "aws-cdk-lib";

import { IdentityPool } from "@aws-cdk/aws-cognito-identitypool-alpha";

export default function AdminPortal(
    stack: Stack,
    rsvpTable: ddb.TableV2,
    acmCert: acm.Certificate,
    domainName: string,
    hostedZone: r53.HostedZone
) {
    const auth0OidcProvider = new aws_iam.OpenIdConnectProvider(
        stack,
        "Auth0Provider",
        {
            url: "https://login." + domainName,
            clientIds: [
                aws_ssm.StringParameter.valueForStringParameter(
                    stack,
                    "AUTH0_CLIENT_ID"
                ),
            ],
        }
    );

    const idp = new IdentityPool(stack, "Auth0IdentityPool", {
        authenticationProviders: {
            openIdConnectProviders: [auth0OidcProvider],
        },
        identityPoolName: "auth0AdminSiteIdentityPool",
    });

    rsvpTable.grantReadWriteData(idp.authenticatedRole);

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
            aws_s3_deployment.Source.jsonData("settings.json", {
                identityPoolId: idp.identityPoolId,
                auth0Domain: "login." + domainName,
                tableName: rsvpTable.tableName,
                clientId: aws_ssm.StringParameter.valueForStringParameter(
                    stack,
                    "AUTH0_CLIENT_ID"
                ),
            }),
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
            httpVersion: aws_cloudfront.HttpVersion.HTTP2_AND_3,
            minimumProtocolVersion:
                aws_cloudfront.SecurityPolicyProtocol.TLS_V1_2_2021,
            domainNames: ["admin." + domainName],
            certificate: acmCert,
        }
    );
    const cnameRecord = new r53.CnameRecord(stack, "AdminPortalCnameRecord", {
        zone: hostedZone,
        recordName: "admin",
        domainName: distro.distributionDomainName,
    });

    new CfnOutput(stack, "AdminPortalDomainName", {
        value: distro.domainName,
    });
}
