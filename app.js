// State Management
let state = {
    categories: [],
    links: []
};

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    loadFromLocalStorage();
    render();
    updateGreeting();
    setupEventListeners();
});

// Persistence
function loadFromLocalStorage() {
    const saved = localStorage.getItem('personal_dashboard_data');
    if (saved) {
        state = JSON.parse(saved);
    } else {
        // Default data
        state = {
            categories: [
                { id: 'cat1', name: 'Work' },
                { id: 'cat2', name: 'Social' }
            ],
            links: [
                { id: 'l1', title: 'GitHub', url: 'https://github.com', categoryId: 'cat1' },
                { id: 'l2', title: 'Twitter', url: 'https://twitter.com', categoryId: 'cat2' }
            ]
        };
        saveToLocalStorage();
    }
}

function saveToLocalStorage() {
    localStorage.setItem('personal_dashboard_data', JSON.stringify(state));
}

// Rendering
function render() {
    const grid = document.getElementById('categories-grid');
    const searchTerm = document.getElementById('search-input').value.toLowerCase();
    
    grid.innerHTML = '';

    state.categories.forEach(category => {
        const categoryLinks = state.links.filter(l => 
            l.categoryId === category.id && 
            (l.title.toLowerCase().includes(searchTerm) || l.url.toLowerCase().includes(searchTerm))
        );

        if (categoryLinks.length === 0 && searchTerm) return;

        const card = document.createElement('div');
        card.className = 'category-card';
        card.innerHTML = `
            <div class="category-header">
                <span class="category-title">${category.name}</span>
                <div class="category-actions">
                    <button class="icon-btn edit-cat" data-id="${category.id}">Edit</button>
                    <button class="icon-btn delete-cat btn-danger" data-id="${category.id}">Delete</button>
                </div>
            </div>
            <ul class="link-list">
                ${categoryLinks.map(link => `
                    <li class="link-item">
                        <a href="${link.url}" class="link-content" target="_blank" rel="noopener noreferrer">
                            <img src="https://www.google.com/s2/favicons?sz=32&domain=${new URL(link.url).hostname}" class="link-icon" alt="">
                            <span>${link.title}</span>
                        </a>
                        <div class="link-actions">
                            <button class="icon-btn edit-link" data-id="${link.id}">Edit</button>
                            <button class="icon-btn delete-link btn-danger" data-id="${link.id}">Delete</button>
                        </div>
                    </li>
                `).join('')}
            </ul>
        `;
        grid.appendChild(card);
    });

    // Update category dropdown in link modal
    const dropdown = document.getElementById('link-category');
    dropdown.innerHTML = state.categories.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
}

function updateGreeting() {
    const hour = new Date().getHours();
    const greeting = document.getElementById('greeting');
    if (hour < 12) greeting.textContent = 'Good morning';
    else if (hour < 18) greeting.textContent = 'Good afternoon';
    else greeting.textContent = 'Good evening';
}

// CRUD Operations - Categories
function addCategory(name) {
    const id = 'cat_' + Date.now();
    state.categories.push({ id, name });
    saveToLocalStorage();
    render();
}

function updateCategory(id, name) {
    const cat = state.categories.find(c => c.id === id);
    if (cat) cat.name = name;
    saveToLocalStorage();
    render();
}

function deleteCategory(id) {
    state.categories = state.categories.filter(c => c.id !== id);
    state.links = state.links.filter(l => l.categoryId !== id);
    saveToLocalStorage();
    render();
}

// CRUD Operations - Links
function addLink(title, url, categoryId) {
    const id = 'link_' + Date.now();
    state.links.push({ id, title, url, categoryId });
    saveToLocalStorage();
    render();
}

function updateLink(id, title, url, categoryId) {
    const link = state.links.find(l => l.id === id);
    if (link) {
        link.title = title;
        link.url = url;
        link.categoryId = categoryId;
    }
    saveToLocalStorage();
    render();
}

function deleteLink(id) {
    state.links = state.links.filter(l => l.id !== id);
    saveToLocalStorage();
    render();
}

// Event Listeners
function setupEventListeners() {
    const overlay = document.getElementById('modal-overlay');
    const catModal = document.getElementById('category-modal');
    const linkModal = document.getElementById('link-modal');
    const deleteModal = document.getElementById('delete-modal');

    // Show Modals
    document.getElementById('add-category-btn').addEventListener('click', () => {
        document.getElementById('category-modal-title').textContent = 'Add Category';
        document.getElementById('category-form').reset();
        document.getElementById('category-id').value = '';
        showModal(catModal);
    });

    document.getElementById('add-link-btn').addEventListener('click', () => {
        if (state.categories.length === 0) {
            alert('Please create a category first');
            return;
        }
        document.getElementById('link-modal-title').textContent = 'Add Link';
        document.getElementById('link-form').reset();
        document.getElementById('link-id').value = '';
        showModal(linkModal);
    });

    // Modal Actions (Delegate)
    document.body.addEventListener('click', e => {
        if (e.target.classList.contains('cancel-btn') || e.target === overlay) {
            hideModals();
        }

        if (e.target.classList.contains('edit-cat')) {
            const id = e.target.dataset.id;
            const cat = state.categories.find(c => c.id === id);
            document.getElementById('category-modal-title').textContent = 'Edit Category';
            document.getElementById('category-name').value = cat.name;
            document.getElementById('category-id').value = id;
            showModal(catModal);
        }

        if (e.target.classList.contains('delete-cat')) {
            const id = e.target.dataset.id;
            const cat = state.categories.find(c => c.id === id);
            document.getElementById('delete-item-name').textContent = `category "${cat.name}" and all its links`;
            document.getElementById('confirm-delete-btn').onclick = () => {
                deleteCategory(id);
                hideModals();
            };
            showModal(deleteModal);
        }

        if (e.target.classList.contains('edit-link')) {
            const id = e.target.dataset.id;
            const link = state.links.find(l => l.id === id);
            document.getElementById('link-modal-title').textContent = 'Edit Link';
            document.getElementById('link-title').value = link.title;
            document.getElementById('link-url').value = link.url;
            document.getElementById('link-category').value = link.categoryId;
            document.getElementById('link-id').value = id;
            showModal(linkModal);
        }

        if (e.target.classList.contains('delete-link')) {
            const id = e.target.dataset.id;
            const link = state.links.find(l => l.id === id);
            document.getElementById('delete-item-name').textContent = `link "${link.title}"`;
            document.getElementById.onclick = () => {
                deleteLink(id);
                hideModals();
            };
            // Fixed direct assignment that was missing in previous thought but caught here
            document.getElementById('confirm-delete-btn').onclick = () => {
                deleteLink(id);
                hideModals();
            };
            showModal(deleteModal);
        }
    });

    // Forms
    document.getElementById('category-form').addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('category-id').value;
        const name = document.getElementById('category-name').value;
        if (id) updateCategory(id, name);
        else addCategory(name);
        hideModals();
    });

    document.getElementById('link-form').addEventListener('submit', e => {
        e.preventDefault();
        const id = document.getElementById('link-id').value;
        const title = document.getElementById('link-title').value;
        const url = document.getElementById('link-url').value;
        const catId = document.getElementById('link-category').value;
        if (id) updateLink(id, title, url, catId);
        else addLink(title, url, catId);
        hideModals();
    });

    // Search
    document.getElementById('search-input').addEventListener('input', render);
}

function showModal(modal) {
    document.getElementById('modal-overlay').classList.remove('hidden');
    modal.classList.remove('hidden');
}

function hideModals() {
    document.getElementById('modal-overlay').classList.add('hidden');
    document.querySelectorAll('.modal').forEach(m => m.classList.add('hidden'));
}
