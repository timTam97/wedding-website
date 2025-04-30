import React, { useEffect, useState, useMemo } from "react";
import App from "./App";
import { createRoot } from "react-dom/client";
import { ThemeProvider } from "@mui/material/styles";
import useMediaQuery from "@mui/material/useMediaQuery";
import CssBaseline from "@mui/material/CssBaseline";
import CircularProgress from "@mui/material/CircularProgress";
import Box from "@mui/material/Box";
import { Auth0Provider, withAuthenticationRequired } from "@auth0/auth0-react";
import { createAppTheme } from "./theme";
import axios from "axios";

export interface ConfigSettings {
    identityPoolId: string;
    clientId: string;
    auth0Domain: string;
    tableName: string;
}

const AppWrapper: React.FC = () => {
    const [settings, setSettings] = useState<ConfigSettings | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Detect user's system preference for dark mode
    const prefersDarkMode = useMediaQuery("(prefers-color-scheme: dark)");

    // Create theme based on system preference
    const theme = useMemo(() => {
        const mode = prefersDarkMode ? "dark" : "light";
        console.log(`System preference detected: ${mode} mode`);
        return createAppTheme(mode);
    }, [prefersDarkMode]);

    useEffect(() => {
        const loadSettings = async () => {
            try {
                const response = await axios.get<ConfigSettings>(
                    `${window.location.origin}/settings.json`
                );
                setSettings(response.data);
            } catch (err) {
                setError("Failed to load settings");
                console.error("Error loading settings:", err);
            }
        };

        loadSettings();
    }, []);

    if (error) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <div>Error: {error}</div>
            </Box>
        );
    }

    if (!settings) {
        return (
            <Box
                display="flex"
                justifyContent="center"
                alignItems="center"
                minHeight="100vh"
            >
                <CircularProgress />
            </Box>
        );
    }

    const ProtectedApp = withAuthenticationRequired(App);

    return (
        <Auth0Provider
            domain={settings.auth0Domain}
            clientId={settings.clientId}
            authorizationParams={{
                redirect_uri: window.location.origin,
            }}
        >
            <React.StrictMode>
                <ThemeProvider theme={theme}>
                    <CssBaseline />
                    <ProtectedApp />
                </ThemeProvider>
            </React.StrictMode>
        </Auth0Provider>
    );
};

const root = createRoot(document.getElementById("root")!);
root.render(<AppWrapper />);
