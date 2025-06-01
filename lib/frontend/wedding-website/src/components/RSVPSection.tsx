import { useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import {
    AiOutlineApple,
    AiOutlineEnvironment,
    AiOutlineCalendar,
    AiOutlineClockCircle,
} from "react-icons/ai";
import { WiTime4 } from "react-icons/wi";

import { FaGoogle } from "react-icons/fa";
import "./RSVPSection.css";

interface InviteeMember {
    dietary: string;
    responseCode: 0 | 1 | 2;
    fullName: string;
    normalisedFullName: string;
    groupingId: string;
}

interface CalendarEvent {
    title: string;
    description: string;
    location: string;
    startTime: string;
    endTime: string;
}

interface InitialFormData {
    name: string;
}

interface GroupFormData {
    members: InviteeMember[];
}

interface RSVPSectionProps {
    id?: string;
}

const RSVPSection: React.FC<RSVPSectionProps> = ({ id }) => {
    const [isInitialLookup, setIsInitialLookup] = useState(true);
    const [isLoading, setIsLoading] = useState(false);
    const [feedback, setFeedback] = useState<{
        type: "success" | "error";
        message: string;
    } | null>(null);
    const [initialFormData, setInitialFormData] = useState<InitialFormData>({
        name: "",
    });
    const [groupData, setGroupData] = useState<GroupFormData>({
        members: [],
    });

    const weddingDetails: CalendarEvent = {
        title: "Edward & Eunice's Wedding",
        description: "Join us for our special day!",
        location:
            "Tatra Receptions, 1401-1403 Mount Dandenong Tourist Rd, Mount Dandenong VIC 3767",
        startTime: "2025-09-25T15:00:00+10:00",
        endTime: "2025-09-25T22:30:00+10:00",
    };

    const generateICSFile = (event: CalendarEvent) => {
        const generateUID = () => {
            return (
                "id-" +
                Date.now() +
                "-" +
                Math.random().toString(36).substr(2, 9)
            );
        };

        const formatDate = (date: string) => {
            const d = new Date(date);
            return d
                .toISOString()
                .replace(/[-:]/g, "")
                .replace(/\.\d{3}/, "");
        };

        const icsContent = [
            "BEGIN:VCALENDAR",
            "VERSION:2.0",
            "PRODID:-//hacksw/handcal//NONSGML v1.0//EN",
            "METHOD:PUBLISH",
            "CALSCALE:GREGORIAN",
            "BEGIN:VEVENT",
            `UID:${generateUID()}`,
            `SUMMARY:${event.title}`,
            `DTSTART:${formatDate(event.startTime)}`,
            `DTEND:${formatDate(event.endTime)}`,
            `LOCATION:${event.location}`,
            `DESCRIPTION:${event.description}`,
            "STATUS:CONFIRMED",
            "SEQUENCE:0",
            "END:VEVENT",
            "END:VCALENDAR",
        ].join("\r\n");

        if (/(iPad|iPhone|iPod)/g.test(navigator.userAgent)) {
            window.location.href = `data:text/calendar;charset=utf8,${encodeURIComponent(
                icsContent
            )}`;
            return;
        }

        const blob = new Blob([icsContent], {
            type: "text/calendar;charset=utf-8",
        });
        const link = document.createElement("a");
        link.href = window.URL.createObjectURL(blob);
        link.setAttribute("download", "edward+eunice_wedding.ics");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(link.href);
    };

    const addToGoogleCalendar = (event: CalendarEvent) => {
        const startTime = new Date(event.startTime)
            .toISOString()
            .replace(/-|:|\.\d{3}/g, "");
        const endTime = new Date(event.endTime)
            .toISOString()
            .replace(/-|:|\.\d{3}/g, "");

        const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(
            event.title
        )}&dates=${startTime}/${endTime}&details=${encodeURIComponent(
            event.description
        )}&location=${encodeURIComponent(event.location)}`;

        window.open(url, "_blank");
    };

    const handleInitialLookup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setFeedback(null);
        // When you update this regex, update it in the admin site as well (in updateOrAddAttendee)
        // It is VERY important that these are kept in sync
        const normalisedName = initialFormData.name
            .toLowerCase()
            .replace(/[^a-z0-9]/g, "");
        try {
            const response = await axios.get(
                sessionStorage.getItem("rsvpApiUrl") + "/grouping",
                { params: { normalisedFullName: normalisedName } }
            );
            const sortedMembers = [...response.data.people].sort((a, b) => {
                if (a.normalisedFullName === normalisedName) {
                    return -1;
                }
                if (b.normalisedFullName === normalisedName) {
                    return 1;
                }
                return a.normalisedFullName.localeCompare(b.normalisedFullName);
            });
            setGroupData({ members: sortedMembers });
            setIsInitialLookup(false);
        } catch (error) {
            console.error("Error looking up invite:", error);
            setFeedback({
                type: "error",
                message:
                    "Unable to find your invitation. Please check your name, refresh the page and try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    const handleGroupSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setFeedback(null);
        try {
            await axios.post(sessionStorage.getItem("rsvpApiUrl") + "/submit", {
                members: groupData.members.map((member) => ({
                    ...member,
                    hasInitiallyResponded: true,
                })),
            } as GroupFormData);
            setFeedback({
                type: "success",
                message: "Thank you for your response!",
            });
        } catch (error) {
            console.error("Error submitting RSVPs:", error);
            setFeedback({
                type: "error",
                message: "Error submitting RSVPs. Please try again.",
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <motion.section
            id={id}
            className="rsvp-section"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
        >
            <h2>RSVP</h2>
            <div className="key-details">
                <h3>Edward and Eunice's Wedding</h3>
                <br />
                <div className="key-details-item">
                    <AiOutlineCalendar className="key-details-icon" />
                    <span>Thursday 25th September 2025</span>
                </div>
                <div className="key-details-item">
                    <AiOutlineClockCircle className="key-details-icon" />
                    <span>3:00 PM - 10:30 PM</span>
                </div>
                <div className="key-details-item">
                    <AiOutlineEnvironment className="key-details-icon" />
                    <span>
                        Tatra Receptions
                        <br />
                        1401-1403 Mount Dandenong Tourist Rd
                        <br />
                        Mount Dandenong VIC 3767
                    </span>
                </div>
                <div className="calendar-buttons">
                    <button
                        className="calendar-btn ios-btn"
                        onClick={() => generateICSFile(weddingDetails)}
                    >
                        <AiOutlineApple className="calendar-icon" />
                        Add to iOS Calendar
                    </button>
                    <button
                        className="calendar-btn google-btn"
                        onClick={() => addToGoogleCalendar(weddingDetails)}
                    >
                        <FaGoogle className="calendar-icon" />
                        Add to Google Calendar
                    </button>
                </div>
            </div>

            <div className="rsvp-note">
                <WiTime4 />
                <p>
                    Please RSVP no later than <strong>August 15, 2025</strong>
                </p>
            </div>

            {isInitialLookup ? (
                <motion.form
                    className="rsvp-form"
                    onSubmit={handleInitialLookup}
                    initial={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                >
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            value={initialFormData.name}
                            onChange={(e) =>
                                setInitialFormData({
                                    ...initialFormData,
                                    name: e.target.value,
                                })
                            }
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        className="submit-btn"
                        disabled={isLoading}
                    >
                        {isLoading ? "Searching..." : "Find My Invitation"}
                    </button>
                    {feedback && (
                        <div className={`feedback-message ${feedback.type}`}>
                            {feedback.message}
                        </div>
                    )}
                </motion.form>
            ) : (
                <motion.form
                    className="rsvp-form"
                    onSubmit={handleGroupSubmit}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                >
                    {groupData.members.map((member, index) => (
                        <motion.div
                            key={member.normalisedFullName}
                            className="member-form-section"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.2 }}
                        >
                            <h3>{member.fullName}</h3>
                            <div className="form-group">
                                <label htmlFor={`attending-${index}`}>
                                    Will you be attending?
                                </label>
                                <select
                                    id={`attending-${index}`}
                                    value={member.responseCode}
                                    onChange={(e) => {
                                        const updatedMembers = [
                                            ...groupData.members,
                                        ];
                                        updatedMembers[index] = {
                                            ...member,
                                            responseCode: Number(
                                                e.target.value
                                            ) as 0 | 1 | 2,
                                        };
                                        setGroupData({
                                            members: updatedMembers,
                                        });
                                    }}
                                >
                                    {member.responseCode === 0 && (
                                        <option value={0} disabled>
                                            Please select...
                                        </option>
                                    )}
                                    <option value={1}>
                                        Yes, I'll be there!
                                    </option>
                                    <option value={2}>
                                        Sorry, I can't make it
                                    </option>
                                </select>
                            </div>
                            <div className="form-group">
                                <label htmlFor={`dietary-${index}`}>
                                    Dietary Requirements
                                </label>
                                <textarea
                                    id={`dietary-${index}`}
                                    value={member.dietary}
                                    onChange={(e) => {
                                        const updatedMembers = [
                                            ...groupData.members,
                                        ];
                                        updatedMembers[index] = {
                                            ...member,
                                            dietary: e.target.value,
                                        };
                                        setGroupData({
                                            members: updatedMembers,
                                        });
                                    }}
                                    placeholder="Please let us know of any dietary requirements"
                                />
                            </div>
                        </motion.div>
                    ))}
                    <div className="update-note">
                        <span className="info-icon">ⓘ</span>
                        No worries if you can't respond for everyone right now!
                        You can save your current responses now and update them
                        at any time before the RSVP date.
                    </div>
                    <button
                        type="submit"
                        className={`submit-btn ${feedback?.type || ""}`}
                        disabled={isLoading}
                    >
                        {isLoading ? "Submitting..." : "Save Responses"}
                    </button>
                    {feedback && (
                        <div className={`feedback-message ${feedback.type}`}>
                            {feedback.message}
                        </div>
                    )}
                </motion.form>
            )}
        </motion.section>
    );
}

export default RSVPSection;
