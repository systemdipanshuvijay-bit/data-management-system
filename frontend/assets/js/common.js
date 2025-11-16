// Common utility functions for frontend

// Show toast notification
function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toast-container') || createToastContainer();
    
    const toast = document.createElement('div');
    toast.className = `toast align-items-center text-white bg-${type === 'success' ? 'success' : type === 'error' ? 'danger' : 'warning'} border-0`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
    toast.innerHTML = `
        <div class="d-flex">
            <div class="toast-body">
                ${message}
            </div>
            <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast"></button>
        </div>
    `;
    
    toastContainer.appendChild(toast);
    const bsToast = new bootstrap.Toast(toast);
    bsToast.show();
    
    toast.addEventListener('hidden.bs.toast', () => {
        toast.remove();
    });
}

function createToastContainer() {
    const container = document.createElement('div');
    container.id = 'toast-container';
    container.className = 'toast-container position-fixed top-0 end-0 p-3';
    container.style.zIndex = '9999';
    document.body.appendChild(container);
    return container;
}

// Format date
function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
}

// Format date only
function formatDateOnly(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString();
}

// Handle API errors
function handleError(error, defaultMessage = 'An error occurred') {
    console.error('Error:', error);
    const message = error.message || defaultMessage;
    showToast(message, 'error');
}

// Confirm dialog
function confirmAction(message) {
    return confirm(message);
}

// Loading state
function setLoading(button, loading = true) {
    if (loading) {
        button.dataset.originalText = button.innerHTML;
        button.disabled = true;
        button.innerHTML = '<span class="spinner-border spinner-border-sm" role="status"></span> Loading...';
    } else {
        button.disabled = false;
        button.innerHTML = button.dataset.originalText || button.innerHTML;
    }
}

// Logout function
async function handleLogout() {
    try {
        const response = await fetch('/api/auth/logout', {
            method: 'POST'
        });
        if (response.ok) {
            window.location.href = '/';
        }
    } catch (error) {
        handleError(error, 'Logout failed');
    }
}

// Display username
async function displayUsername() {
    try {
        const response = await fetch('/api/auth/user');
        const data = await response.json();
        if (data.username) {
            const usernameElements = document.querySelectorAll('#username-display');
            usernameElements.forEach(el => {
                el.textContent = data.username;
            });
        }
    } catch (error) {
        console.error('Error fetching user data:', error);
    }
}

// Update current time
function updateCurrentTime() {
    const timeElement = document.getElementById('current-time');
    if (timeElement) {
        const now = new Date();
        timeElement.textContent = now.toLocaleString();
    }
}

// Setup sidebar toggle
function setupSidebar() {
    const sidebarToggle = document.getElementById('sidebar-toggle');
    if (sidebarToggle) {
        sidebarToggle.addEventListener('click', () => {
            document.getElementById('sidebar')?.classList.toggle('collapsed');
            document.getElementById('main-content')?.classList.toggle('expanded');
        });
    }
}

// Setup logout buttons
function setupLogoutButtons() {
    const logoutButtons = document.querySelectorAll('#logout-btn, #logout-link');
    logoutButtons.forEach(button => {
        button.addEventListener('click', async (e) => {
            e.preventDefault();
            await handleLogout();
        });
    });
}

// Initialize common functionality
function initCommon() {
    displayUsername();
    updateCurrentTime();
    setInterval(updateCurrentTime, 1000);
    setupSidebar();
    setupLogoutButtons();
}

// Export functions
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        showToast,
        formatDate,
        formatDateOnly,
        handleError,
        confirmAction,
        setLoading,
        handleLogout,
        displayUsername,
        updateCurrentTime,
        setupSidebar,
        setupLogoutButtons,
        initCommon
    };
}
