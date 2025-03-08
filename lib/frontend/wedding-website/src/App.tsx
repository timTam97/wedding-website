import { motion } from "motion/react";
import FAQSection from "./components/FAQSection";
import "./App.css";
import "./sections.css";
import SectionDivider from "./components/SectionDivider";
import RSVPSection from "./components/RSVPSection";
import MapSection from "./components/MapSection";
import CountdownTimer from "./components/CountdownTimer";
import { useEffect } from "react";
import axios from "axios";

export interface configSettingsType {
    rsvpApiUrl: string;
}

function App() {
    useEffect(() => {
        axios
            .get(`${window.location.origin}/settings.json`)
            .then((response) => {
                const res = response.data as configSettingsType;
                sessionStorage.setItem("rsvpApiUrl", res.rsvpApiUrl);
                return res;
            });
    }, []);
    const sectionVariants = {
        visible: {
            opacity: 1,
            y: 0,
        },
    };

    return (
        <div className="wedding-site">
            <motion.header className="hero-section">
                <div className="overlay-text">
                    <motion.h1
                        className="title-name"
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                    >
                        Edward
                    </motion.h1>
                    <motion.h2
                        className="title-divider"
                        initial={{ y: 0, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 1.4 }}
                    >
                        and
                    </motion.h2>
                    <motion.h1
                        className="title-name"
                        initial={{ y: -50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                    >
                        Eunice
                    </motion.h1>
                    <motion.p
                        className="date"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                    >
                        SEPTEMBER 25, 2025
                        {/* {<br />}TATRA RECEPTIONS,{<br />} MOUNT DANDENONG */}
                    </motion.p>
                    <br />
                    <br />
                    <motion.h5
                        style={{
                            fontFamily: "'Parisienne'",
                            fontSize: "1.3rem",
                            fontWeight: "normal",
                            color: "white",
                        }}
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1.1, duration: 0.8 }}
                    >
                        Love bears all things, believes all things, hopes all
                        things, endures all things. 1 Corinthians 13:7
                    </motion.h5>
                </div>
            </motion.header>
            <motion.section
                className="photo-section section-spacing"
                variants={sectionVariants}
                initial="visible"
                whileInView="visible"
                animate="visible"
            >
                <div className="section-content right-image">
                    <div className="section-text">
                        <h2
                            style={{
                                fontFamily: "'Parisienne'",
                                fontSize: "2.1rem",
                                fontWeight: "bold",
                                color: "#601806",
                            }}
                        >
                            Our Special Day
                        </h2>
                        <br />
                        <p>
                            After lots of planning, we would love for you to
                            celebrate with us!
                        </p>
                        <CountdownTimer targetDate="2025-09-25T15:00:00+10:00" />
                    </div>
                    <img className="section-image" src="/images/people.avif" />
                    <div className="section-text">
                        <p>
                            Our wedding venue is Tatra Receptions in Mount
                            Dandenong. Our ceremony will begin at{" "}
                            <strong>3pm</strong> on{" "}
                            <strong>Thursday 25th September, 2025 </strong>
                            <br />
                            <br />
                            The reception will follow. We are looking forward to
                            seeing you there!
                        </p>
                    </div>
                </div>
            </motion.section>
            <SectionDivider color="#601806" />
            <MapSection />
            <SectionDivider color="#601806" />
            <FAQSection />
            <SectionDivider color="#601806" />
            <RSVPSection />
            <motion.div
                className="site-footer"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
            >
                {/* <p>
                    Built with ❤️ by Tim · Powered by AWS · Source available on{" "}
                    <a href="https://github.com/timTam97/wedding-website">
                        GitHub
                    </a>
                </p> */}
                <p>Built with ❤️ by Tim</p>
            </motion.div>
        </div>
    );
}

export default App;
