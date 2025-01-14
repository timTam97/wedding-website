import React, { useEffect, useState } from "react";
import {
    DynamoDBClient,
    ScanCommand,
    PutItemCommand,
    DeleteItemCommand,
} from "@aws-sdk/client-dynamodb";
import "./App.css";

interface AttendeeItem {
    normalisedFullName: string;
    fullName: string;
    groupingId: string;
    hasInitiallyResponded: boolean;
    isAttending: boolean;
    dietary: string;
}

const App: React.FC = () => {
    const [attendees, setAttendees] = useState<AttendeeItem[]>([]);
    const [loading, setLoading] = useState(true);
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

    const fetchAttendees = async () => {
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

    const updateOrAddAttendee = async (attendee: AttendeeItem) => {
        try {
            const params = {
                TableName: TABLE_NAME,
                Item: {
                    fullName: { S: attendee.fullName },
                    normalisedFullName: { S: attendee.normalisedFullName },
                    isAttending: { BOOL: attendee.isAttending },
                    groupingId: { S: attendee.groupingId },
                    hasInitiallyResponded: {
                        BOOL: true,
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

    const deleteAttendee = async (normalisedFullName: string) => {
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

    if (loading) return <div>Loading...</div>;
    if (error) return <div>Error: {error}</div>;

    const attending = attendees.filter(
        (a) => a.isAttending && a.hasInitiallyResponded
    );
    const notAttending = attendees.filter(
        (a) => !a.isAttending && a.hasInitiallyResponded
    );
    const notResponded = attendees.filter((a) => !a.hasInitiallyResponded);

    return (
        <div className="App">
            <h1>Wedding Attendees Management</h1>

            <h2>Attending</h2>
            <AttendeeList
                attendees={attending}
                onUpdate={updateOrAddAttendee}
                onDelete={deleteAttendee}
            />

            <h2>Not Attending</h2>
            <AttendeeList
                attendees={notAttending}
                onUpdate={updateOrAddAttendee}
                onDelete={deleteAttendee}
            />

            <h2>Not Responded</h2>
            <AttendeeList
                attendees={notResponded}
                onUpdate={updateOrAddAttendee}
                onDelete={deleteAttendee}
            />

            <AddAttendeeForm onAdd={updateOrAddAttendee} />
        </div>
    );
};

interface AttendeeListProps {
    attendees: AttendeeItem[];
    onUpdate: (attendee: AttendeeItem) => Promise<void>;
    onDelete: (id: string) => Promise<void>;
}

const AttendeeList: React.FC<AttendeeListProps> = ({
    attendees,
    onUpdate,
    onDelete,
}) => {
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editValues, setEditValues] = useState<Partial<AttendeeItem>>({});

    const handleEdit = (attendee: AttendeeItem) => {
        setEditingId(attendee.normalisedFullName);
        setEditValues(attendee);
    };

    const handleSave = async (attendee: AttendeeItem) => {
        await onUpdate({ ...attendee, ...editValues });
        setEditingId(null);
        setEditValues({});
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditValues({});
    };

    const renderCell = (attendee: AttendeeItem, field: keyof AttendeeItem) => {
        const isEditing = editingId === attendee.normalisedFullName;

        if (typeof attendee[field] === "boolean") {
            return (
                <td>
                    <input
                        type="checkbox"
                        checked={attendee[field] as boolean}
                        onChange={() =>
                            onUpdate({
                                ...attendee,
                                [field]: !attendee[field],
                            })
                        }
                    />
                </td>
            );
        }

        if (isEditing && field !== "normalisedFullName") {
            return (
                <td>
                    <input
                        type="text"
                        value={editValues[field]?.toString() || ""}
                        onChange={(e) =>
                            setEditValues({
                                ...editValues,
                                [field]: e.target.value,
                            })
                        }
                    />
                </td>
            );
        }

        return <td>{attendee[field]?.toString()}</td>;
    };

    return (
        <div className="attendee-list">
            <table>
                <thead>
                    <tr>
                        <th>Full Name</th>
                        <th>Normalised Name</th>
                        <th>Group ID</th>
                        <th>Status</th>
                        <th>Response Status</th>
                        <th>Dietary</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {attendees.map((attendee) => (
                        <tr key={attendee.normalisedFullName}>
                            {renderCell(attendee, "fullName")}
                            {renderCell(attendee, "normalisedFullName")}
                            {renderCell(attendee, "groupingId")}
                            {renderCell(attendee, "isAttending")}
                            {renderCell(attendee, "hasInitiallyResponded")}
                            {renderCell(attendee, "dietary")}
                            <td>
                                {editingId === attendee.normalisedFullName ? (
                                    <>
                                        <button
                                            onClick={() => handleSave(attendee)}
                                        >
                                            Save
                                        </button>
                                        <button onClick={handleCancel}>
                                            Cancel
                                        </button>
                                    </>
                                ) : (
                                    <>
                                        <button
                                            onClick={() => handleEdit(attendee)}
                                        >
                                            Edit
                                        </button>
                                        <button
                                            onClick={() =>
                                                onDelete(
                                                    attendee.normalisedFullName
                                                )
                                            }
                                        >
                                            Delete
                                        </button>
                                    </>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

interface AddAttendeeFormProps {
    onAdd: (attendee: Omit<AttendeeItem, "id">) => Promise<void>;
}

const AddAttendeeForm: React.FC<AddAttendeeFormProps> = ({ onAdd }) => {
    const [fullName, setName] = useState("");
    const [isAttending, setIsAttending] = useState(true);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onAdd({
            fullName,
            // @todo change this
            normalisedFullName: fullName,
            isAttending,
            hasInitiallyResponded: false,
            groupingId: "asdasd",
            dietary: "asdasd",
        });
        setName("");
        setIsAttending(true);
    };

    return (
        <form onSubmit={handleSubmit}>
            <h3>Add New Attendee</h3>
            <input
                type="text"
                value={fullName}
                onChange={(e) => setName(e.target.value)}
                placeholder="Full Name"
                required
            />
            <label>
                <input
                    type="checkbox"
                    checked={isAttending}
                    onChange={(e) => setIsAttending(e.target.checked)}
                />
                Is Attending
            </label>
            <button type="submit">Add Attendee</button>
        </form>
    );
};

export default App;
