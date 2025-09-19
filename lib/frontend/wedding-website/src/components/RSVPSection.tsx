import { motion } from "framer-motion";
import {
    AiOutlineApple,
    AiOutlineEnvironment,
    AiOutlineCalendar,
    AiOutlineClockCircle,
} from "react-icons/ai";

import { FaGoogle } from "react-icons/fa";
import "./RSVPSection.css";

interface CalendarEvent {
    title: string;
    description: string;
    location: string;
    startTime: string;
    endTime: string;
}

function RSVPSection() {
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

    return (
        <motion.section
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
                <p>
                    <strong>RSVPs for our wedding are now closed.</strong> <br/> <br/> 
                    If you have any questions, please contact us directly. <br/><br/> 
                    We're looking forward to celebrating with you! <br/><br/> 
                </p>
                
            </div>

            <div className="rsvp-closed-message">
                
            </div>
        </motion.section>
    );
}

export default RSVPSection;
