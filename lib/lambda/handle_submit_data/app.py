"""
Recieves RSVP data from the frontend and then saves the info
to DynamoDB
"""

import os
import boto3
import json
from botocore.client import Config
from aws_lambda_powertools import Tracer, Logger
from time import time

tracer = Tracer()
logger = Logger()

dynamodb = boto3.resource("dynamodb").Table(os.environ.get("TABLE_NAME"))


@tracer.capture_lambda_handler
@logger.inject_lambda_context(log_event=True)
def handler(event, _):

    rsvp_responses_raw = event.get("body")
    if not rsvp_responses_raw:
        return {
            "statusCode": 400,
            "body": json.dumps({"message": "Missing data"}),
        }

    rsvp_responses = json.loads(rsvp_responses_raw).get("members")
    if not rsvp_responses:
        return {
            "statusCode": 400,
            "body": json.dumps({"message": "Missing data"}),
        }

    with dynamodb.batch_writer() as batch:
        for rsvp_response in rsvp_responses:
            rsvp_response["submitted_timestamp"] = int(time())
            batch.put_item(Item=rsvp_response)

    return {
        "statusCode": 200,
        "body": json.dumps({"message": "yeah mate"}),
    }
