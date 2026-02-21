import type { Config } from "tailwindcss";
import tailwindcssAnimate from "tailwindcss-animate";

const config: Config = {
    darkMode: "class",
    content: [
    "./features/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
		fontFamily: {
      cyber: ['JetBrains Mono', 'Cascadia Code', 'Fira Code', 'monospace'],
      arabic: ['Cairo', 'sans-serif'],
      mono: ['JetBrains Mono', 'monospace'],
    },
  	extend: {
			
  		colors: {
  			background: 'hsl(var(--background))',
  			foreground: 'hsl(var(--foreground))',
  			card: {
  				DEFAULT: 'hsl(var(--card))',
  				foreground: 'hsl(var(--card-foreground))'
  			},
  			popover: {
  				DEFAULT: 'hsl(var(--popover))',
  				foreground: 'hsl(var(--popover-foreground))'
  			},
  			primary: {
  				DEFAULT: 'hsl(var(--primary))',
  				foreground: 'hsl(var(--primary-foreground))'
  			},
  			secondary: {
  				DEFAULT: 'hsl(var(--secondary))',
  				foreground: 'hsl(var(--secondary-foreground))'
  			},
  			muted: {
  				DEFAULT: 'hsl(var(--muted))',
  				foreground: 'hsl(var(--muted-foreground))'
  			},
  			accent: {
  				DEFAULT: 'hsl(var(--accent))',
  				foreground: 'hsl(var(--accent-foreground))'
  			},
  			destructive: {
  				DEFAULT: 'hsl(var(--destructive))',
  				foreground: 'hsl(var(--destructive-foreground))'
  			},
  			border: 'hsl(var(--border))',
  			input: 'hsl(var(--input))',
  			ring: 'hsl(var(--ring))',
  			chart: {
  				'1': 'hsl(var(--chart-1))',
  				'2': 'hsl(var(--chart-2))',
  				'3': 'hsl(var(--chart-3))',
  				'4': 'hsl(var(--chart-4))',
  				'5': 'hsl(var(--chart-5))'
  			}
  		},
  		borderRadius: {
  			lg: 'var(--radius)',
  			md: 'calc(var(--radius) - 2px)',
  			sm: 'calc(var(--radius) - 4px)'
  		},

		// animation: {
    //   scanline: 'scanline 10s linear infinite',
    //   'pulse-glow': 'pulseGlow 2s ease-in-out infinite',
    //   flicker: 'flicker 3s linear infinite',
    //   'matrix-fall': 'matrixFall 20s linear infinite',
    //   'hack-in': 'hackIn 0.5s ease-out forwards',
    //   progress: 'progress 2s ease-in-out infinite',
    //   'theme-switch': 'themeSwitch 0.3s ease-out',
    // },

    keyframes: {
      scanline: {
        '0%': { transform: 'translateY(-100%)' },
        '100%': { transform: 'translateY(100vh)' },
      },
      pulseGlow: {
        '0%, 100%': { boxShadow: '0 0 20px rgba(255, 0, 0, 0.3)' },
        '50%': { boxShadow: '0 0 40px rgba(255, 0, 0, 0.5)' },
      },
      flicker: {
        '0%, 19.999%, 22%, 62.999%, 64%, 64.999%, 72%, 100%': { opacity: '1' },
        '20%, 21.999%, 63%, 63.999%, 65%, 71.999%': { opacity: '0.8' },
      },
      matrixFall: {
        '0%': { transform: 'translateY(-100%)', opacity: '0' },
        '5%': { opacity: '0.7' },
        '90%': { opacity: '0.7' },
        '100%': { transform: 'translateY(100vh)', opacity: '0' },
      },
      hackIn: {
        '0%': { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)', opacity: '0' },
        '100%': { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', opacity: '1' },
      },
      progress: {
        '0%': { width: '0%' },
        '100%': { width: '100%' },
      },
      themeSwitch: {
        '0%': { opacity: '0.5', transform: 'scale(0.95)' },
        '100%': { opacity: '1', transform: 'scale(1)' },
      },}
  	}

  },
  plugins: [tailwindcssAnimate],
};
export default config;
