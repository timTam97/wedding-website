import * as cdk from "aws-cdk-lib";
import {
    aws_lambda,
    BundlingOptions,
    aws_certificatemanager as acm,
    aws_route53 as r53,
    aws_ssm as ssm,
} from "aws-cdk-lib";
import { Construct } from "constructs";
import PublicWebsite from "./public-site";
import AdminPortal from "./admin-portal";
import RsvpApi from "./rsvp-api";

export interface DefaultLambdaOptions {
    handler: string;
    runtime: aws_lambda.Runtime;
    architecture: aws_lambda.Architecture;
    tracing: aws_lambda.Tracing;
}

export class WeddingSiteStack extends cdk.Stack {
    constructor(
        scope: Construct,
        id: string,
        props: cdk.StackProps,
        acmCert: acm.Certificate,
        domainName: string,
        hostedZone: r53.HostedZone
    ) {
        super(scope, id, props);

        /**
         * Default properties that should be the same for all lambda functions
         */
        const defaultLambdaOptions: DefaultLambdaOptions = {
            handler: "app.handler",
            runtime: aws_lambda.Runtime.PYTHON_3_13,
            architecture: aws_lambda.Architecture.ARM_64,
            tracing: aws_lambda.Tracing.ACTIVE,
        };

        /**
         * Specifies how to bundle third party dependencies for a lambda function
         */
        const defaultPythonBundling: BundlingOptions = {
            image: aws_lambda.Runtime.PYTHON_3_13.bundlingImage,
            command: [
                "bash",
                "-c",
                "pip install -r requirements.txt -t /asset-output && cp -r . /asset-output",
            ],
        };

        const domainNameParameter = new ssm.StringParameter(
            this,
            "domainNameParameter",
            {
                parameterName: "DOMAIN_NAME",
                stringValue: domainName,
            }
        );

        // Deploy CF/S3 frontends
        const rsvpApi = RsvpApi(
            this,
            defaultLambdaOptions,
            defaultPythonBundling,
            domainName
        );
        PublicWebsite(
            this,
            rsvpApi.rsvpApi,
            acmCert,
            domainNameParameter.stringValue,
            hostedZone
        );
        AdminPortal(
            this,
            rsvpApi.rsvpTable,
            acmCert,
            domainNameParameter.stringValue,
            hostedZone
        );
    }
}
