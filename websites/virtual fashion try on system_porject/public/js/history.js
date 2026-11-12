document.addEventListener('DOMContentLoaded', () => {
    loadHistory();
});

function formatDate(value) {
    if (!value) return 'Unknown date';
    const normalized = value.includes('T') ? value : value.replace(' ', 'T') + 'Z';
    const date = new Date(normalized);
    if (Number.isNaN(date.getTime())) return value;
    return date.toLocaleString(undefined, {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

async function loadHistory() {
    const loading = document.getElementById('history-loading');
    const empty = document.getElementById('history-empty');
    const login = document.getElementById('history-login');
    const grid = document.getElementById('history-grid');

    try {
        const response = await fetch('/api/tryon/history');

        if (response.status === 401) {
            loading.style.display = 'none';
            login.style.display = 'flex';
            return;
        }

        const data = await response.json();
        loading.style.display = 'none';

        if (!data.success || !Array.isArray(data.history) || data.history.length === 0) {
            empty.style.display = 'flex';
            return;
        }

        renderHistory(data.history);
    } catch (error) {
        console.error('History load error:', error);
        loading.innerHTML = '<i class="fa-solid fa-triangle-exclamation" style="font-size: 36px; color: var(--secondary);"></i><p>Could not load your history. Please make sure the server is running.</p>';
    }
}

function renderHistory(history) {
    const grid = document.getElementById('history-grid');
    grid.innerHTML = '';

    history.forEach((session) => {
        const card = document.createElement('article');
        card.className = 'history-card glass-panel';

        const thumb = session.productThumb || '/images/garments/shirt.svg';
        const title = escapeHtml(session.productName);
        const category = escapeHtml(session.productCategory);

        card.innerHTML = `
            <div class="history-image">
                <img src="${session.imageUrl}" alt="Try-on of ${title}" loading="lazy">
            </div>
            <div class="history-info">
                <div class="history-meta">
                    <span class="history-category">${category}</span>
                    <span class="history-date"><i class="fa-regular fa-clock"></i> ${formatDate(session.createdAt)}</span>
                </div>
                <h3>${title}</h3>
                <div class="history-actions">
                    <a class="btn btn-secondary history-btn" href="${session.imageUrl}" target="_blank" rel="noopener">
                        <i class="fa-solid fa-expand"></i> View
                    </a>
                    <a class="btn btn-secondary history-btn" href="${session.imageUrl}" download="fashionai-tryon-${session.id}.jpg">
                        <i class="fa-solid fa-download"></i> Save
                    </a>
                    <button class="btn btn-secondary history-btn delete-btn" data-id="${session.id}">
                        <i class="fa-solid fa-trash"></i> Delete
                    </button>
                </div>
            </div>
        `;

        grid.appendChild(card);
    });

    grid.querySelectorAll('.delete-btn').forEach((button) => {
        button.addEventListener('click', () => deleteSession(button.dataset.id, button));
    });
}

async function deleteSession(id, button) {
    if (!confirm('Delete this saved try-on session?')) return;

    button.disabled = true;
    try {
        const response = await fetch(`/api/tryon/history/${id}`, { method: 'DELETE' });
        const data = await response.json();

        if (data.success) {
            const card = button.closest('.history-card');
            if (card) card.remove();
            showToast('Try-on session deleted.');
            if (!document.querySelector('.history-card')) {
                document.getElementById('history-empty').style.display = 'flex';
            }
        } else {
            showToast(data.error || 'Could not delete this session.', 'error');
            button.disabled = false;
        }
    } catch (error) {
        console.error('Delete error:', error);
        showToast('Network error while deleting session.', 'error');
        button.disabled = false;
    }
}

function escapeHtml(value) {
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast-notification');
    const toastMsg = document.getElementById('toast-message');
    if (!toast || !toastMsg) return;

    toastMsg.textContent = message;
    toast.className = 'floating-alert glass-panel';
    toast.classList.add(type === 'success' ? 'form-alert-success' : 'form-alert-error');
    toast.classList.add('show');

    setTimeout(() => toast.classList.remove('show'), 3500);
}
