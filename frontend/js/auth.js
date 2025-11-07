// Authentication Module

let currentUser = null;

// Check if user is authenticated
async function checkAuth() {
    const token = localStorage.getItem('auth_token');
    
    if (!token) {
        return false;
    }
    
    try {
        const response = await apiRequest('GET', '/api/auth/verify');
        
        if (response.authenticated) {
            currentUser = response.user;
            return true;
        } else {
            localStorage.removeItem('auth_token');
            currentUser = null;
            return false;
        }
    } catch (error) {
        console.error('Auth check error:', error);
        localStorage.removeItem('auth_token');
        currentUser = null;
        return false;
    }
}

// Handle Google Sign In
async function handleGoogleSignIn() {
    showLoading('Connecting to Google...');
    
    try {
        const response = await apiRequest('GET', '/api/auth/google/url');
        
        if (response.url) {
            window.location.href = response.url;
        } else {
            throw new Error('Failed to get Google auth URL');
        }
    } catch (error) {
        hideLoading();
        showToast('Failed to initiate Google sign-in. Please try again.', 'error');
        console.error('Google sign-in error:', error);
    }
}

// Handle OAuth Callback
async function handleOAuthCallback() {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    const error = urlParams.get('error');
    
    if (error) {
        showToast('Authentication cancelled or failed', 'error');
        window.history.replaceState({}, document.title, '/');
        return false;
    }
    
    if (code) {
        showLoading('Completing authentication...');
        
        try {
            const response = await apiRequest('POST', '/api/auth/google/callback', { code });
            
            if (response.success && response.token) {
                localStorage.setItem('auth_token', response.token);
                currentUser = response.user;
                
                window.history.replaceState({}, document.title, '/');
                
                hideLoading();
                showToast(`Welcome, ${currentUser.name}!`, 'success');
                
                return true;
            } else {
                throw new Error('Invalid auth response');
            }
        } catch (error) {
            hideLoading();
            showToast('Authentication failed. Please try again.', 'error');
            console.error('OAuth callback error:', error);
            window.history.replaceState({}, document.title, '/');
            return false;
        }
    }
    
    return false;
}

// Logout
async function logout() {
    showLoading('Signing out...');
    
    try {
        await apiRequest('POST', '/api/auth/logout');
    } catch (error) {
        console.error('Logout error:', error);
    }
    
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user_profile');
    currentUser = null;
    
    hideLoading();
    showPage('landing-page');
    showToast('Signed out successfully', 'success');
}

// Get Current User
function getCurrentUser() {
    return currentUser;
}

// Set up auth event listeners
function setupAuthListeners() {
    document.getElementById('cta-sign-in')?.addEventListener('click', handleGoogleSignIn);
    document.getElementById('cta-sign-in-footer')?.addEventListener('click', handleGoogleSignIn);
}
