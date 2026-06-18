// --- Admin Messages Functionality ---

document.addEventListener('DOMContentLoaded', () => {
    // Basic Protection: Prompt for a key before showing messages
    // Note: This is NOT professional security, just a deterrent.
    const adminKey = "avipromittal"; // Hardcoded for this example
    const access = sessionStorage.getItem('adminAccess');
    
    if (access !== 'true') {
        const pass = prompt("Enter Admin Access Key:");
        if (pass !== adminKey) {
            alert("Access Denied");
            window.location.href = "index.html";
            return;
        }
        sessionStorage.setItem('adminAccess', 'true');
    }

    const messagesTableBody = document.querySelector('#messages-table tbody');
    const clearAllButton = document.getElementById('clear-all-messages');
    const noMessagesText = document.getElementById('no-messages-text');

    // Load and display messages on page load
    renderMessages();

    // Event listener for Clear All Messages button
    clearAllButton.addEventListener('click', () => {
        if (confirm('Are you sure you want to delete all contact messages? This action cannot be undone.')) {
            localStorage.removeItem('eshop_contact_messages');
            renderMessages(); // Re-render to show empty table
            alert('All contact messages have been cleared.');
        }
    });

    // Event delegation for delete buttons (since they are dynamically added)
    messagesTableBody.addEventListener('click', (e) => {
        if (e.target.classList.contains('delete-btn')) {
            const messageIndex = parseInt(e.target.dataset.index);
            if (confirm('Are you sure you want to delete this message?')) {
                deleteMessage(messageIndex);
            }
        }
    });

    // --- Functions ---

    function getContactMessages() {
        return JSON.parse(localStorage.getItem('eshop_contact_messages')) || [];
    }

    function saveContactMessages(messages) {
        localStorage.setItem('eshop_contact_messages', JSON.stringify(messages));
    }

    function renderMessages() {
        const messages = getContactMessages();
        messagesTableBody.innerHTML = ''; // Clear existing rows

        if (messages.length === 0) {
            noMessagesText.style.display = 'block';
            clearAllButton.style.display = 'none';
            return;
        } else {
            noMessagesText.style.display = 'none';
            clearAllButton.style.display = 'inline-block';
        }

        messages.forEach((message, index) => {
            const row = messagesTableBody.insertRow();
            row.innerHTML = `
                <td>${formatDate(message.date)}</td>
                <td>${escapeHTML(message.fullName)}</td>
                <td>${escapeHTML(message.email)}</td>
                <td>${escapeHTML(message.subject)}</td>
                <td>${escapeHTML(message.message)}</td>
                <td><button class="delete-btn" data-index="${index}"><i class="fas fa-trash"></i> Delete</button></td>
            `;
        });
    }

    function deleteMessage(index) {
        let messages = getContactMessages();
        messages.splice(index, 1); // Remove message at the given index
        saveContactMessages(messages);
        renderMessages(); // Re-render the table
    }

    function formatDate(isoString) {
        const date = new Date(isoString);
        return date.toLocaleString(); // Format to local date and time string
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.appendChild(document.createTextNode(str));
        return div.innerHTML;
    }
});