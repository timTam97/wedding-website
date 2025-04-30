import React, {
    createContext,
    useContext,
    useState,
    useEffect,
    useRef,
} from "react";
import { ThemeProvider as MUIThemeProvider } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import CssBaseline from "@mui/material/CssBaseline";
import { createAppTheme } from "../theme";

type ThemeMode = "light" | "dark";

interface ThemeContextType {
    mode: ThemeMode;
}

const ThemeContext = createContext<ThemeContextType>({ mode: "light" });

export const useThemeContext = () => useContext(ThemeContext);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
    children,
}) => {
    // Detect system preference
    const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");

    // Store current mode in state
    const [mode, setMode] = useState<ThemeMode>(
        prefersDarkMode ? "dark" : "light"
    );

    // Store scroll position before theme change
    const scrollPositionRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

    // Create the theme object based on current mode
    const theme = React.useMemo(() => createAppTheme(mode), [mode]);

    // Watch for system preference changes and update theme
    // Apply the theme change without losing scroll position
    useEffect(() => {
        const handleThemeChange = () => {
            // Save the current scroll position before any theme change
            scrollPositionRef.current = {
                x: window.scrollX,
                y: window.scrollY,
            };

            // Check if theme needs updating
            const newMode = prefersDarkMode ? "dark" : "light";
            if (newMode !== mode) {
                // Apply the change using a microtask to avoid visible reflow
                Promise.resolve().then(() => {
                    setMode(newMode);

                    // Restore scroll position immediately after state update
                    // and wrap in RAF to ensure it happens after rendering
                    requestAnimationFrame(() => {
                        // Double RAF gives the browser time to complete any repaints
                        requestAnimationFrame(() => {
                            if (document.documentElement) {
                                // Prevent scroll event listeners from firing during this change
                                const scrollRestoration =
                                    history.scrollRestoration;
                                history.scrollRestoration = "manual";

                                window.scrollTo({
                                    top: scrollPositionRef.current.y,
                                    left: scrollPositionRef.current.x,
                                    behavior: "auto", // Use 'auto' to avoid smooth scrolling
                                });

                                // Restore scroll behavior
                                history.scrollRestoration = scrollRestoration;
                            }
                        });
                    });
                });
            }
        };

        handleThemeChange();

        // Register media query listener for system preference changes
        const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
        const handler = () => handleThemeChange();

        // Modern browsers support addEventListener on matchMedia
        if (mediaQuery.addEventListener) {
            mediaQuery.addEventListener("change", handler);
            return () => mediaQuery.removeEventListener("change", handler);
        }
    }, [prefersDarkMode, mode]);

    return (
        <ThemeContext.Provider value={{ mode }}>
            <MUIThemeProvider theme={theme}>
                <CssBaseline />
                {children}
            </MUIThemeProvider>
        </ThemeContext.Provider>
    );
};
