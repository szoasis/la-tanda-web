/**
 * LA TANDA - Theme Toggle Module
 * Handles dark/light theme switching with localStorage persistence
 * and respects prefers-color-scheme on first visit
 */

const ThemeToggle = (function() {
    const STORAGE_KEY = 'lt-theme';
    const DARK_ICON = 'fa-moon';
    const LIGHT_ICON = 'fa-sun';
    const THEME_CSS = 'css/theme-light.css';
    
    let cssLoaded = false;
    
    /**
     * Load theme CSS file
     */
    async function loadThemeCSS() {
        if (cssLoaded) return;
        
        try {
            const link = document.createElement('link');
            link.rel = 'stylesheet';
            link.href = THEME_CSS;
            document.head.appendChild(link);
            cssLoaded = true;
        } catch (err) {
            console.warn('Failed to load theme CSS:', err);
        }
    }
    
    /**
     * Get the theme preference
     * Priority: localStorage > system preference
     */
    function getTheme() {
        const stored = localStorage.getItem(STORAGE_KEY);
        if (stored) return stored;
        
        // Check system preference on first visit
        if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
            return 'light';
        }
        return 'dark';
    }
    
    /**
     * Apply theme to the document
     */
    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem(STORAGE_KEY, theme);
        
        // Update icon
        const icon = document.getElementById('themeIcon');
        if (icon) {
            icon.classList.remove(DARK_ICON, LIGHT_ICON);
            icon.classList.add(theme === 'light' ? LIGHT_ICON : DARK_ICON);
        }
    }
    
    /**
     * Toggle between dark and light themes
     */
    async function toggle() {
        const current = getTheme();
        const newTheme = current === 'dark' ? 'light' : 'dark';
        
        // Load CSS if switching to light for first time
        if (newTheme === 'light' && !cssLoaded) {
            await loadThemeCSS();
        }
        
        applyTheme(newTheme);
    }
    
    /**
     * Initialize the theme toggle
     */
    async function init() {
        // Load theme CSS if user has light preference stored
        const theme = getTheme();
        if (theme === 'light') {
            await loadThemeCSS();
        }
        
        // Apply theme immediately to prevent flash
        applyTheme(theme);
        
        // Listen for toggle button clicks
        const toggleBtn = document.getElementById('themeToggle');
        if (toggleBtn) {
            toggleBtn.addEventListener('click', toggle);
        }
        
        // Listen for system theme changes
        if (window.matchMedia) {
            window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', async (e) => {
                // Only apply if no stored preference
                if (!localStorage.getItem(STORAGE_KEY)) {
                    const newTheme = e.matches ? 'dark' : 'light';
                    if (newTheme === 'light') {
                        await loadThemeCSS();
                    }
                    applyTheme(newTheme);
                }
            });
        }
    }
    
    // Auto-init when DOM is ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
    
    return {
        toggle,
        getTheme,
        applyTheme,
        init
    };
})();
