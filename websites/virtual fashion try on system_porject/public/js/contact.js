document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    const contactAlert = document.getElementById('contact-alert');

    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Hide alert initially
            contactAlert.style.display = 'none';
            contactAlert.className = 'form-alert';

            const name = document.getElementById('contact-name').value.trim();
            const email = document.getElementById('contact-email').value.trim();
            const subject = document.getElementById('contact-subject').value.trim();
            const message = document.getElementById('contact-message').value.trim();

            if (!name || !email || !message) {
                showAlert('Please fill in all required fields.', 'error');
                return;
            }

            try {
                const response = await fetch('/api/contact', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ name, email, subject, message })
                });

                const data = await response.json();

                if (data.success) {
                    showAlert(data.message || 'Your message has been sent successfully!', 'success');
                    contactForm.reset();
                } else {
                    showAlert(data.error || 'Something went wrong. Please try again.', 'error');
                }
            } catch (error) {
                showAlert('Failed to connect to the server. Please ensure the backend is running.', 'error');
                console.error('Contact submission error:', error);
            }
        });
    }

    function showAlert(message, type) {
        contactAlert.textContent = message;
        if (type === 'success') {
            contactAlert.classList.add('form-alert-success');
        } else {
            contactAlert.classList.add('form-alert-error');
        }
        contactAlert.style.display = 'block';
    }
});
