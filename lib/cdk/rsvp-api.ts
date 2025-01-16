import {
    aws_s3,
    aws_s3_deployment,
    aws_cloudfront,
    aws_cloudfront_origins,
    aws_dynamodb as ddb,
    Stack,
    Duration,
    RemovalPolicy,
    CfnOutput,
    aws_apigatewayv2 as apig,
    aws_apigatewayv2_authorizers as apig_auth,
    aws_apigatewayv2_integrations as apig_int,
    aws_lambda,
    BundlingOptions,
} from "aws-cdk-lib";
import { DefaultLambdaOptions } from "./wedding-site-stack";

export default function RsvpApi(
    stack: Stack,
    lambdaOptions: DefaultLambdaOptions,
    bundlingOptions: BundlingOptions
): { rsvpApi: apig.HttpApi; rsvpTable: ddb.TableV2 } {
    // DynamoDB table for storing attendees, and RSVP responses
    const rsvpTable = new ddb.TableV2(stack, "RsvpTable", {
        partitionKey: {
            name: "normalisedFullName",
            type: ddb.AttributeType.STRING,
        },
        globalSecondaryIndexes: [
            {
                indexName: "familyGroupingIdIndex",
                partitionKey: {
                    name: "groupingId",
                    type: ddb.AttributeType.STRING,
                },
            },
        ],
        billing: ddb.Billing.onDemand(),
        pointInTimeRecovery: true,
        removalPolicy: RemovalPolicy.DESTROY,
    });

    const nameToGroupingSetFunction = new aws_lambda.Function(
        stack,
        "NameToGroupingSetFunction",
        {
            ...lambdaOptions,
            code: new aws_lambda.AssetCode("lib/lambda/name_to_grouping_set", {
                bundling: bundlingOptions,
            }),
            environment: {
                TABLE_NAME: rsvpTable.tableName,
                POWERTOOLS_SERVICE_NAME: "name-to-grouping-set",
                POWERTOOLS_LOG_LEVEL: "info",
                INDEX_NAME: "familyGroupingIdIndex",
            },
            memorySize: 1024,
        }
    );
    rsvpTable.grantReadWriteData(nameToGroupingSetFunction);

    const nameToGroupingSetIntegration = new apig_int.HttpLambdaIntegration(
        "nameToGroupingSetIntegration",
        nameToGroupingSetFunction
    );

    const rsvpManagementPublicApi = new apig.HttpApi(
        stack,
        "RsvpManagementPublicApi",
        {
            corsPreflight: {
                allowHeaders: ["*"],
                allowMethods: [
                    apig.CorsHttpMethod.GET,
                    apig.CorsHttpMethod.POST,
                ],
                allowOrigins: ["*"],
            },
        }
    );
    rsvpManagementPublicApi.addRoutes({
        integration: nameToGroupingSetIntegration,
        path: "/grouping",
        methods: [apig.HttpMethod.GET],
    });

    new CfnOutput(stack, "RsvpManagementPublicApiUrl", {
        value: rsvpManagementPublicApi.apiEndpoint,
    });

    return { rsvpApi: rsvpManagementPublicApi, rsvpTable: rsvpTable };
}
