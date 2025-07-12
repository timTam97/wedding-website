import React, { useState, useMemo } from "react";
import { useTheme } from "@mui/material/styles";
import Typography from "@mui/material/Typography";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TableRow from "@mui/material/TableRow";
import TextField from "@mui/material/TextField";
import Box from "@mui/material/Box";
import Alert from "@mui/material/Alert";
import Paper from "@mui/material/Paper";
import IconButton from "@mui/material/IconButton";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";
import DialogActions from "@mui/material/DialogActions";
import Button from "@mui/material/Button";
import Tooltip from "@mui/material/Tooltip";
import Select from "@mui/material/Select";
import MenuItem from "@mui/material/MenuItem";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import SaveIcon from "@mui/icons-material/Save";
import CancelIcon from "@mui/icons-material/Cancel";
import HelpIcon from "@mui/icons-material/HelpOutlineOutlined";
import CheckIcon from "@mui/icons-material/Check";
import ClearIcon from "@mui/icons-material/Clear";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import GroupIcon from "@mui/icons-material/Group";
import { AttendeeItem, AttendeeListProps } from "../types/attendee";

export const AttendeeList: React.FC<AttendeeListProps> = ({
    attendees,
    onUpdate,
    onDelete,
    sortByTimestamp = false,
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

    // Utility function to format timestamp
    const formatTimestamp = (timestamp?: number): string => {
        if (!timestamp) {
            return "";
        }
        return new Date(timestamp * 1000).toLocaleString();
    };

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
                                                    backgroundColor: (theme) =>
                                                        theme.palette.mode ===
                                                        "dark"
                                                            ? "grey.800"
                                                            : "grey.100",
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
                            <TableCell>Submitted Time</TableCell>
                            <TableCell align="right">Actions</TableCell>
                        </TableRow>
                    </TableHead>
                    <TableBody>
                        {sortByTimestamp ? (
                            // When sorting by timestamp, show attendees in a flat list without group headers
                            attendees.map((attendee) => (
                                <TableRow key={attendee.normalisedFullName}>
                                    {renderCell(attendee, "fullName")}
                                    {renderCell(attendee, "normalisedFullName")}
                                    {renderCell(attendee, "groupingId")}
                                    {renderCell(attendee, "responseCode")}
                                    {renderCell(attendee, "dietary")}
                                    <TableCell>
                                        {formatTimestamp(
                                            attendee.submitted_timestamp
                                        )}
                                    </TableCell>
                                    <TableCell align="right">
                                        {editingId === attendee.normalisedFullName ? (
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
                            ))
                        ) : (
                            // When sorting by group, show attendees grouped with headers
                            sortedGroupIds.map((groupId) => (
                                <React.Fragment key={groupId}>
                                    <TableRow
                                        className="group-header-row"
                                        sx={{
                                            backgroundColor:
                                                theme.palette.mode === "dark"
                                                    ? theme.palette.grey[900]
                                                    : theme.palette.grey[100],
                                        }}
                                    >
                                        <TableCell
                                            colSpan={7}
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
                                                    {groupedAttendees[groupId].length}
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
                                                <TableCell>
                                                    {formatTimestamp(
                                                        attendee.submitted_timestamp
                                                    )}
                                                </TableCell>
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
                            ))
                        )}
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
                        borderBottom: `1px solid ${theme.palette.divider}`,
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
