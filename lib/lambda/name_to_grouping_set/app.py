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
@logger.inject_lambda_context(log_event=False)
def handler(event, _):
    # Get the name from the event
    full_name = json.loads(event["body"])["fullName"]

    # TODO: slightly normalise items to enable fuzzy search
    # Jane Doe ==> jane doe
    # John O'Cairn ==> john ocairn
    # JoHn SMITH ==> john smith
    # (yes i know i should use hamming distances. anyway)

    response = dynamodb.get_item(Key={"fullName": full_name})
    if "Item" not in response:
        return {
            "statusCode": 404,
            "body": json.dumps([]),
        }

    # Query GSI for associated names
    grouping_id = response["Item"]["groupingId"]
    res = dynamodb.query(
        IndexName=os.environ.get("INDEX_NAME"),
        KeyConditionExpression="groupingId = :groupingId",
        ExpressionAttributeValues={":groupingId": grouping_id},
    )

    # This case means that the person is not part of a group
    # Always 1 item
    if "Items" not in res:
        return {
            "statusCode": 200,
            "body": json.dumps({"people": [response["Item"]]}),
        }

    # Always >=2 items
    return {
        "statusCode": 200,
        "body": json.dumps({"people": res["Items"]}),
    }
