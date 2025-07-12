import React, { useEffect, useMemo, useRef, useState } from "react";
import {
    DynamoDBClient,
    ScanCommand,
    PutItemCommand,
    DeleteItemCommand,
} from "@aws-sdk/client-dynamodb";
import { fromCognitoIdentityPool } from "@aws-sdk/credential-providers";
import axios from "axios";
import { Box } from "@mui/material";
import CircularProgress from "@mui/material/CircularProgress";
import Alert from "@mui/material/Alert";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { useTheme, ThemeProvider } from "@mui/material/styles";
import FileDownloadIcon from "@mui/icons-material/FileDownload";
import AccessTimeIcon from "@mui/icons-material/AccessTime";
import GroupWorkIcon from "@mui/icons-material/GroupWork";
import { AttendeeList } from "./components/AttendeeList";
import { AddAttendeeForm } from "./components/AddAttendeeForm";
import { StyledContainer } from "./components/StyledContainer";
import { AttendeeItem } from "./types/attendee";
import LogoutButton from "./components/LogoutButton";
import { useAuth0 } from "@auth0/auth0-react";
import SearchBar from "./components/SearchBar";
import NavigationMenu from "./components/NavigationMenu";
import ScrollToTopButton from "./components/ScrollToTopButton";
import { ConfigSettings } from "./main";

const App: React.FC = () => {
    const { isAuthenticated, getIdTokenClaims } = useAuth0();
    const [attendees, setAttendees] = useState<AttendeeItem[]>([]);
    const [searchTerm, setSearchTerm] = useState<string>("");
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);
    const [sortByTimestamp, setSortByTimestamp] = useState<boolean>(false);
    const dynamoDBRef = useRef<DynamoDBClient | null>(null);
    const theme = useTheme();

    // Utility function to format timestamp
    const formatTimestamp = (timestamp?: number): string => {
        if (!timestamp) return "Not submitted";
        return new Date(timestamp * 1000).toLocaleString();
    };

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
                    result.Items.map((item) => {
                        console.log(item);
                        return {
                            normalisedFullName:
                                item.normalisedFullName.S ?? "NA",
                            fullName: item.fullName.S ?? "",
                            responseCode: parseInt(item.responseCode.N!) as
                                | 0
                                | 1
                                | 2,
                            groupingId: item.groupingId.S ?? "NA",
                            dietary:
                                item.dietary.S ?? // @TODO EMPTY STRING CHECK PLSSS
                                "No specified dietary requirements",
                            submitted_timestamp: item.submitted_timestamp?.N 
                                ? parseInt(item.submitted_timestamp.N) 
                                : undefined,
                        };
                    })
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
                    responseCode: { N: attendee.responseCode.toString() },
                    groupingId: { S: attendee.groupingId },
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

    const [exporting, setExporting] = useState<boolean>(false);

    const handleExportToExcel = async () => {
        setExporting(true);
        try {
            const XLSX = await import("xlsx");
            const allAttendees = [...attendees];
            const workbookData = allAttendees.map((attendee) => ({
                "Full Name": attendee.fullName,
                "RSVP Status":
                    attendee.responseCode === 0
                        ? "No Response"
                        : attendee.responseCode === 1
                        ? "Attending"
                        : "Not Attending",
                "Group ID": attendee.groupingId,
                "Dietary Requirements": attendee.dietary,
                "Normalized Name": attendee.normalisedFullName,
                "Submitted Time": formatTimestamp(attendee.submitted_timestamp),
            }));

            const wb = XLSX.utils.book_new();

            // Sheet 1: All attendees
            const allSheet = XLSX.utils.json_to_sheet(workbookData);
            XLSX.utils.book_append_sheet(wb, allSheet, "All Attendees");

            // Sheet 2: Attending
            if (attending.length > 0) {
                const attendingData = attending.map((att) => ({
                    "Full Name": att.fullName,
                    "Group ID": att.groupingId,
                    "Dietary Requirements": att.dietary,
                    "Normalized Name": att.normalisedFullName,
                    "Submitted Time": formatTimestamp(att.submitted_timestamp),
                }));
                const attendingSheet = XLSX.utils.json_to_sheet(attendingData);
                XLSX.utils.book_append_sheet(wb, attendingSheet, "Attending");
            }

            // Sheet 3: Not Attending
            if (notAttending.length > 0) {
                const notAttendingData = notAttending.map((att) => ({
                    "Full Name": att.fullName,
                    "Group ID": att.groupingId,
                    "Normalized Name": att.normalisedFullName,
                    "Submitted Time": formatTimestamp(att.submitted_timestamp),
                }));
                const notAttendingSheet =
                    XLSX.utils.json_to_sheet(notAttendingData);
                XLSX.utils.book_append_sheet(
                    wb,
                    notAttendingSheet,
                    "Not Attending"
                );
            }

            // Sheet 4: Not Responded
            if (notResponded.length > 0) {
                const notRespondedData = notResponded.map((att) => ({
                    "Full Name": att.fullName,
                    "Group ID": att.groupingId,
                    "Normalized Name": att.normalisedFullName,
                }));
                const notRespondedSheet =
                    XLSX.utils.json_to_sheet(notRespondedData);
                XLSX.utils.book_append_sheet(
                    wb,
                    notRespondedSheet,
                    "Not Responded"
                );
            }

            const currentDate = new Date().toISOString().split("T")[0];
            XLSX.writeFile(wb, `Wedding-Attendees-${currentDate}.xlsx`);
        } catch (error) {
            console.error("Excel export failed:", error);
            setError(
                `Failed to export Excel: ${
                    error instanceof Error ? error.message : String(error)
                }`
            );
        } finally {
            setExporting(false);
        }
    };

    // Filter attendees based on search term and then sort by either groupingId or timestamp
    const filteredAttendees = useMemo(() => {
        let filtered = attendees;
        if (searchTerm.trim()) {
            const lowerSearchTerm = searchTerm.toLowerCase().trim();
            filtered = attendees.filter(
                (attendee) =>
                    attendee.fullName.toLowerCase().includes(lowerSearchTerm) ||
                    attendee.groupingId
                        .toLowerCase()
                        .includes(lowerSearchTerm) ||
                    attendee.normalisedFullName
                        .toLowerCase()
                        .includes(lowerSearchTerm) ||
                    (attendee.dietary &&
                        attendee.dietary
                            .toLowerCase()
                            .includes(lowerSearchTerm)) ||
                    (attendee.responseCode === 0 &&
                        "no response".includes(lowerSearchTerm)) ||
                    (attendee.responseCode === 1 &&
                        "attending".includes(lowerSearchTerm)) ||
                    (attendee.responseCode === 2 &&
                        "not attending".includes(lowerSearchTerm))
            );
        }

        if (sortByTimestamp) {
            // Sort by timestamp (most recent first), with undefined timestamps at the end
            return filtered.sort((a, b) => {
                // Handle undefined timestamps - put them at the end
                if (!a.submitted_timestamp && !b.submitted_timestamp) return 0;
                if (!a.submitted_timestamp) return 1;
                if (!b.submitted_timestamp) return -1;
                
                // Sort by timestamp descending (most recent first)
                return b.submitted_timestamp - a.submitted_timestamp;
            });
        } else {
            // Group by groupingId and sort by fullName (original behavior)
            const groupedAttendees: { [key: string]: AttendeeItem[] } = {};
            filtered.forEach((attendee) => {
                if (!groupedAttendees[attendee.groupingId]) {
                    groupedAttendees[attendee.groupingId] = [];
                }
                groupedAttendees[attendee.groupingId].push(attendee);
            });

            Object.keys(groupedAttendees).forEach((groupId) => {
                groupedAttendees[groupId].sort((a, b) =>
                    a.fullName.localeCompare(b.fullName)
                );
            });
            return Object.keys(groupedAttendees)
                .sort()
                .flatMap((groupId) => groupedAttendees[groupId]);
        }
    }, [searchTerm, attendees, sortByTimestamp]);

    const filterByResponseCode = (
        attendees: AttendeeItem[],
        responseCode: 0 | 1 | 2
    ) => attendees.filter((a) => a.responseCode === responseCode);

    const attending = useMemo(
        () => filterByResponseCode(filteredAttendees, 1),
        [filteredAttendees]
    );

    const notAttending = useMemo(
        () => filterByResponseCode(filteredAttendees, 2),
        [filteredAttendees]
    );

    const notResponded = useMemo(
        () => filterByResponseCode(filteredAttendees, 0),
        [filteredAttendees]
    );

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
                        if anything breaks, blame tim
                    </Box>
                </Typography>

                <SearchBar
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                />

                <Box sx={{ display: "flex", justifyContent: "center", mb: 4, gap: 2, flexWrap: "wrap" }}>
                    <Button
                        variant="contained"
                        color="primary"
                        startIcon={
                            exporting ? (
                                <CircularProgress size={16} color="inherit" />
                            ) : (
                                <FileDownloadIcon />
                            )
                        }
                        onClick={handleExportToExcel}
                        disabled={exporting}
                        sx={{ py: 1, px: 3 }}
                    >
                        {exporting ? "Exporting..." : "Download Responses"}
                    </Button>
                    
                    <Button
                        variant={sortByTimestamp ? "contained" : "outlined"}
                        color="secondary"
                        startIcon={sortByTimestamp ? <AccessTimeIcon /> : <GroupWorkIcon />}
                        onClick={() => setSortByTimestamp(!sortByTimestamp)}
                        sx={{ py: 1, px: 3 }}
                    >
                        {sortByTimestamp ? "Sorting by RSVP Time" : "Sorting by Group"}
                    </Button>
                    
                    <NavigationMenu 
                        notAttending={notAttending.length > 0} 
                        notResponded={notResponded.length > 0} 
                    />
                </Box>
                {attending.length > 0 && (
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
                            sortByTimestamp={sortByTimestamp}
                        />
                    </Box>
                )}

                {notAttending.length > 0 && (
                    <Box mb={6} id="not-attending-section">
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
                            sortByTimestamp={sortByTimestamp}
                        />
                    </Box>
                )}

                {notResponded.length > 0 && (
                    <Box mb={6} id="not-responded-section">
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
                            sortByTimestamp={sortByTimestamp}
                        />
                    </Box>
                )}
                {attending.length === 0 &&
                    notAttending.length === 0 &&
                    notResponded.length === 0 && (
                        <Box
                            sx={{
                                textAlign: "center",
                                py: 4,
                                // backgroundColor: "background.paper",
                                borderRadius: 1,
                                mb: 6,
                            }}
                        >
                            <Typography variant="h6" color="text.secondary">
                                No results 😪
                            </Typography>
                        </Box>
                    )}
                <Box id="add-attendee-section">
                    <AddAttendeeForm onAdd={updateOrAddAttendee} />
                </Box>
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
            <ScrollToTopButton />
        </>
    );
};

export default App;
