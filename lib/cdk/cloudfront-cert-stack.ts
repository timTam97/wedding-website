import { Construct } from "constructs";
import {
    aws_certificatemanager as acm,
    aws_route53 as r53,
    aws_ssm,
    Stack,
    StackProps,
} from "aws-cdk-lib";

export class CloudFrontCertStack extends Stack {
    constructor(scope: Construct, id: string, props?: StackProps) {
        super(scope, id, props);
    }

    domainName = aws_ssm.StringParameter.valueForStringParameter(
        this,
        "WEBSITE_DOMAIN_NAME"
    );

    cert = new acm.Certificate(this, "cert", {
        domainName: this.domainName,
        subjectAlternativeNames: ["*." + this.domainName],
        validation: acm.CertificateValidation.fromDns(),
    });

    hostedZone = new r53.HostedZone(this, "e2domainHostedZone", {
        zoneName: this.domainName,
    });
}
