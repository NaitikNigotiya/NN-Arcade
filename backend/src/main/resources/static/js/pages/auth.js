// Auth Pages
import { api } from '../api.js';
import { navigate, showToast } from '../app.js';

export function renderLogin(app) {
    const page = document.createElement('div');
    page.className = 'auth-page';
    page.innerHTML = `
        <div class="auth-container">
            <div class="auth-logo">
                <h1>🎮 NessGames</h1>
                <p>Your Mini Games Arcade Hub</p>
            </div>
            <div class="auth-tabs">
                <button class="auth-tab active" data-tab="email">📧 Email</button>
                <button class="auth-tab" data-tab="phone">📱 Phone</button>
            </div>
            <div id="auth-error" class="auth-error" style="display:none"></div>
            <form id="login-email-form">
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="login-email" placeholder="you@example.com" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="login-password" placeholder="••••••••" required>
                </div>
                <button type="submit" class="btn btn-primary">Sign In</button>
            </form>
            <form id="login-phone-form" style="display:none">
                <div class="form-group">
                    <label>Phone Number</label>
                    <input type="tel" id="login-phone" placeholder="+1234567890" required>
                </div>
                <div class="form-group">
                    <label>OTP Code</label>
                    <input type="text" id="login-otp" placeholder="123456 (any 6 digits)" required maxlength="6">
                </div>
                <button type="submit" class="btn btn-primary">Verify & Sign In</button>
            </form>
            <div class="auth-switch">
                Don't have an account? <a id="go-signup">Sign Up</a>
            </div>
        </div>
    `;
    app.appendChild(page);

    // Tab switching
    page.querySelectorAll('.auth-tab').forEach(tab => {
        tab.addEventListener('click', () => {
            page.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            const isEmail = tab.dataset.tab === 'email';
            page.querySelector('#login-email-form').style.display = isEmail ? 'block' : 'none';
            page.querySelector('#login-phone-form').style.display = isEmail ? 'none' : 'block';
        });
    });

    // Email login
    page.querySelector('#login-email-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = page.querySelector('#auth-error');
        try {
            const res = await api.post('/auth/login', {
                email: page.querySelector('#login-email').value,
                password: page.querySelector('#login-password').value
            });
            api.setToken(res.token);
            localStorage.setItem('username', res.username);
            localStorage.setItem('userId', res.userId);
            const { loadUserData } = await import('../app.js');
            await loadUserData();
            navigate('dashboard');
        } catch (err) {
            errEl.textContent = err.message || 'Invalid credentials';
            errEl.style.display = 'block';
        }
    });

    // Phone login
    page.querySelector('#login-phone-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = page.querySelector('#auth-error');
        try {
            const res = await api.post('/auth/login/phone', {
                phone: page.querySelector('#login-phone').value,
                otp: page.querySelector('#login-otp').value
            });
            api.setToken(res.token);
            localStorage.setItem('username', res.username);
            localStorage.setItem('userId', res.userId);
            const { loadUserData } = await import('../app.js');
            await loadUserData();
            navigate('dashboard');
        } catch (err) {
            errEl.textContent = err.message || 'Invalid OTP or phone number';
            errEl.style.display = 'block';
        }
    });

    page.querySelector('#go-signup').addEventListener('click', () => navigate('signup'));
}

export function renderSignup(app) {
    const page = document.createElement('div');
    page.className = 'auth-page';
    page.innerHTML = `
        <div class="auth-container">
            <div class="auth-logo">
                <h1>🎮 NessGames</h1>
                <p>Create your arcade account</p>
            </div>
            <div id="auth-error" class="auth-error" style="display:none"></div>
            <form id="signup-form">
                <div class="form-group">
                    <label>Username</label>
                    <input type="text" id="signup-username" placeholder="CoolGamer42" required minlength="3" maxlength="30">
                </div>
                <div class="form-group">
                    <label>Email</label>
                    <input type="email" id="signup-email" placeholder="you@example.com" required>
                </div>
                <div class="form-group">
                    <label>Password</label>
                    <input type="password" id="signup-password" placeholder="••••••••" required minlength="6">
                </div>
                <div class="form-group">
                    <label>Phone (optional)</label>
                    <input type="tel" id="signup-phone" placeholder="+1234567890">
                </div>
                <button type="submit" class="btn btn-primary">Create Account</button>
            </form>
            <div class="auth-switch">
                Already have an account? <a id="go-login">Sign In</a>
            </div>
        </div>
    `;
    app.appendChild(page);

    page.querySelector('#signup-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const errEl = page.querySelector('#auth-error');
        try {
            const res = await api.post('/auth/signup', {
                username: page.querySelector('#signup-username').value,
                email: page.querySelector('#signup-email').value,
                password: page.querySelector('#signup-password').value,
                phone: page.querySelector('#signup-phone').value || null
            });
            api.setToken(res.token);
            localStorage.setItem('username', res.username);
            localStorage.setItem('userId', res.userId);
            const { loadUserData } = await import('../app.js');
            await loadUserData();
            navigate('dashboard');
        } catch (err) {
            errEl.textContent = err.message || 'Signup failed';
            errEl.style.display = 'block';
        }
    });

    page.querySelector('#go-login').addEventListener('click', () => navigate('login'));
}
