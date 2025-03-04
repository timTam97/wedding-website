import React, { useEffect, useRef, useState } from "react";
import {
    DynamoDBClient,
    ScanCommand,
    PutItemCommand,
    DeleteItemCommand,
} from "@aws-sdk/client-dynamodb";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";
import axios from "axios";
import { Box, CircularProgress, Alert, Typography } from "@mui/material";
import { AttendeeList } from "./components/AttendeeList";
import { AddAttendeeForm } from "./components/AddAttendeeForm";
import { StyledContainer } from "./components/StyledContainer";
import { AttendeeItem } from "./types/attendee";
import LogoutButton from "./components/LogoutButton";
import { useAuth0 } from "@auth0/auth0-react";
import { ConfigSettings } from "./main";

const App: React.FC = () => {
    const { isAuthenticated, getIdTokenClaims } = useAuth0();
    const [attendees, setAttendees] = useState<AttendeeItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const dynamoDBRef = useRef<DynamoDBClient | null>(null);

    useEffect(() => {
        const initializeDynamoDB = async () => {
            await axios
                .get(`${window.location.origin}/settings.json`)
                .then((response) => {
                    const res = response.data as ConfigSettings;
                    sessionStorage.setItem(
                        "identityPoolId",
                        res.identityPoolId
                    );
                    sessionStorage.setItem("auth0Domain", res.auth0Domain);
                    sessionStorage.setItem("tableName", res.tableName);
                    return res;
                });
            try {
                const idTokenPre = await getIdTokenClaims();
                const id = idTokenPre?.__raw;
                const domain = idTokenPre?.iss
                    ?.replace("https://", "")
                    .replace(/\/$/, "");

                if (id && domain) {
                    const credentialProvider = fromCognitoIdentityPool({
                        identityPoolId:
                            sessionStorage.getItem("identityPoolId")!,
                        clientConfig: { region: "ap-southeast-2" },
                        logins: {
                            [domain]: id,
                        },
                    });

                    dynamoDBRef.current = new DynamoDBClient({
                        region: "ap-southeast-2",
                        credentials: credentialProvider,
                    });
                    await fetchAttendees();
                }
            } catch (error: any) {
                setError(
                    "Failed to initialize DynamoDB client: " + error.message
                );
                setLoading(false);
            }
        };

        initializeDynamoDB();
    }, [isAuthenticated]);

    const fetchAttendees = async (): Promise<void> => {
        if (!dynamoDBRef.current) {
            setError("DynamoDB client not initialized");
            return;
        }
        try {
            const params = {
                TableName: sessionStorage.getItem("tableName")!,
            };
            const result = await dynamoDBRef.current.send(
                new ScanCommand(params)
            );
            if (result.Items) {
                setAttendees(
                    result.Items.map((item) => ({
                        normalisedFullName: item.normalisedFullName.S ?? "NA",
                        fullName: item.fullName.S ?? "",
                        isAttending: item.isAttending.BOOL ?? false,
                        groupingId: item.groupingId.S ?? "NA",
                        hasInitiallyResponded:
                            item.hasInitiallyResponded.BOOL ?? false,
                        dietary:
                            item.dietary.S ?? // @TODO EMPTY STRING CHECK PLSSS
                            "No specified dietary requirements",
                    }))
                );
            }
            setLoading(false);
        } catch (err) {
            setError("Failed to fetch attendees");
            setLoading(false);
            console.error("Error fetching attendees:", err);
        }
    };

    const updateOrAddAttendee = async (
        attendee: AttendeeItem
    ): Promise<void> => {
        if (!dynamoDBRef.current) {
            setError("DynamoDB client not initialized");
            return;
        }
        try {
            await deleteAttendee(attendee.normalisedFullName);
            const params = {
                TableName: sessionStorage.getItem("tableName")!,
                Item: {
                    fullName: { S: attendee.fullName },
                    // When you update this regex, update it in the public site as well (in RSVPSection.tsx)
                    // It is VERY important that these are kept in sync
                    normalisedFullName: {
                        S: attendee.fullName
                            .toLowerCase()
                            .replace(/[^a-z0-9]/g, ""),
                    },
                    isAttending: { BOOL: attendee.isAttending },
                    groupingId: { S: attendee.groupingId },
                    hasInitiallyResponded: {
                        BOOL: attendee.isAttending
                            ? true
                            : attendee.hasInitiallyResponded,
                    },
                    dietary: { S: attendee.dietary },
                },
            };
            const res = await dynamoDBRef.current.send(
                new PutItemCommand(params)
            );
            await fetchAttendees();
        } catch (err) {
            setError("Failed to update attendee");
            console.error("Error updating attendee:", err);
        }
    };

    const deleteAttendee = async (
        normalisedFullName: string
    ): Promise<void> => {
        if (!dynamoDBRef.current) {
            setError("DynamoDB client not initialized");
            return;
        }
        try {
            const params = {
                TableName: sessionStorage.getItem("tableName")!,
                Key: { normalisedFullName: { S: normalisedFullName } },
            };
            await dynamoDBRef.current.send(new DeleteItemCommand(params));
            await fetchAttendees();
        } catch (err) {
            setError("Failed to delete attendee");
            console.error("Error deleting attendee:", err);
        }
    };

    if (loading)
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    if (error)
        return (
            <StyledContainer>
                <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                </Alert>
            </StyledContainer>
        );

    const attending = attendees.filter((a) => a.isAttending);
    const notAttending = attendees.filter(
        (a) => !a.isAttending && a.hasInitiallyResponded
    );
    const notResponded = attendees.filter(
        (a) => !a.hasInitiallyResponded && !a.isAttending
    );

    return (
        <>
            <br />
            <StyledContainer maxWidth="xl">
                <Typography
                    variant="h2"
                    component="h1"
                    align="center"
                    gutterBottom
                    color="primary"
                    sx={{
                        fontWeight: "bold",
                        mb: 6,
                        position: "relative",
                        "&::after": {
                            content: '""',
                            position: "absolute",
                            bottom: "-16px",
                            left: "50%",
                            transform: "translateX(-50%)",
                            width: "100px",
                            height: "4px",
                            backgroundColor: "primary.main",
                            borderRadius: "2px",
                        },
                    }}
                >
                    Attendee Management (Admin Page)
                    <Box
                        component="span"
                        sx={{
                            display: "block",
                            fontSize: "1rem",
                            fontFamily: '"Roboto", sans-serif',
                            fontWeight: 400,
                            color: "text.secondary",
                            mt: 1,
                        }}
                    >
                        if anything breaks, blame tim. <br /> also, talk to tim
                        if you want a CSV/Excel export of all this info.
                    </Box>
                </Typography>
                <Box mb={6}>
                    <Typography
                        variant="h4"
                        component="h2"
                        color="primary"
                        gutterBottom
                        className="section-title"
                    >
                        Attending ({attending.length})
                    </Typography>
                    <AttendeeList
                        attendees={attending}
                        onUpdate={updateOrAddAttendee}
                        onDelete={deleteAttendee}
                    />
                </Box>
                <Box mb={6}>
                    <Typography
                        variant="h4"
                        component="h2"
                        color="primary"
                        gutterBottom
                        className="section-title"
                    >
                        Not Attending ({notAttending.length})
                    </Typography>
                    <AttendeeList
                        attendees={notAttending}
                        onUpdate={updateOrAddAttendee}
                        onDelete={deleteAttendee}
                    />
                </Box>
                <Box mb={6}>
                    <Typography
                        variant="h4"
                        component="h2"
                        color="primary"
                        gutterBottom
                        className="section-title"
                    >
                        Not Responded ({notResponded.length})
                    </Typography>
                    <AttendeeList
                        attendees={notResponded}
                        onUpdate={updateOrAddAttendee}
                        onDelete={deleteAttendee}
                    />
                </Box>
                <AddAttendeeForm onAdd={updateOrAddAttendee} />
                <Box
                    sx={{
                        display: "flex",
                        justifyContent: "center",
                        mt: 4,
                        mb: 3,
                        bottom: 20,
                    }}
                >
                    <LogoutButton />
                </Box>
            </StyledContainer>
        </>
    );
};

export default App;
