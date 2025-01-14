// import { defineConfig } from "vite";

// export default defineConfig({
//     define: {
//         global: "window",
//     },
// });
// window.global ||= window;
import React from "react";
import ReactDOM from "react-dom";
import App from "./App";
import { createRoot } from "react-dom/client";
import { ThemeProvider, CssBaseline } from '@mui/material';
import { theme } from './theme';

const root = createRoot(document.getElementById("root")!);

root.render(
    <React.StrictMode>
        <ThemeProvider theme={theme}>
            <CssBaseline />
            <App />
        </ThemeProvider>
    </React.StrictMode>
);

// ReactDOM.render(
//     <React.StrictMode>
//         <App />
//     </React.StrictMode>,
//     document.getElementById("root")
// );

// React.createRoot;
