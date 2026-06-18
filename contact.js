// --- Contact Form Functionality ---

document.addEventListener('DOMContentLoaded', () => {
    const contactForm = document.getElementById('contact-form');
    const fullNameInput = document.getElementById('fullName');
    const emailInput = document.getElementById('email');
    const subjectInput = document.getElementById('subject');
    const messageInput = document.getElementById('message');
    const messageCharCounter = document.getElementById('message-char-counter');
    const loadingSpinner = document.getElementById('loading-spinner');
    const successMessage = document.getElementById('success-message');

    // Initialize character counter
    updateCharCounter();

    // Event listener for message input to update character counter
    messageInput.addEventListener('input', updateCharCounter);

    // Event listener for form submission
    contactForm.addEventListener('submit', async (e) => {
        e.preventDefault(); // Prevent default form submission
        clearErrorMessages(); // Clear previous errors
        successMessage.style.display = 'none'; // Hide success message

        if (validateForm()) {
            // Show loading spinner
            loadingSpinner.style.display = 'inline-block';
            contactForm.querySelector('button[type="submit"]').disabled = true;

            const formData = {
                fullName: fullNameInput.value,
                email: emailInput.value,
                subject: subjectInput.value,
                message: messageInput.value,
                date: new Date().toISOString() // Add timestamp
            };

            // Simulate API call with a delay
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Store message in Local Storage
            saveContactMessage(formData);

            // Hide loading spinner
            loadingSpinner.style.display = 'none';
            contactForm.querySelector('button[type="submit"]').disabled = false;

            // Display success message
            successMessage.style.display = 'block';

            // Clear the form
            contactForm.reset();
            updateCharCounter(); // Reset character counter
        }
    });

    // --- Validation Functions ---
    function validateForm() {
        let isValid = true;

        // Full Name validation
        if (fullNameInput.value.trim() === '') {
            displayError('fullName', 'Full Name is required.');
            isValid = false;
        }

        // Email validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (emailInput.value.trim() === '') {
            displayError('email', 'Email Address is required.');
            isValid = false;
        } else if (!emailRegex.test(emailInput.value)) {
            displayError('email', 'Please enter a valid email address.');
            isValid = false;
        }

        // Subject validation
        if (subjectInput.value.trim() === '') {
            displayError('subject', 'Subject is required.');
            isValid = false;
        }

        // Message validation
        if (messageInput.value.trim() === '') {
            displayError('message', 'Message is required.');
            isValid = false;
        }

        return isValid;
    }

    function displayError(fieldId, message) {
        const errorElement = document.getElementById(`${fieldId}-error`);
        if (errorElement) {
            errorElement.innerText = message;
            errorElement.style.display = 'block';
        }
    }

    function clearErrorMessages() {
        document.querySelectorAll('.error-message').forEach(el => {
            el.innerText = '';
            el.style.display = 'none';
        });
    }

    function updateCharCounter() {
        const currentLength = messageInput.value.length;
        const maxLength = messageInput.maxLength;
        messageCharCounter.innerText = `${currentLength}/${maxLength}`;
    }

    // --- Local Storage Functionality for Contact Messages ---
    function saveContactMessage(messageData) {
        let messages = JSON.parse(localStorage.getItem('eshop_contact_messages')) || [];
        messages.push(messageData);
        localStorage.setItem('eshop_contact_messages', JSON.stringify(messages));
        console.log('Contact message saved:', messageData);
    }
});