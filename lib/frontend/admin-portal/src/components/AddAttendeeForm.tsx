import React, { useState } from "react";
import { LoadingButton } from "@mui/lab";
import {
    Typography,
    TextField,
    Alert,
    Card,
    CardContent,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
} from "@mui/material";
import { AddAttendeeFormProps } from "../types/attendee";

export const AddAttendeeForm: React.FC<AddAttendeeFormProps> = ({ onAdd }) => {
    const [fullName, setName] = useState("");
    const [groupId, setGroupId] = useState("");
    const [dietary, setDietary] = useState("");
    const [responseCode, setResponseCode] = useState<0 | 1 | 2>(0);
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
                responseCode: responseCode,
                groupingId: groupId || fullName.split(" ")[0].toLowerCase(),
                dietary: dietary || "",
            });
            setFeedback({
                type: "success",
                message: "Attendee added successfully!",
            });
            setName("");
            setGroupId("");
            setDietary("");
            setResponseCode(0);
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
                <FormControl fullWidth margin="normal">
                    <InputLabel>RSVP Status</InputLabel>
                    <Select
                        value={responseCode}
                        onChange={(e) =>
                            setResponseCode(e.target.value as 0 | 1 | 2)
                        }
                        label="RSVP Status"
                    >
                        <MenuItem value={0}>No Response</MenuItem>
                        <MenuItem value={1}>Attending</MenuItem>
                        <MenuItem value={2}>Not Attending</MenuItem>
                    </Select>
                </FormControl>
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
