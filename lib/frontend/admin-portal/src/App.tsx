import React, { useEffect, useState } from 'react';
import { DynamoDB } from 'aws-sdk';
import './App.css';

interface AttendeeItem {
  // id: string;
  fullName: string;
  isAttending: boolean;
  // Add more fields as needed
}

const App: React.FC = () => {
  const [attendees, setAttendees] = useState<AttendeeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const dynamoDB = new DynamoDB.DocumentClient({
    region: process.env.VITE_APP_AWS_REGION || 'ap-southeast-2',
    credentials: {
      accessKeyId: process.env.VITE_APP_AWS_ACCESS_KEY_ID!,
      secretAccessKey: process.env.VITE_APP_AWS_SECRET_ACCESS_KEY!
    }
  });

  const TABLE_NAME = 'WeddingSiteStack-RsvpTableED724168-PYQ9GWAC594X'; // Your table name

  useEffect(() => {
    fetchAttendees();
  }, []);

  const fetchAttendees = async () => {
    try {
      const params = {
        TableName: TABLE_NAME
      };

      const result = await dynamoDB.scan(params).promise();
      if (result.Items) {
        setAttendees(result.Items as AttendeeItem[]);
      }
      setLoading(false);
    } catch (err) {
      setError('Failed to fetch attendees');
      setLoading(false);
      console.error('Error fetching attendees:', err);
    }
  };

  const addAttendee = async (newAttendee: Omit<AttendeeItem, 'id'>) => {
    try {
      const attendeeWithId = {
        ...newAttendee,
        id: Date.now().toString()
      };

      const params = {
        TableName: TABLE_NAME,
        Item: attendeeWithId
      };

      await dynamoDB.put(params).promise();
      await fetchAttendees();
    } catch (err) {
      setError('Failed to add attendee');
      console.error('Error adding attendee:', err);
    }
  };

  const updateAttendee = async (attendee: AttendeeItem) => {
    try {
      const params = {
        TableName: TABLE_NAME,
        Item: attendee
      };

      await dynamoDB.put(params).promise();
      await fetchAttendees();
    } catch (err) {
      setError('Failed to update attendee');
      console.error('Error updating attendee:', err);
    }
  };

  const deleteAttendee = async (id: string) => {
    try {
      const params = {
        TableName: TABLE_NAME,
        Key: { id }
      };

      await dynamoDB.delete(params).promise();
      await fetchAttendees();
    } catch (err) {
      setError('Failed to delete attendee');
      console.error('Error deleting attendee:', err);
    }
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  const attending = attendees.filter(a => a.isAttending);
  const notAttending = attendees.filter(a => !a.isAttending);

  return (
    <div className="App">
      <h1>Wedding Attendees Management</h1>

      <h2>Attending</h2>
      <AttendeeList
        attendees={attending}
        onUpdate={updateAttendee}
        onDelete={deleteAttendee}
      />

      <h2>Not Attending</h2>
      <AttendeeList
        attendees={notAttending}
        onUpdate={updateAttendee}
        onDelete={deleteAttendee}
      />

      <AddAttendeeForm onAdd={addAttendee} />
    </div>
  );
};

interface AttendeeListProps {
  attendees: AttendeeItem[];
  onUpdate: (attendee: AttendeeItem) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

const AttendeeList: React.FC<AttendeeListProps> = ({ attendees, onUpdate, onDelete }) => {
  return (
    <div className="attendee-list">
      {attendees.map(attendee => (
        <div key={attendee.fullName} className="attendee-item">
          <span>{attendee.fullName}</span>
          <button onClick={() => onUpdate({
            ...attendee,
            isAttending: !attendee.isAttending
          })}>
            Toggle Attendance
          </button>
          <button onClick={() => onDelete(attendee.fullName)}>Delete</button>
        </div>
      ))}
    </div>
  );
};

interface AddAttendeeFormProps {
  onAdd: (attendee: Omit<AttendeeItem, 'id'>) => Promise<void>;
}

const AddAttendeeForm: React.FC<AddAttendeeFormProps> = ({ onAdd }) => {
  const [fullName, setName] = useState('');
  const [isAttending, setIsAttending] = useState(true);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAdd({
      fullName,
      isAttending
    });
    setName('');
    setIsAttending(true);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h3>Add New Attendee</h3>
      <input
        type="text"
        value={fullName}
        onChange={e => setName(e.target.value)}
        placeholder="Name"
        required
      />
      <label>
        <input
          type="checkbox"
          checked={isAttending}
          onChange={e => setIsAttending(e.target.checked)}
        />
        Is Attending
      </label>
      <button type="submit">Add Attendee</button>
    </form>
  );
};

export default App;