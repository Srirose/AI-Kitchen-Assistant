export const getInitialTheme = () => {
    try {
        if (typeof window !== 'undefined' && window.localStorage) {
            const storedPrefs = window.localStorage.getItem('theme');
            if (typeof storedPrefs === 'string') return storedPrefs;
        }
    } catch (e) {
        console.warn('Storage access denied.');
    }
    return 'light';
};

export const applyTheme = (theme) => {
    try {
        const root = window.document.documentElement;
        if (theme === 'dark') {
            root.classList.add('dark');
            root.classList.remove('light');
        } else {
            root.classList.add('light');
            root.classList.remove('dark');
        }
        localStorage.setItem('theme', theme);
    } catch (e) { }
};