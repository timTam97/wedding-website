import {
    Stack,
    RemovalPolicy,
    CfnOutput,
    aws_dynamodb as ddb,
    aws_apigatewayv2 as apig,
    aws_apigatewayv2_integrations as apig_int,
    aws_lambda,
    BundlingOptions,
} from "aws-cdk-lib";
import { DefaultLambdaOptions } from "./wedding-site-stack";

export default function RsvpApi(
    stack: Stack,
    lambdaOptions: DefaultLambdaOptions,
    bundlingOptions: BundlingOptions,
    domainName: string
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
        pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: true },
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

    const handleSubmitDataFunction = new aws_lambda.Function(
        stack,
        "HandleSubmitDataFunction",
        {
            ...lambdaOptions,
            code: new aws_lambda.AssetCode("lib/lambda/handle_submit_data", {
                bundling: bundlingOptions,
            }),
            environment: {
                TABLE_NAME: rsvpTable.tableName,
                POWERTOOLS_SERVICE_NAME: "handle-submit-data",
                POWERTOOLS_LOG_LEVEL: "info",
            },
            memorySize: 1024,
        }
    );
    rsvpTable.grantReadWriteData(handleSubmitDataFunction);

    const nameToGroupingSetIntegration = new apig_int.HttpLambdaIntegration(
        "nameToGroupingSetIntegration",
        nameToGroupingSetFunction
    );
    const handleSubmitDataIntegration = new apig_int.HttpLambdaIntegration(
        "handleSubmitDataIntegration",
        handleSubmitDataFunction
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
                allowOrigins: [
                    `https://${domainName}`,
                    "http://localhost:5173",
                ],
            },
        }
    );
    rsvpManagementPublicApi.addRoutes({
        integration: nameToGroupingSetIntegration,
        path: "/grouping",
        methods: [apig.HttpMethod.GET],
    });
    rsvpManagementPublicApi.addRoutes({
        integration: handleSubmitDataIntegration,
        path: "/submit",
        methods: [apig.HttpMethod.POST],
    });

    new CfnOutput(stack, "RsvpManagementPublicApiUrl", {
        value: rsvpManagementPublicApi.apiEndpoint,
    });

    return { rsvpApi: rsvpManagementPublicApi, rsvpTable: rsvpTable };
}
