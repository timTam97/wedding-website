import React, { useState, useMemo } from "react";
import { useTheme } from "@mui/material/styles";
import {
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    TextField,
    Box,
    Alert,
    Paper,
    IconButton,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    Tooltip,
    Select,
    MenuItem,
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
    Group as GroupIcon,
} from "@mui/icons-material";
import { AttendeeItem, AttendeeListProps } from "../types/attendee";

export const AttendeeList: React.FC<AttendeeListProps> = ({
    attendees,
    onUpdate,
    onDelete,
}) => {
    const theme = useTheme();
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValues, setEditValues] = useState<Partial<AttendeeItem>>({});
    const [deleteDialog, setDeleteDialog] = useState<{
        open: boolean;
        attendee: AttendeeItem | null;
    }>({
        open: false,
        attendee: null,
    });

    const groupedAttendees = useMemo(() => {
        const groups: { [key: string]: AttendeeItem[] } = {};
        attendees.forEach((attendee) => {
            if (!groups[attendee.groupingId]) {
                groups[attendee.groupingId] = [];
            }
            groups[attendee.groupingId].push(attendee);
        });
        return groups;
    }, [attendees]);

    const sortedGroupIds = useMemo(() => {
        return Object.keys(groupedAttendees).sort();
    }, [groupedAttendees]);

    const handleEdit = (attendee: AttendeeItem): void => {
        setEditingId(attendee.normalisedFullName);
        setEditValues({ ...attendee });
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

        if (typeof attendee[field] === "number") {
            if (isEditing) {
                return (
                    <TableCell>
                        <Select
                            size="small"
                            fullWidth
                            value={editValues[field] ?? attendee[field]}
                            onChange={(e) =>
                                setEditValues({
                                    ...editValues,
                                    [field]: Number(e.target.value),
                                })
                            }
                        >
                            <MenuItem value={0}>No Response</MenuItem>
                            <MenuItem value={1}>Attending</MenuItem>
                            <MenuItem value={2}>Not Attending</MenuItem>
                        </Select>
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
                            attendee[field] === 0 ? (
                                <InfoOutlinedIcon fontSize="inherit" />
                            ) : attendee[field] === 1 ? (
                                <CheckIcon fontSize="inherit" />
                            ) : (
                                <ClearIcon fontSize="inherit" />
                            )
                        }
                        severity={
                            attendee[field] === 0
                                ? "info"
                                : attendee[field] === 1
                                ? "success"
                                : "error"
                        }
                    >
                        {attendee[field] === 0
                            ? "No Response"
                            : attendee[field] === 1
                            ? "Attending"
                            : "Not Attending"}
                    </Alert>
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
        <Box sx={{ pt: 2 }}>
            <TableContainer component={Paper} elevation={2}>
                <Table>
                    <TableHead>
                        <TableRow>
                            <TableCell>Full Name</TableCell>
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
                            <TableCell>Group ID</TableCell>
                            <TableCell>RSVP Status</TableCell>
                            <TableCell>Dietary</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sortedGroupIds.map((groupId) => (
                            <React.Fragment key={groupId}>
                                <TableRow
                                    sx={{
                                        backgroundColor:
                                            theme.palette.grey[100],
                                    }}
                                >
                                    <TableCell
                                        colSpan={6}
                                        sx={{
                                            py: 1,
                                            fontWeight: "bold",
                                            color: theme.palette.primary.main,
                                        }}
                                    >
                                        <Box
                                            sx={{
                                                display: "flex",
                                                alignItems: "center",
                                                gap: 1,
                                            }}
                                        >
                                            <GroupIcon fontSize="small" />
                                            <Typography variant="subtitle1">
                                                {groupId} (
                                                {
                                                    groupedAttendees[groupId]
                                                        .length
                                                }
                                                )
                                            </Typography>
                                        </Box>
                                    </TableCell>
                                </TableRow>
                                {groupedAttendees[groupId]
                                    .sort((a, b) =>
                                        a.fullName.localeCompare(b.fullName)
                                    )
                                    .map((attendee) => (
                                        <TableRow
                                            key={attendee.normalisedFullName}
                                        >
                                            {renderCell(attendee, "fullName")}
                                            {renderCell(
                                                attendee,
                                                "normalisedFullName"
                                            )}
                                            {renderCell(attendee, "groupingId")}
                                            {renderCell(
                                                attendee,
                                                "responseCode"
                                            )}
                                            {renderCell(attendee, "dietary")}
                                            <TableCell align="right">
                                                {editingId ===
                                                attendee.normalisedFullName ? (
                                                    <Box>
                                                        <Tooltip title="Save changes">
                                                            <IconButton
                                                                color="primary"
                                                                onClick={() =>
                                                                    handleSave(
                                                                        attendee
                                                                    )
                                                                }
                                                                size="small"
                                                            >
                                                                <SaveIcon />
                                                            </IconButton>
                                                        </Tooltip>
                                                        <Tooltip title="Cancel editing">
                                                            <IconButton
                                                                color="error"
                                                                onClick={
                                                                    handleCancel
                                                                }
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
                                                                    handleEdit(
                                                                        attendee
                                                                    )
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
                            </React.Fragment>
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
