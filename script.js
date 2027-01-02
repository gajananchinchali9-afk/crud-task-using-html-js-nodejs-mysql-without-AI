const form = document.getElementById('registration-form');
const statusMessage = document.getElementById('status-message');
const submitButton = form.querySelector('button[type="submit"]');

form.addEventListener('submit', async (event) => {
    event.preventDefault();
    statusMessage.textContent = 'Submitting...';
    statusMessage.setAttribute('role', 'status');
    submitButton.disabled = true;

    const formData = new FormData(form);
    const payload = Object.fromEntries(formData.entries());

    try {
        const response = await fetch('http://localhost:3000/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const responseText = await response.text();
        let result;
        try {
            result = responseText ? JSON.parse(responseText) : {};
        } catch {
            throw new Error(`Server returned an invalid response (${response.status})`);
        }

        if (!response.ok) {
            statusMessage.textContent = result.error || `Request failed (${response.status})`;
            statusMessage.setAttribute('role', 'alert');
            return;
        }

        statusMessage.textContent = result.message || 'Registration completed successfully.';
        statusMessage.setAttribute('role', 'status');
        form.reset();
    } catch (error) {
        console.error('Registration request failed:', error);
        statusMessage.textContent = error instanceof TypeError
            ? 'Could not reach the server. Please try again.'
            : error.message;
        statusMessage.setAttribute('role', 'alert');
    } finally {
        submitButton.disabled = false;
    }
});
