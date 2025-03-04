import { createTheme } from "@mui/material/styles";

export const theme = createTheme({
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
    palette: {
        mode: "light",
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
    },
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
            styleOverrides: {},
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
                    backgroundColor: "#f8f9fa",
                    "& .MuiTableCell-root": {
                        fontWeight: 600,
                        color: "#2c3e50",
                    },
                },
            },
        },
        MuiTableBody: {
            styleOverrides: {
                root: {
                    "& .MuiTableRow-root:nth-of-type(odd)": {
                        backgroundColor: "rgba(0, 0, 0, 0.02)",
                    },
                },
            },
        },
        MuiTableRow: {
            styleOverrides: {},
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
    },
});
