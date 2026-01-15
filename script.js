document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const message = document.getElementById('loginMessage');
            // Use backend API for login
            try {
                const res = await fetch('http://localhost:5000/api/auth/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ username, password })
                });
                const data = await res.json();
                if (res.ok) {
                    message.textContent = 'Login successful!';
                    message.style.color = 'green';
                    localStorage.setItem('isLoggedIn', 'true');
                    localStorage.setItem('demoUser', data.user.username);
                    localStorage.setItem('demoFirstName', data.user.firstName || '');
                    localStorage.setItem('demoLastName', data.user.lastName || '');
                    localStorage.setItem('demoEmail', data.user.email || '');
                    localStorage.setItem('demoPhone', data.user.phone || '');
                    localStorage.setItem('jwtToken', data.token);
                    setTimeout(function() {
                        window.location.href = 'user/profile.html';
                    }, 800);
                } else {
                    message.textContent = data.msg || 'Invalid username or password.';
                    message.style.color = 'red';
                }
            } catch (err) {
                message.textContent = 'Server error. Please try again later.';
                message.style.color = 'red';
            }
        });
    }
});