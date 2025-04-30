import { createTheme, Theme } from "@mui/material/styles";
import { ThemeOptions } from "@mui/material/styles";

type AppThemeMode = "light" | "dark";

// Define the light mode palette
const lightPalette = {
    mode: "light" as const,
    primary: {
        main: "#3498db",
        light: "#34495e",
        dark: "#2c3e50",
    },
    secondary: {
        main: "#e74c3c",
        light: "#e67e22",
        dark: "#c0392b",
    },
    background: {
        default: "#ecf0f1",
        paper: "#ffffff",
    },
    text: {
        primary: "#2c3e50",
        secondary: "#7f8c8d",
    },
};

// Define the dark mode palette
const darkPalette = {
    mode: "dark" as const,
    primary: {
        main: "#63b3ed", // Lighter blue for dark mode
        light: "#4a69bd",
        dark: "#3498db",
    },
    secondary: {
        main: "#ff6b6b", // Adjusted red for dark mode
        light: "#ff7f50",
        dark: "#e74c3c",
    },
    background: {
        default: "#121212", // Dark background
        paper: "#1e1e1e", // Slightly lighter for paper elements
    },
    text: {
        primary: "#ecf0f1", // Light text for dark backgrounds
        secondary: "#bdc3c7",
    },
};

// Create theme components based on mode
const getThemeOptions = (mode: AppThemeMode): ThemeOptions => ({
    breakpoints: {
        values: {
            xs: 0,
            sm: 600,
            md: 960,
            lg: 1280,
            xl: 1920,
        },
    },
    shape: {
        borderRadius: 8,
    },
    palette: mode === "light" ? lightPalette : darkPalette,
    typography: {
        fontFamily: '"Roboto", "Helvetica", "Arial", sans-serif',
        h1: {
            fontSize: "2.5rem",
            fontWeight: 600,
            marginBottom: "2rem",
        },
        h2: {
            fontSize: "2rem",
            fontWeight: 500,
            marginBottom: "1.5rem",
        },
        h4: {
            fontSize: "1.5rem",
            fontWeight: 500,
            marginBottom: "1rem",
        },
    },
    components: {
        MuiPaper: {
            styleOverrides: {
                root: {},
            },
        },
        MuiTableContainer: {
            styleOverrides: {
                root: {
                    margin: "1rem 0",
                },
            },
        },
        MuiTableHead: {
            styleOverrides: {
                root: {
                    backgroundColor: mode === "light" ? "#f8f9fa" : "#333333",
                    "& .MuiTableCell-root": {
                        fontWeight: 600,
                        color: mode === "light" ? "#2c3e50" : "#ecf0f1",
                    },
                },
            },
        },
        MuiTableBody: {
            styleOverrides: {
                root: {
                    "& .MuiTableRow-root:not(.group-header-row):nth-of-type(odd)":
                        {
                            backgroundColor:
                                mode === "light"
                                    ? "rgba(0, 0, 0, 0.02)"
                                    : "rgba(255, 255, 255, 0.03)",
                        },
                    "& .group-header-row": {
                        backgroundColor:
                            mode === "light" ? "#f8f9fa" : "#333333",
                    },
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {
                root: {},
            },
        },
        MuiTableCell: {
            styleOverrides: {
                root: {
                    padding: "16px",
                    fontSize: "0.95rem",
                },
            },
        },
        MuiButton: {
            styleOverrides: {
                root: {
                    textTransform: "none",
                    borderRadius: 8,
                    padding: "8px 16px",
                },
            },
        },
        MuiCard: {
            styleOverrides: {
                root: {
                    borderRadius: 12,
                },
            },
        },
        MuiCssBaseline: {
            styleOverrides: {
                body: {
                    transition: "background-color 0.3s, color 0.3s",
                },
            },
        },
    },
});

// Create theme based on mode
export const createAppTheme = (mode: AppThemeMode): Theme => {
    return createTheme(getThemeOptions(mode));
};

// Fallback for backward compatibility
export const theme = createAppTheme("light");
