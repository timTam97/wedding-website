import { motion } from "motion/react";
import "./MapSection.css";

interface MapSectionProps {
    id?: string;
}

const MapSection: React.FC<MapSectionProps> = ({ id }) => {
    return (
        <motion.section
            id={id}
            className="map-section"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
        >
            <h2>Location</h2>
            <div className="map-container">
                <div className="map-wrapper">
                    <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3150.969926424813!2d145.35675949999998!3d-37.8375899!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x6ad6250a42161237%3A0xde7d1fede6de6b3!2sTatra%20Receptions!5e0!3m2!1sen!2sau!4v1740187808968!5m2!1sen!2sau"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="eager"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Wedding Venue Location"
                    />
                </div>
                <div className="venue-info">
                    <h3>Tatra Receptions</h3>
                    <p>
                        1401-1403 Mount Dandenong Tourist Rd
                        <br />
                        Mount Dandenong VIC 3767
                    </p>
                    <a
                        href="https://maps.google.com/?q=Tatra+Receptions+Mount+Dandenong"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="directions-button"
                    >
                        Get Directions
                    </a>
                </div>
            </div>
        </motion.section>
    );
}

export default MapSection;
