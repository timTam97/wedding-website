import React, { useEffect, useState } from "react";
import {
    DynamoDBClient,
    ScanCommand,
    PutItemCommand,
    DeleteItemCommand,
} from "@aws-sdk/client-dynamodb";
import { LoadingButton } from "@mui/lab";
import { styled, Theme } from "@mui/material/styles";
import {
    Container,
    Paper,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Button,
    TextField,
    Checkbox,
    FormControlLabel,
    Box,
    CircularProgress,
    Alert,
    Card,
    CardContent,
    IconButton,
    Fade,
    Grow,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Tooltip,
    useMediaQuery,
    useTheme,
} from "@mui/material";
import {
    Edit as EditIcon,
    Delete as DeleteIcon,
    Save as SaveIcon,
    Cancel as CancelIcon,
    HelpOutlineOutlined as HelpIcon,
    Check as CheckIcon,
    Clear as ClearIcon,
    InfoOutlined as InfoOutlinedIcon,
} from "@mui/icons-material";
// import HelpOutlineOutlinedIcon, CheckIcon from "@mui/icons-material/HelpOutlineOutlined";
import { FloatingIcons } from "./components/decorative/WeddingIcons";

interface AttendeeItem {
    normalisedFullName: string;
    fullName: string;
    groupingId: string;
    hasInitiallyResponded: boolean;
    isAttending: boolean;
    dietary: string;
}

const BackgroundGradient = styled("div")({
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: "linear-gradient(135deg, #f6f8fa 0%, #eef2f5 100%)",
    zIndex: -2,
});

const App: React.FC = () => {
    const [attendees, setAttendees] = useState<AttendeeItem[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<string | null>(null);

    const dynamoDB = new DynamoDBClient({
        region: import.meta.env.VITE_APP_AWS_REGION || "ap-southeast-2",
        credentials: {
            accessKeyId: import.meta.env.VITE_APP_AWS_ACCESS_KEY_ID!,
            secretAccessKey: import.meta.env.VITE_APP_AWS_SECRET_ACCESS_KEY!,
        },
    });

    const TABLE_NAME = import.meta.env.VITE_APP_TABLE_NAME!;

    useEffect(() => {
        fetchAttendees();
    }, []);

    const fetchAttendees = async (): Promise<void> => {
        try {
            const params = {
                TableName: TABLE_NAME,
            };
            const result = await dynamoDB.send(new ScanCommand(params));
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
                            item.dietary.S ??
                            "No specified dietary requirements",
                    }))
                );
            }
            console.log(result);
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
        try {
            const params = {
                TableName: TABLE_NAME,
                Item: {
                    fullName: { S: attendee.fullName },
                    normalisedFullName: { S: attendee.normalisedFullName },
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
            const res = await dynamoDB.send(new PutItemCommand(params));
            await fetchAttendees();
        } catch (err) {
            setError("Failed to update attendee");
            console.error("Error updating attendee:", err);
        }
    };

    const deleteAttendee = async (
        normalisedFullName: string
    ): Promise<void> => {
        try {
            const params = {
                TableName: TABLE_NAME,
                Key: { normalisedFullName: { S: normalisedFullName } },
            };
            await dynamoDB.send(new DeleteItemCommand(params));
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
            <Container>
                <Alert severity="error" sx={{ mt: 2 }}>
                    {error}
                </Alert>
            </Container>
        );

    const attending = attendees.filter((a) => a.isAttending);
    const notAttending = attendees.filter(
        (a) => !a.isAttending && a.hasInitiallyResponded
    );
    const notResponded = attendees.filter(
        (a) => !a.hasInitiallyResponded && !a.isAttending
    );

    const StyledContainer = styled(Container)(
        ({ theme }: { theme: Theme }) => ({
            minHeight: "100vh",
            paddingBottom: theme.spacing(8),
            // "& .MuiPaper-root": {
            //     // "&:hover": {
            //     //     transform: "translateY(-2px)",
            //     // },
            // },
            "& .section-title": {
                position: "relative",
                "&::after": {
                    content: '""',
                    position: "absolute",
                    bottom: "-8px",
                    left: "0",
                    width: "60px",
                    height: "4px",
                    backgroundColor: theme.palette.primary.main,
                    borderRadius: "2px",
                },
            },
        })
    );

    return (
        <>
            {/* <BackgroundGradient /> */}
            {/* <BackgroundPattern /> */}
            {/* <FloatingIcons /> */}
            <StyledContainer maxWidth="xl">
                {/* <Fade in timeout={800}> */}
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
                        if anything breaks, idk
                    </Box>
                </Typography>
                {/* </Fade> */}

                {/* <Grow in timeout={1000}> */}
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
                {/* </Grow> */}

                {/* <Grow in timeout={1200}> */}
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
                {/* </Grow> */}

                {/* <Grow in timeout={1400}> */}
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
                {/* </Grow> */}

                <AddAttendeeForm onAdd={updateOrAddAttendee} />
            </StyledContainer>
        </>
    );
};

interface AttendeeListProps {
    attendees: AttendeeItem[];
    onUpdate: (attendee: AttendeeItem) => Promise<void>;
    onDelete: (normalisedFullName: string) => Promise<void>;
}

const AttendeeList: React.FC<AttendeeListProps> = ({
    attendees,
    onUpdate,
    onDelete,
}) => {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down("md"));
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValues, setEditValues] = useState<Partial<AttendeeItem>>({});
    const [loading, setLoading] = useState<boolean>(false);
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        attendee: AttendeeItem | null;
    }>({
        open: false,
        attendee: null,
    });

    const handleEdit = (attendee: AttendeeItem): void => {
        setEditingId(attendee.normalisedFullName);
        setEditValues(attendee);
    };

    const handleSave = async (attendee: AttendeeItem): Promise<void> => {
        await onUpdate({ ...attendee, ...editValues });
        setEditingId(null);
        setEditValues({});
    };

    const handleCancel = (): void => {
        setEditingId(null);
        setEditValues({});
    };

    const handleDeleteClick = (attendee: AttendeeItem): void => {
        setDeleteDialog({ open: true, attendee });
    };

    const handleDeleteConfirm = async (): Promise<void> => {
        if (deleteDialog.attendee) {
            await onDelete(deleteDialog.attendee.normalisedFullName);
            setDeleteDialog({ open: false, attendee: null });
        }
    };
    const renderCell = (attendee: AttendeeItem, field: keyof AttendeeItem) => {
        const isEditing = editingId === attendee.normalisedFullName;

        if (typeof attendee[field] === "boolean") {
            if (isEditing) {
                return (
                    <TableCell>
                        <Checkbox
                            checked={editValues[field] as boolean}
                            onChange={() =>
                                setEditValues({
                                    ...editValues,
                                    [field]: !editValues[field],
                                })
                            }
                            color="primary"
                            disabled={field === "hasInitiallyResponded"}
                        />
                    </TableCell>
                );
            }
            return (
                <TableCell>
                    <Alert
                        sx={{
                            width: "fit-content",
                            minWidth: "max-content",
                        }}
                        icon={
                            !attendee["hasInitiallyResponded"] &&
                            field === "isAttending" ? (
                                <InfoOutlinedIcon fontSize="inherit" />
                            ) : attendee[field] ? (
                                <CheckIcon fontSize="inherit" />
                            ) : (
                                <ClearIcon fontSize="inherit" />
                            )
                        }
                        severity={
                            !attendee["hasInitiallyResponded"] &&
                            field === "isAttending"
                                ? "info"
                                : attendee[field]
                                ? "success"
                                : "error"
                        }
                    >
                        {!attendee["hasInitiallyResponded"] &&
                        field === "isAttending"
                            ? "Has not responded"
                            : attendee[field]
                            ? "Yes"
                            : "No"}
                    </Alert>
                    {/* <Checkbox
                        checked={attendee[field] as boolean}
                        onChange={() =>
                            onUpdate({
                                ...attendee,
                                [field]: !attendee[field],
                            })
                        }
                        color="primary"
                        disabled={field === "hasInitiallyResponded"}
                    /> */}
                </TableCell>
            );
        }

        if (isEditing && field !== "normalisedFullName") {
            return (
                <TableCell>
                    <TextField
                        size="small"
                        fullWidth
                        value={editValues[field]?.toString() || ""}
                        onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            setEditValues({
                                ...editValues,
                                [field]: e.target.value,
                            })
                        }
                    />
                </TableCell>
            );
        }

        return <TableCell>{attendee[field]?.toString()}</TableCell>;
    };

    return (
        // <>
        <Box sx={{ pt: 2 }}>
            <TableContainer component={Paper} elevation={2}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Full Name</TableCell>
                            {/* {!isMobile && ( */}
                            <TableCell>
                                Normalised Name{" "}
                                {
                                    <Tooltip
                                        title="This is a normalised name to help with search. For example, if I searched for 'Tim Samraj' 
                                            on the RSVP site (notice the caps), it would be normalised to 'timsamraj'"
                                        arrow
                                        placement="top"
                                        enterDelay={200}
                                        leaveDelay={0}
                                        componentsProps={{
                                            tooltip: {
                                                sx: {
                                                    textAlign: "center",
                                                    backgroundColor: "grey.100",
                                                    color: "text.primary",
                                                    fontSize: "0.875rem",
                                                },
                                            },
                                        }}
                                    >
                                        <HelpIcon fontSize="small" />
                                    </Tooltip>
                                }
                            </TableCell>
                            {/* )} */}
                            <TableCell>Group ID</TableCell>
                            <TableCell>RSVP Status</TableCell>

                            <TableCell>Initial Response?</TableCell>

                            <TableCell>Dietary</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {attendees.map((attendee) => (
                            <TableRow key={attendee.normalisedFullName}>
                                {renderCell(attendee, "fullName")}
                                {renderCell(attendee, "normalisedFullName")}
                                {renderCell(attendee, "groupingId")}
                                {renderCell(attendee, "isAttending")}
                                {renderCell(attendee, "hasInitiallyResponded")}
                                {renderCell(attendee, "dietary")}
                                <TableCell align="right">
                                    {editingId ===
                                    attendee.normalisedFullName ? (
                                        <Box>
                                            <Tooltip title="Save changes">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() =>
                                                        handleSave(attendee)
                                                    }
                                                    size="small"
                                                >
                                                    <SaveIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Cancel editing">
                                                <IconButton
                                                    color="error"
                                                    onClick={handleCancel}
                                                    size="small"
                                                >
                                                    <CancelIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    ) : (
                                        <Box>
                                            <Tooltip title="Edit attendee">
                                                <IconButton
                                                    color="primary"
                                                    onClick={() =>
                                                        handleEdit(attendee)
                                                    }
                                                    size="small"
                                                >
                                                    <EditIcon />
                                                </IconButton>
                                            </Tooltip>
                                            <Tooltip title="Delete attendee">
                                                <IconButton
                                                    color="error"
                                                    onClick={() =>
                                                        handleDeleteClick(
                                                            attendee
                                                        )
                                                    }
                                                    size="small"
                                                >
                                                    <DeleteIcon />
                                                </IconButton>
                                            </Tooltip>
                                        </Box>
                                    )}
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </TableContainer>

            <Dialog
                open={deleteDialog.open}
                onClose={() => setDeleteDialog({ open: false, attendee: null })}
            >
                <DialogTitle
                    sx={{
                        bgcolor: "error.light",
                        color: "error.contrastText",
                    }}
                >
                    Confirm Deletion
                </DialogTitle>
                <DialogContent sx={{ pt: 2 }}>
                    <Typography>
                        Are you sure you want to delete{" "}
                        <strong>{deleteDialog.attendee?.fullName}</strong>? This
                        action cannot be undone.
                    </Typography>
                </DialogContent>
                <DialogActions sx={{ p: 2, gap: 1 }}>
                    <Button
                        onClick={() =>
                            setDeleteDialog({ open: false, attendee: null })
                        }
                        variant="outlined"
                    >
                        Cancel
                    </Button>
                    <Button
                        onClick={handleDeleteConfirm}
                        color="error"
                        variant="contained"
                        startIcon={<DeleteIcon />}
                    >
                        Delete
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

interface AddAttendeeFormProps {
    onAdd: (attendee: AttendeeItem) => Promise<void>;
}

const AddAttendeeForm: React.FC<AddAttendeeFormProps> = ({ onAdd }) => {
    const [fullName, setName] = useState("");
    const [groupId, setGroupId] = useState("");
    const [dietary, setDietary] = useState("");
    const [isAttending, setIsAttending] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    interface FeedbackState {
        type: "success" | "error";
        message: string;
    }
    const [feedback, setFeedback] = useState<FeedbackState | null>(null);

    const handleSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            await onAdd({
                fullName,
                normalisedFullName: fullName
                    .toLowerCase()
                    .replace(/[^a-z0-9]/g, ""),
                isAttending,
                hasInitiallyResponded: false,
                groupingId: groupId || fullName.split(" ")[0].toLowerCase(),
                dietary: dietary || "No specified dietary requirements",
            });
            setFeedback({
                type: "success",
                message: "Attendee added successfully!",
            });
            setName("");
            setGroupId("");
            setDietary("");
            setIsAttending(true);
        } catch (error) {
            setFeedback({
                type: "error",
                message: "Failed to add attendee. Please try again.",
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Card
            sx={{
                maxWidth: 600,
                mx: "auto",
                position: "relative",
                overflow: "visible",
            }}
        >
            <CardContent component="form" onSubmit={handleSubmit}>
                <Typography
                    variant="h5"
                    component="h3"
                    gutterBottom
                    color="primary"
                >
                    Add New Attendee
                </Typography>
                {feedback && (
                    <Alert
                        severity={feedback.type}
                        sx={{ mb: 2 }}
                        onClose={() => setFeedback(null)}
                    >
                        {feedback.message}
                    </Alert>
                )}
                <TextField
                    fullWidth
                    label="Full Name"
                    value={fullName}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setName(e.target.value)
                    }
                    required
                    margin="normal"
                />
                <TextField
                    fullWidth
                    label="Group ID"
                    value={groupId}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setGroupId(e.target.value)
                    }
                    margin="normal"
                    helperText="Optional - Use to group family members"
                />
                <TextField
                    fullWidth
                    label="Dietary Requirements"
                    value={dietary}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                        setDietary(e.target.value)
                    }
                    margin="normal"
                    multiline
                    rows={2}
                    placeholder="Any special dietary requirements?"
                />
                <FormControlLabel
                    control={
                        <Checkbox
                            checked={isAttending}
                            onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                            ) => setIsAttending(e.target.checked)}
                            color="primary"
                        />
                    }
                    label="Mark as attending?"
                    sx={{ my: 2, display: "block" }}
                />
                <LoadingButton
                    type="submit"
                    variant="contained"
                    color="primary"
                    fullWidth
                    loading={isSubmitting}
                    sx={{
                        height: 48,
                        "&.MuiLoadingButton-loading": {
                            backgroundColor: "primary.light",
                        },
                    }}
                >
                    Add Attendee
                </LoadingButton>
            </CardContent>
        </Card>
    );
};

export default App;
