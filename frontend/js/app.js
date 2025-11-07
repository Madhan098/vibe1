// Main Application Entry Point

(async function initApp() {
    console.log('CodeMind PWA Initializing...');
    
    // Setup authentication listeners
    setupAuthListeners();
    
    // Check for OAuth callback
    const urlParams = new URLSearchParams(window.location.search);
    if (urlParams.has('code')) {
        const authSuccess = await handleOAuthCallback();
        
        if (authSuccess) {
            // Check if user has completed onboarding
            try {
                const profile = await apiRequest('GET', '/api/profile');
                
                if (!profile || !profile.experience_level) {
                    // User needs to complete onboarding
                    startOnboarding();
                } else {
                    // User has completed onboarding, go to dashboard
                    await loadDashboard();
                }
            } catch (error) {
                console.error('Profile check error:', error);
                // Assume onboarding needed
                startOnboarding();
            }
        }
        return;
    }
    
    // Check if user is already authenticated
    const isAuthenticated = await checkAuth();
    
    if (isAuthenticated) {
        // Check if user has completed onboarding
        try {
            const profile = await apiRequest('GET', '/api/profile');
            
            if (!profile || !profile.experience_level) {
                // User needs to complete onboarding
                startOnboarding();
            } else {
                // User has completed onboarding, go to dashboard
                await loadDashboard();
            }
        } catch (error) {
            console.error('Profile check error:', error);
            // Assume onboarding needed if user is authenticated
            startOnboarding();
        }
    } else {
        // Show landing page
        showPage('landing-page');
    }
    
    // Initialize PWA install prompt
    setupPWAInstallPrompt();
})();

// PWA Install Prompt
let deferredPrompt = null;

function setupPWAInstallPrompt() {
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button if needed
        showInstallButton();
    });
    
    window.addEventListener('appinstalled', () => {
        console.log('PWA installed');
        deferredPrompt = null;
        showToast('CodeMind installed successfully!', 'success');
    });
}

function showInstallButton() {
    // Could add an install button to the UI
    console.log('PWA install available');
}

async function installPWA() {
    if (!deferredPrompt) {
        showToast('App is already installed or not available for installation', 'info');
        return;
    }
    
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
        console.log('User accepted PWA install');
    }
    
    deferredPrompt = null;
}

// Handle offline/online status
window.addEventListener('online', () => {
    showToast('You are back online!', 'success');
});

window.addEventListener('offline', () => {
    showToast('You are offline. Some features may be limited.', 'warning');
});

// Global error handler
window.addEventListener('error', (event) => {
    console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
    console.error('Unhandled promise rejection:', event.reason);
});

console.log('CodeMind PWA Ready');
