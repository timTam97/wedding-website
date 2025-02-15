import { useState } from "react";
import { motion } from "motion/react";
import axios from "axios";
import "./RSVPSection.css";

interface InviteeMember {
    dietary: string;
    isAttending: boolean;
    fullName: string;
    hasInitiallyResponded: boolean;
    normalisedFullName: string;
    groupingId: string;
}

interface InitialFormData {
    name: string;
}

interface GroupFormData {
    members: InviteeMember[];
}

function RSVPSection() {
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
            setGroupData({ members: response.data.people });
            setIsInitialLookup(false);
        } catch (error) {
            console.error("Error looking up invite:", error);
            setFeedback({
                type: "error",
                message:
                    "Unable to find your invitation. Please check your name and try again.",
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
                message: "Thank you for your RSVP!",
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
            className="rsvp-section"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
        >
            <h2>RSVP</h2>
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
                                    value={member.isAttending ? "yes" : "no"}
                                    onChange={(e) => {
                                        const updatedMembers = [
                                            ...groupData.members,
                                        ];
                                        updatedMembers[index] = {
                                            ...member,
                                            isAttending:
                                                e.target.value === "yes",
                                        };
                                        setGroupData({
                                            members: updatedMembers,
                                        });
                                    }}
                                >
                                    <option value="yes">
                                        Yes, I'll be there!
                                    </option>
                                    <option value="no">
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
