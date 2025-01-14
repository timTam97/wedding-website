import React from "react";
import { Box } from "@mui/material";

const icons = ["💒", "💑", "💐", "🎊", "💍"];
export const FloatingIcons: React.FC = () => {
    return (
        <>
            {icons.map((icon, index) => (
                <Box
                    key={index}
                    sx={{
                        position: "fixed",
                        fontSize: "2rem",
                        opacity: 0.03,
                        animation: `float ${3 + index}s ease-in-out infinite`,
                        zIndex: -1,
                        left: `${(index + 1) * 20}%`,
                        top: `${(index + 1) * 15}%`,
                        "@keyframes float": {
                            "0%": {
                                transform: "translateY(0px) rotate(0deg)",
                            },
                            "50%": {
                                transform: "translateY(-20px) rotate(10deg)",
                            },
                            "100%": {
                                transform: "translateY(0px) rotate(0deg)",
                            },
                        },
                    }}
                >
                    {icon}
                </Box>
            ))}
        </>
    );
};
