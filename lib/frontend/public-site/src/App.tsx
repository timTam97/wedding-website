import { useState } from "react";
import { motion } from "motion/react";
import "./App.css";
import "./sections.css";
import SectionDivider from "./components/SectionDivider";

function App() {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        attending: "yes",
        guests: "0",
        dietary: "",
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        console.log("Form submitted:", formData);
        alert("Thank you for your RSVP!");
    };

    // Animation variants for sections
    const sectionVariants = {
        visible: {
            opacity: 1,
            y: 0,
        },
    };

    return (
        <div className="wedding-site">
            <motion.div
                className="beta-banner"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
            >
                This site is currently under active development. Features may
                break and components may change.
            </motion.div>

            <motion.header
                className="hero-section"
            >
                <div className="overlay-text">
                    <motion.h1
                        initial={{ y: -50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.5, duration: 0.8 }}
                    >
                        Sarah & John
                    </motion.h1>
                    <motion.p
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 0.8, duration: 0.8 }}
                    >
                        Are getting married!
                    </motion.p>
                    <motion.p
                        className="date"
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        transition={{ delay: 1.1, duration: 0.8 }}
                    >
                        August 15, 2024
                    </motion.p>
                </div>
            </motion.header>

            <motion.section
                className="photo-section ceremony"
                variants={sectionVariants}
                initial="visible"
                whileInView="visible"
                animate="visible"
            >
                <div className="section-content right-image">
                    <div className="section-text">
                        <h2>The Ceremony</h2>
                        <p>Join us for our special moment</p>
                    </div>
                    <div className="section-image">
                        <img
                            src="/images/ceremony.jpg"
                            alt="Ceremony"
                            loading="lazy"
                        />
                    </div>
                </div>
                <div className="wave-divider">
                    <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" />
                    </svg>
                </div>
            </motion.section>
            <SectionDivider style='half-waves' color="#488ea6"/>
            <motion.section
                className="photo-section reception"
                variants={sectionVariants}
                initial="visible"
                whileInView="visible"
                animate="visible"
            >
                <div className="section-content left-image">
                    <div className="section-text">
                        <h2>The Reception</h2>
                        <p>Celebrate with us</p>
                    </div>
                    <div className="section-image">
                        <img
                            src="/images/reception.jpg"
                            alt="Ceremony"
                            loading="lazy"
                        />
                    </div>                </div>
                <div className="wave-divider">
                    <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" />
                    </svg>
                </div>
            </motion.section>

            <motion.section
                className="photo-section memories"
                variants={sectionVariants}
                initial="visible"
                whileInView="visible"
                animate="visible"
            >
                <div className="section-content right-image">
                    <div className="section-text">
                        <h2>Our Story</h2>
                        <p>The journey that brought us here</p>
                    </div>
                    <div className="section-image" style={{ backgroundImage: "url('/images/story.jpg')" }} />
                </div>
                <div className="wave-divider">
                    <svg data-name="Layer 1" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 120" preserveAspectRatio="none">
                        <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z" />
                    </svg>
                </div>
            </motion.section>

            <motion.section
                className="rsvp-section"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
            >
                <h2>RSVP</h2>
                <form className="rsvp-form" onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label htmlFor="name">Full Name</label>
                        <input
                            type="text"
                            id="name"
                            value={formData.name}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    name: e.target.value,
                                })
                            }
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="email">Email</label>
                        <input
                            type="email"
                            id="email"
                            value={formData.email}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    email: e.target.value,
                                })
                            }
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label htmlFor="attending">Will you be attending?</label>
                        <select
                            id="attending"
                            value={formData.attending}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    attending: e.target.value,
                                })
                            }
                        >
                            <option value="yes">Yes, I'll be there!</option>
                            <option value="no">Sorry, I can't make it</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="guests">Number of Guests</label>
                        <select
                            id="guests"
                            value={formData.guests}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    guests: e.target.value,
                                })
                            }
                        >
                            <option value="0">Just me</option>
                            <option value="1">+1</option>
                            <option value="2">+2</option>
                            <option value="3">+3</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label htmlFor="dietary">Dietary Requirements</label>
                        <textarea
                            id="dietary"
                            value={formData.dietary}
                            onChange={(e) =>
                                setFormData({
                                    ...formData,
                                    dietary: e.target.value,
                                })
                            }
                            placeholder="Please let us know of any dietary requirements"
                        />
                    </div>
                    <button type="submit" className="submit-btn">
                        Submit RSVP
                    </button>
                </form>
            </motion.section>
            <motion.div className="site-footer"
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
            >
                <p>Built with ❤️ by Tim · Powered by AWS</p>
            </motion.div>
        </div>
    );
}

export default App;