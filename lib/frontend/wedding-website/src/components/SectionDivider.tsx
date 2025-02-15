import { motion, useScroll } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import './SectionDivider.css'; // Create this CSS file

type DividerStyle = "half-waves" | "waves";

interface SectionDividerProps {
    style?: DividerStyle;
    color?: string;
}

const SectionDivider: React.FC<SectionDividerProps> = ({
    style = "waves",
    color = "#4a5d5a"
}) => {
    const ref = useRef(null);
    const dividerRef = useRef<HTMLDivElement>(null);

    const { scrollY } = useScroll();
    const [lastScrollY, setLastScrollY] = useState(0);
    const [scrollDirection, setScrollDirection] = useState<'up' | 'down'>('down');
    const [position, setPosition] = useState(0);

    const PATTERN_WIDTH = 50;

    useEffect(() => {
        const unsubscribe = scrollY.on("change", (latest) => {
            setScrollDirection(latest > lastScrollY ? 'down' : 'up');
            setLastScrollY(latest);
        });

        return () => unsubscribe();
    }, [scrollY, lastScrollY]);

    useEffect(() => {
    //     let animationFrameId: number;
    //     let lastTime = performance.now();

    //     const animate = (currentTime: number) => {
    //         const deltaTime = currentTime - lastTime;
    //         const baseSpeed = 0.3;
    //         const scrollSpeed = 1.2;

    //         setPosition(prev => {
    //             const speed = scrollY.getVelocity() !== 0
    //                 ? (baseSpeed + scrollSpeed) * (deltaTime / 16.666)
    //                 : baseSpeed * (deltaTime / 16.666);

    //             // Calculate new position and create seamless loop using modulo
    //             let newPosition = scrollDirection === 'down' ? prev + speed : prev - speed;
    //             newPosition = newPosition % -PATTERN_WIDTH;

    //             return newPosition;
    //         });

    //         lastTime = currentTime;
    //         animationFrameId = requestAnimationFrame(animate);
    //     };

        //animationFrameId = requestAnimationFrame(animate);

        // return () => {
        //     cancelAnimationFrame(animationFrameId);
        // };
    }, [scrollDirection, scrollY]);

    const renderDivider = () => {
        switch (style) {
            case "half-waves":
                return (
                    <div className="divider-container half-waves">
                        <motion.div
                            ref={dividerRef}
                            className="divider-motion"
                            style={{
                                x: position,
                                willChange: 'transform'
                            }}
                        >
                            <div
                                className="wave-element"
                                style={{
                                    height: "32px",
                                    maskImage: "url(\"data:image/svg+xml,%3Csvg width='100' height='32' viewBox='0 0 100 32' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 32 Q 25 0, 50 32 T 100 32 L 100 0 L 0 0' fill='black'/%3E%3C/svg%3E\")",
                                    maskSize: "50px 100%",
                                    maskRepeat: "repeat-x",
                                    willChange: 'transform',
                                    backgroundColor: color
                                }}
                            />
                        </motion.div>
                    </div>
                );

            case "waves":
                return (
                    <div className="divider-container waves">
                        <motion.div
                            ref={dividerRef}
                            className="divider-motion"
                            style={{
                                x: position,
                                willChange: 'transform'
                            }}
                        >
                            <div
                                className="wave-element"
                                style={{
                                    height: "32px",
                                    maskImage: "url(\"data:image/svg+xml,%3Csvg width='100' height='32' viewBox='0 0 100 32' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 0 Q 25 32, 50 0 T 100 0 L 100 32 L 0 32' fill='black'/%3E%3C/svg%3E\")",
                                    maskSize: "50px 100%",
                                    maskRepeat: "repeat-x",
                                    marginBottom: "-20px",
                                    willChange: 'transform',
                                    backgroundColor: color
                                }}
                            />
                            <div
                                className="wave-element"
                                style={{
                                    height: "32px",
                                    maskImage: "url(\"data:image/svg+xml,%3Csvg width='100' height='32' viewBox='0 0 100 32' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 32 Q 25 0, 50 32 T 100 32 L 100 0 L 0 0' fill='black'/%3E%3C/svg%3E\")",
                                    maskSize: "50px 100%",
                                    maskRepeat: "repeat-x",
                                    willChange: 'transform',
                                    backgroundColor: color
                                }}
                            />
                        </motion.div>
                    </div>
                );
        }
    };

    return (
        <div
            ref={ref}
            className="divider-wrapper"
        >
            {renderDivider()}
        </div>
    );
};

export default SectionDivider;
