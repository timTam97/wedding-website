export interface AttendeeItem {
    normalisedFullName: string;
    fullName: string;
    groupingId: string;
    hasInitiallyResponded: boolean;
    isAttending: boolean;
    dietary: string;
}

export interface AttendeeListProps {
    attendees: AttendeeItem[];
    onUpdate: (attendee: AttendeeItem) => Promise<void>;
    onDelete: (normalisedFullName: string) => Promise<void>;
}

export interface AddAttendeeFormProps {
    onAdd: (attendee: AttendeeItem) => Promise<void>;
}