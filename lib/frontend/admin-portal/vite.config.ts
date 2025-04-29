import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";

// https://vite.dev/config/
export default defineConfig({
    plugins: [react()],
    build: {
        target: "es2015",
        minify: "terser",
        cssCodeSplit: true,
        reportCompressedSize: true,
        sourcemap: false,
        terserOptions: {
            compress: {
                drop_console: true,
                drop_debugger: true,
            },
        },
        rollupOptions: {
            output: {
                manualChunks: (id) => {
                    if (
                        id.includes("@mui/material") ||
                        id.includes("@mui/icons-material") ||
                        id.includes("@mui/lab") ||
                        id.includes("@emotion")
                    ) {
                        return "vendor-mui";
                    }
                    if (id.includes("@aws-sdk/")) {
                        return "vendor-aws";
                    }
                    if (id.includes("@auth0/")) {
                        return "vendor-auth";
                    }
                    if (
                        id.includes("/node_modules/react/") ||
                        id.includes("/node_modules/react-dom/")
                    ) {
                        return "vendor-react";
                    }
                    if (id.includes("/node_modules/axios/")) {
                        return "vendor-axios";
                    }
                },
            },
        },
    },
    optimizeDeps: {
        include: [
            "react",
            "react-dom",
            "@mui/material",
            "@mui/icons-material",
            "axios",
        ],
        exclude: ["xlsx"],
    },
});
