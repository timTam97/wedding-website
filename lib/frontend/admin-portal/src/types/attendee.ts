export interface AttendeeItem {
    normalisedFullName: string;
    fullName: string;
    groupingId: string;

    // 0 - no response
    // 1 - attending
    // 2 - not attending
    responseCode: 0 | 1 | 2;
    dietary: string;
    submitted_timestamp?: number; // UNIX
}

export interface AttendeeListProps {
    attendees: AttendeeItem[];
    onUpdate: (attendee: AttendeeItem) => Promise<void>;
    onDelete: (normalisedFullName: string) => Promise<void>;
    sortByTimestamp?: boolean;
}

export interface AddAttendeeFormProps {
    onAdd: (attendee: AttendeeItem) => Promise<void>;
}
