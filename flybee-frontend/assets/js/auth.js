const API_URL = 'http://localhost:5001/api/auth';

document.addEventListener('DOMContentLoaded', () => {
    const registerForm = document.getElementById('registerForm');
    const loginForm = document.getElementById('loginForm');

    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(registerForm);
            const data = Object.fromEntries(formData);

            if (data.password !== data.confirmPassword) {
                return alert('Passwords do not match!');
            }

            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();

                if (!response.ok) throw new Error(result.message);

                localStorage.setItem('flybee_token', result.token);
                localStorage.setItem('flybee_user', JSON.stringify({ name: result.name, email: result.email, role: 'user' }));
                
                alert('Registration successful!');
                window.location.href = 'dashboard.html';
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });
    }

    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);
            const data = Object.fromEntries(formData);

            try {
                const response = await fetch(`${API_URL}/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data)
                });
                const result = await response.json();

                if (!response.ok) throw new Error(result.message);

                localStorage.setItem('flybee_token', result.token);
                localStorage.setItem('flybee_user', JSON.stringify({ name: result.name, email: result.email, role: result.role }));
                
                alert('Login successful!');
                window.location.href = result.role === 'admin' ? 'admin.html' : 'dashboard.html';
            } catch (error) {
                alert('Error: ' + error.message);
            }
        });
    }
});
