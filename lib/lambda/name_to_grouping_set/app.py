"""
Given an individual's full name, returns the associated names
that that the individual is grouped with
"""

import os
import boto3
import json
from botocore.client import Config
from aws_lambda_powertools import Tracer, Logger
from decimal import Decimal

tracer = Tracer()
logger = Logger()

dynamodb = boto3.resource("dynamodb").Table(os.environ.get("TABLE_NAME"))

class DecimalEncoder(json.JSONEncoder):
    def default(self, obj):
        if isinstance(obj, Decimal):
            return int(obj) if obj % 1 == 0 else float(obj)
        return super(DecimalEncoder, self).default(obj)


@tracer.capture_lambda_handler
@logger.inject_lambda_context(log_event=True)
def handler(event, _):
    # Get the name from the event
    normalised_full_name = event.get("queryStringParameters").get("normalisedFullName")

    if not normalised_full_name:
        return {
            "statusCode": 400,
            "body": json.dumps({"message": "Missing normalisedFullName"}),
        }

    response = dynamodb.get_item(Key={"normalisedFullName": normalised_full_name})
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
            "body": json.dumps({"people": [response["Item"]]}, cls=DecimalEncoder),
        }

    # Always >=2 items
    return {
        "statusCode": 200,
        "body": json.dumps({"people": res["Items"]}, cls=DecimalEncoder),
    }
