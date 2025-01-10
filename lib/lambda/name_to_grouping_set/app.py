"""
Given an individual's full name, returns the associated names
that that the individual is grouped with
"""

import os
import boto3
import json
from botocore.client import Config
from aws_lambda_powertools import Tracer, Logger

tracer = Tracer()
logger = Logger()


s3 = boto3.client(
    "s3",
    config=Config(signature_version="s3v4"),
    region_name=os.environ.get("AWS_REGION"),
)
dynamodb = boto3.resource("dynamodb").Table(os.environ.get("TABLE_NAME"))


@tracer.capture_lambda_handler
@logger.inject_lambda_context(log_event=True)
def handler(event, _):
    """
    Lambda handler
    """

    # logger.info(event)

    # Get the name from the event
    full_name = json.loads(event["body"])["fullName"]

    # Get the grouping set from DynamoDB
    response = dynamodb.get_item(Key={"fullName": full_name})

    # If the name is not found, return an empty list
    if "Item" not in response:
        return {
            "statusCode": 404,
            "body": [],
        }

    grouping_id = response["Item"]["groupingId"]

    # If the grouping set is empty, return an empty list
    # if grouping_set == []:
    #     return {
    #         "statusCode": 200,
    #         "body": [],
    #     }

    # Otherwise, return the grouping set
    return {
        "statusCode": 200,
        "body": grouping_id,
    }
