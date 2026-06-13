import type { Config } from "tailwindcss";

const config: Config = {
    // darkMode: ["class"],
    content: ["./pages/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./app/**/*.{ts,tsx}"],
    theme: {
        extend: {
            colors: {
                gold: {
                    400: "#f5c842",
                    500: "#e8a000",
                    600: "#c47f00",
                },
                surface: {
                    50: "#1a1a1a",
                    100: "#141414",
                    200: "#111111",
                    900: "#0a0a0a",
                },
            },
            fontFamily: {
                sans: ["Vazirmatn", "sans-serif"],
            },
            animation: {
                "fade-in": "fadeIn 0.4s ease-out",
                "slide-up": "slideUp 0.3s ease-out",
                "pulse-slow": "pulse 3s infinite",
            },
            keyframes: {
                fadeIn: {
                    "0%": { opacity: "0" },
                    "100%": { opacity: "1" },
                },
                slideUp: {
                    "0%": { opacity: "0", transform: "translateY(10px)" },
                    "100%": { opacity: "1", transform: "translateY(0)" },
                },
            },
        },
    },
    plugins: [
        // require("tailwindcss-animate"),
        function ({ addUtilities }: any) {
            addUtilities({
                ".scrollbar-hide": {
                    "-ms-overflow-style": "none",
                    "scrollbar-width": "none",
                    "&::-webkit-scrollbar": { display: "none" },
                },
            });
        },
    ],
};

export default config;
