import { useRef } from "react";
import "./SectionDivider.css"; // Create this CSS file

interface SectionDividerProps {
    color?: string;
}

const SectionDivider: React.FC<SectionDividerProps> = () => {
    const ref = useRef(null);

    const renderDivider = () => {
        return (
            <div className="divider-container">
                <div className="floral-divider">
                    <img
                        src="/floral-divider-cropped.svg"
                        alt="Floral divider"
                        style={{
                            filter: `brightness(0) saturate(100%) invert(13%) sepia(29%) saturate(4009%) hue-rotate(353deg) brightness(91%) contrast(97%)`,
                            width: "150px",
                            height: "24px",
                        }}
                    />
                </div>
            </div>
        );
    };

    return (
        <div ref={ref} className="divider-wrapper">
            {renderDivider()}
        </div>
    );
};

export default SectionDivider;
