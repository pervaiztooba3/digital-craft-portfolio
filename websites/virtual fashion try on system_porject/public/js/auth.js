document.addEventListener('DOMContentLoaded', () => {
    checkAuthStatus();
    setupAuthForms();
});

// Check if user is logged in and adjust navbar accordingly
async function checkAuthStatus() {
    try {
        const response = await fetch('/api/auth/status');
        const data = await response.json();
        const navAuthActions = document.getElementById('nav-auth-actions');

        if (!navAuthActions) return;

        if (data.loggedIn) {
            navAuthActions.innerHTML = `
                <div class="user-menu">
                    <span class="user-tag"><i class="fa-regular fa-user"></i> Hello, <strong>${data.username}</strong></span>
                    <button onclick="handleLogout()" class="btn btn-secondary" style="padding: 8px 16px; font-size: 13px;">Logout</button>
                </div>
            `;
            // If we are on login or register page, redirect logged-in user to tryon or home
            const currentPath = window.location.pathname;
            if (currentPath.includes('login.html') || currentPath.includes('register.html')) {
                window.location.href = 'tryon.html';
            }
        } else {
            navAuthActions.innerHTML = `
                <a href="login.html" class="btn btn-secondary">Login</a>
                <a href="register.html" class="btn btn-primary">Register</a>
            `;
        }
    } catch (error) {
        console.error('Session check failed:', error);
    }
}

// Handle login and registration form inputs
function setupAuthForms() {
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    const authAlert = document.getElementById('auth-alert');

    // Helper to show alert
    const showAlert = (message, type) => {
        if (!authAlert) return;
        authAlert.textContent = message;
        authAlert.className = 'form-alert';
        if (type === 'success') {
            authAlert.classList.add('form-alert-success');
        } else {
            authAlert.classList.add('form-alert-error');
        }
        authAlert.style.display = 'block';
    };

    // Registration Handler
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            authAlert.style.display = 'none';

            const username = document.getElementById('register-username').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;
            const confirmPassword = document.getElementById('register-confirm-password').value;

            if (!username || !email || !password) {
                showAlert('Please fill in all fields.', 'error');
                return;
            }

            if (password !== confirmPassword) {
                showAlert('Passwords do not match.', 'error');
                return;
            }

            try {
                const response = await fetch('/api/auth/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, email, password })
                });

                const data = await response.json();

                if (data.success) {
                    showAlert('Registration successful! Redirecting to login...', 'success');
                    setTimeout(() => {
                        window.location.href = 'login.html';
                    }, 2000);
                } else {
                    showAlert(data.error || 'Registration failed.', 'error');
                }
            } catch (error) {
                showAlert('Server connection error. Make sure backend is running.', 'error');
                console.error(error);
            }
        });
    }

    // Login Handler
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            authAlert.style.display = 'none';

            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;

            if (!email || !password) {
                showAlert('Please fill in all fields.', 'error');
                return;
            }

            try {
                const response = await fetch('/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });

                const data = await response.json();

                if (data.success) {
                    showAlert('Login successful! Redirecting...', 'success');
                    setTimeout(() => {
                        window.location.href = 'tryon.html';
                    }, 1000);
                } else {
                    showAlert(data.error || 'Invalid email or password.', 'error');
                }
            } catch (error) {
                showAlert('Server connection error. Make sure backend is running.', 'error');
                console.error(error);
            }
        });
    }
}

// Global Logout Handler
async function handleLogout() {
    try {
        const response = await fetch('/api/auth/logout', { method: 'POST' });
        const data = await response.json();
        if (data.success) {
            window.location.href = 'index.html';
        } else {
            alert('Logout failed.');
        }
    } catch (error) {
        console.error('Logout error:', error);
    }
}
