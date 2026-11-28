module.exports = {
  content: ["./wwwroot/**/*.html", "./wwwroot/**/*.js"],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                brand: {
                    blue: '#003AB8',
                    blueHover: '#002f96',
                    yellow: '#FFC300',
                    yellowAlt: '#FFC400',
                    yellowHover: '#e6b000',
                    tint: '#EEF3FF',
                    bg: '#F7F9FD',
                    border: '#E6E6E6',
                    dark: '#111827',
                    muted: '#657085'
                }
            },
            boxShadow: {
                'card': '0 4px 20px -2px rgba(0, 58, 184, 0.05), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
                'floating': '0 10px 25px -5px rgba(0, 58, 184, 0.12), 0 8px 10px -6px rgba(0, 0, 0, 0.04)'
            }
        }
    }
};

