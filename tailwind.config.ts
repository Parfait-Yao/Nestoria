import type { Config } from "tailwindcss";

const alpha = (variable: string) => `hsl(var(${variable}) / <alpha-value>)`;

const config: Config = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 4px)",
        sm: "calc(var(--radius) - 8px)",
      },
      colors: {
        background: alpha("--background"),
        foreground: alpha("--foreground"),
        card: {
          DEFAULT: alpha("--card"),
          foreground: alpha("--card-foreground"),
        },
        popover: {
          DEFAULT: alpha("--popover"),
          foreground: alpha("--popover-foreground"),
        },
        primary: {
          DEFAULT: alpha("--primary"),
          foreground: alpha("--primary-foreground"),
        },
        secondary: {
          DEFAULT: alpha("--secondary"),
          foreground: alpha("--secondary-foreground"),
        },
        muted: {
          DEFAULT: alpha("--muted"),
          foreground: alpha("--muted-foreground"),
        },
        accent: {
          DEFAULT: alpha("--accent"),
          foreground: alpha("--accent-foreground"),
        },
        destructive: {
          DEFAULT: alpha("--destructive"),
          foreground: alpha("--destructive-foreground"),
        },
        success: {
          DEFAULT: alpha("--success"),
          foreground: alpha("--success-foreground"),
        },
        warning: {
          DEFAULT: alpha("--warning"),
          foreground: alpha("--warning-foreground"),
        },
        info: {
          DEFAULT: alpha("--info"),
          foreground: alpha("--info-foreground"),
        },
        border: alpha("--border"),
        input: alpha("--input"),
        ring: alpha("--ring"),
        chart: {
          1: alpha("--chart-1"),
          2: alpha("--chart-2"),
          3: alpha("--chart-3"),
          4: alpha("--chart-4"),
          5: alpha("--chart-5"),
        },
        sidebar: {
          DEFAULT: alpha("--sidebar"),
          foreground: alpha("--sidebar-foreground"),
          primary: alpha("--sidebar-primary"),
          "primary-foreground": alpha("--sidebar-primary-foreground"),
          accent: alpha("--sidebar-accent"),
          "accent-foreground": alpha("--sidebar-accent-foreground"),
          border: alpha("--sidebar-border"),
          ring: alpha("--sidebar-ring"),
        },

        // Raw brand ramps — fixed values, not palette/mode dependent.
        // Used for fine-grained utilities (bg-terracotta-100, text-indigo-700...)
        // The active "primary"/"secondary" tokens above are drawn from these.
        indigo: {
          50: "#f4f4fb", 100: "#eae9f7", 200: "#c9c5f1", 300: "#978df6",
          400: "#6759f2", 500: "#4F3FF0", 600: "#2411de", 700: "#1e0eb8",
          800: "#180c97", 900: "#180e76", 950: "#110b46",
        },
        terracotta: {
          50: "#faf6f5", 100: "#f5edeb", 200: "#ebd3cb", 300: "#e7af9c",
          400: "#dd8a6f", 500: "#d36846", 600: "#C1522E", 700: "#a14426",
          800: "#84381f", 900: "#682f1d", 950: "#3e1e13",
        },
        sable: {
          50: "#faf8f5", 100: "#f5f0eb", 200: "#eaddcc", 300: "#e6c59e",
          400: "#D9A86C", 500: "#d09349", 600: "#be7f31", 700: "#9e6929",
          800: "#825622", 900: "#66461e", 950: "#3d2b14",
        },
        amber: {
          50: "#fbf8f4", 100: "#f7f1e8", 200: "#f2e0c5", 300: "#f7cd8c",
          400: "#f4b658", 500: "#F2A93B", 600: "#e18d0f", 700: "#bb750c",
          800: "#99600a", 900: "#784d0d", 950: "#472f0a",
        },
        teal: {
          50: "#f4fafa", 100: "#eaf6f4", 200: "#c8eeea", 300: "#95efe4",
          400: "#64e7d8", 500: "#38e1cc", 600: "#20d0bb", 700: "#1aad9b",
          800: "#168e7f", 900: "#12766A", 950: "#0f423c",
        },
        neutral: {
          50: "#f8f7f7", 100: "#f1f0ef", 200: "#dedcd9", 300: "#c6c3bd",
          400: "#aca79f", 500: "#948e84", 600: "#8A8378", 700: "#6b655c",
          800: "#57534c", 900: "#47433e", 950: "#2c2926",
        },

        // Deterministic user-avatar backgrounds (see src/lib/avatar-color.ts)
        avatar: {
          1: "#bd5732", 2: "#916e27", 3: "#23855c", 4: "#247f89",
          5: "#2f79b1", 6: "#4c3ecc", 7: "#9c3ecc", 8: "#cc3e76",
        },
      },
      boxShadow: {
        soft: "0 2px 8px -2px rgb(0 0 0 / 0.06), 0 4px 16px -4px rgb(0 0 0 / 0.08)",
        "soft-lg": "0 8px 24px -4px rgb(0 0 0 / 0.10), 0 16px 40px -8px rgb(0 0 0 / 0.12)",
        glass: "0 8px 32px 0 rgb(0 0 0 / 0.10)",
        glow: "0 0 0 1px hsl(var(--primary) / 0.15), 0 8px 24px -4px hsl(var(--primary) / 0.35)",
      },
      backgroundImage: {
        mesh:
          "radial-gradient(at 15% 20%, hsl(var(--gradient-1)) 0px, transparent 55%)," +
          "radial-gradient(at 85% 10%, hsl(var(--gradient-2)) 0px, transparent 50%)," +
          "radial-gradient(at 50% 90%, hsl(var(--gradient-3)) 0px, transparent 55%)",
        shimmer: "linear-gradient(110deg, transparent 40%, hsl(var(--foreground) / 0.06) 50%, transparent 60%)",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        float: {
          "0%, 100%": { transform: "translateY(0) scale(1)" },
          "50%": { transform: "translateY(-16px) scale(1.03)" },
        },
        "heart-pop": {
          "0%": { transform: "scale(1)" },
          "35%": { transform: "scale(1.35)" },
          "60%": { transform: "scale(0.92)" },
          "100%": { transform: "scale(1)" },
        },
      },
      animation: {
        shimmer: "shimmer 2.2s linear infinite",
        float: "float 9s ease-in-out infinite",
        "float-delayed": "float 9s ease-in-out infinite 3s",
        "heart-pop": "heart-pop 0.4s ease-in-out",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
export default config;
