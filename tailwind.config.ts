import type { Config } from "tailwindcss";

export default {
    content: [
        "./app/**/*.{js,ts,jsx,tsx,mdx}",
        "./components/**/*.{js,ts,jsx,tsx,mdx}",
    ],
    theme: {
        extend: {
            colors: {
                background: "var(--background)",
                foreground: "var(--foreground)",
                primary: {
                    DEFAULT: "#6366f1", // Indigo 500
                    hover: "#4f46e5", // Indigo 600
                    foreground: "#ffffff",
                },
                secondary: {
                    DEFAULT: "#1e293b", // Slate 800
                    hover: "#334155", // Slate 700
                    foreground: "#f8fafc", // Slate 50
                },
                accent: {
                    DEFAULT: "#ec4899", // Pink 500
                    hover: "#db2777", // Pink 600
                    foreground: "#ffffff",
                },
                card: {
                    DEFAULT: "rgba(30, 41, 59, 0.7)", // Glassmorphism base
                    foreground: "#f8fafc",
                },
                muted: {
                    DEFAULT: "#64748b", // Slate 500
                    foreground: "#cbd5e1", // Slate 300
                }
            },
            fontFamily: {
                sans: ['var(--font-inter)', 'sans-serif'],
            },
            backdropBlur: {
                xs: '2px',
            }
        },
    },
    plugins: [],
} satisfies Config;
