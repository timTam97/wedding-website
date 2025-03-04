import React, { useState } from "react";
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
    Checkbox,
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
