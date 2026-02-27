/**
 * SmartLibrary - script.js
 * Handles state management, data persistence, and UI interactions.
 */

const app = {
    // State
    books: [],
    members: [],
    transactions: [],
    editingBookId: null,
    editingMemberId: null,
    recentSearchTerm: '',

    // Toast Notification System
    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;

        let icon = 'ℹ️';
        if (type === 'success') icon = '✅';
        if (type === 'error') icon = '❌';
        if (type === 'warning') icon = '⚠️';

        toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
        container.appendChild(toast);

        setTimeout(() => {
            toast.classList.add('fade-out');
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    },

    // Initialization
    init() {
        this.loadInitialData();
        this.cacheDOM();
        this.bindEvents();
        this.updateClock();
        this.renderAll();

        // Update clock every minute
        setInterval(() => this.updateClock(), 60000);
    },

    loadInitialData() {
        this.books = this.safeParse('lib_books', []);
        this.members = this.safeParse('lib_members', []);
        this.transactions = this.safeParse('lib_transactions', []);
    },

    safeParse(key, fallback) {
        try {
            const item = localStorage.getItem(key);
            return item ? JSON.parse(item) : fallback;
        } catch (e) {
            console.error(`Error parsing localStorage key "${key}":`, e);
            localStorage.removeItem(key); // Clear corrupted data
            return fallback;
        }
    },

    cacheDOM() {
        this.navLinks = document.querySelectorAll('.nav-link');
        this.views = document.querySelectorAll('.view');
        this.dateDisplay = document.getElementById('currentDate');

        // Tables
        this.booksTableBody = document.getElementById('booksTableBody');
        this.membersTableBody = document.getElementById('membersTableBody');
        this.transactionsTableBody = document.getElementById('transactionsTableBody');
        this.recentTransactionsBody = document.getElementById('recentTransactionsBody');
        this.viewAllTransactionsBtn = document.querySelector('.recent-activity .btn-text');
        this.recentSearchInput = document.getElementById('recentSearchInput');

        // Stats
        this.statTotalBooks = document.getElementById('statTotalBooks');
        this.statTotalMembers = document.getElementById('statTotalMembers');
        this.statBooksIssued = document.getElementById('statBooksIssued');
        this.statOverdue = document.getElementById('statOverdue');

        // Selects for Issuance
        this.issueBookSelect = document.getElementById('issueBookSelect');
        this.issueMemberSelect = document.getElementById('issueMemberSelect');

        // Notification Bell
        this.notificationBell = document.getElementById('notificationBell');
        this.notificationBadge = document.getElementById('notificationBadge');
    },

    bindEvents() {
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => {
                e.preventDefault();
                const viewId = link.getAttribute('data-view');
                this.switchView(viewId);
            });
        });


        // View All button
        if (this.viewAllTransactionsBtn) {
            this.viewAllTransactionsBtn.addEventListener('click', () => this.switchView('transactions'));
        }

        if (this.recentSearchInput) {
            this.recentSearchInput.addEventListener('input', (e) => {
                this.recentSearchTerm = e.target.value.toLowerCase();
                this.renderRecentTransactions();
            });
        }

        if (this.notificationBell) {
            this.notificationBell.addEventListener('click', () => {
                this.switchView('transactions');

                // Allow view to render before searching for rows
                setTimeout(() => {
                    const rows = document.querySelectorAll("#transactionsTableBody tr");
                    let firstOverdue = null;

                    rows.forEach(row => {
                        // Check if row contains the 'Overdue' badge text or matches overdue logic
                        if (row.innerHTML.includes('badge-danger') && row.innerText.includes('Overdue')) {
                            row.classList.add('overdue-highlight');
                            if (!firstOverdue) firstOverdue = row;
                        }
                    });

                    if (firstOverdue) {
                        firstOverdue.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }

                    // Clean up highlights after animation
                    setTimeout(() => {
                        rows.forEach(row => row.classList.remove('overdue-highlight'));
                    }, 4000);
                }, 250);
            });
        }
    },

    // UI Navigation
    switchView(viewId) {
        this.currentView = viewId;
        this.views.forEach(view => view.classList.remove('active'));
        this.navLinks.forEach(link => link.classList.remove('active'));

        document.getElementById(`${viewId}View`).classList.add('active');
        const activeLink = document.querySelector(`.nav-link[data-view="${viewId}"]`);
        if (activeLink) activeLink.classList.add('active');

        this.renderAll(); // Refresh data on view change
    },

    showModal(modalId) {
        document.getElementById(modalId).classList.add('active');

        // Reset modal titles when showing
        if (modalId === 'bookModal' && !this.editingBookId) {
            document.getElementById('bookModalTitle').textContent = 'Add New Book';
        }
        if (modalId === 'memberModal' && !this.editingMemberId) {
            document.getElementById('memberModalTitle').textContent = 'Register New Member';
        }

        // Populate selects if it's the issue modal
        if (modalId === 'issueModal') {
            this.populateSelectors();
        }
    },

    hideModal(modalId) {
        document.getElementById(modalId).classList.remove('active');
        if (modalId === 'bookModal') {
            this.editingBookId = null;
            document.getElementById('bookForm').reset();
        }
        if (modalId === 'memberModal') {
            this.editingMemberId = null;
            document.getElementById('memberForm').reset();
        }
    },

    updateClock() {
        const now = new Date();
        const options = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' };
        this.dateDisplay.textContent = now.toLocaleDateString(undefined, options);
    },

    // Data Management
    saveData() {
        localStorage.setItem('lib_books', JSON.stringify(this.books));
        localStorage.setItem('lib_members', JSON.stringify(this.members));
        localStorage.setItem('lib_transactions', JSON.stringify(this.transactions));
        this.renderAll();
    },

    clearAllData() {
        if (confirm('Are you sure you want to delete ALL data? This cannot be undone.')) {
            localStorage.clear();
            this.books = [];
            this.members = [];
            this.transactions = [];
            this.saveData();
            this.showToast('All data cleared successfully', 'success');
        }
    },

    // Handlers
    handleBookSubmit(e) {
        e.preventDefault();
        const title = document.getElementById('bookTitle').value.trim();
        const author = document.getElementById('bookAuthor').value.trim();
        const isbn = document.getElementById('bookISBN').value.trim();
        const category = document.getElementById('bookCategory').value;
        const totalCopies = parseInt(document.getElementById('bookCopies').value);

        // Validation
        const duplicateISBN = this.books.find(b => b.isbn === isbn && b.id !== this.editingBookId);
        if (duplicateISBN) {
            return this.showToast('A book with this ISBN already exists!', 'error');
        }

        if (this.editingBookId) {
            const index = this.books.findIndex(b => b.id === this.editingBookId);
            const book = this.books[index];
            const issuedCopies = book.totalCopies - book.availableCopies;

            if (totalCopies < issuedCopies) {
                return this.showToast(`Cannot reduce total copies below currently issued (${issuedCopies})`, 'error');
            }

            this.books[index] = {
                ...book,
                title,
                author,
                isbn,
                category,
                totalCopies,
                availableCopies: totalCopies - issuedCopies,
                isActive: book.isActive !== undefined ? book.isActive : true
            };
            this.showToast('Book updated successfully', 'success');
        } else {
            const newBook = {
                id: Date.now(),
                title,
                author,
                isbn,
                category,
                totalCopies,
                availableCopies: totalCopies,
                isActive: true
            };
            this.books.push(newBook);
            this.showToast('Book added successfully', 'success');
        }

        this.editingBookId = null;
        this.saveData();
        e.target.reset();
        this.hideModal('bookModal');
    },

    editBook(id) {
        const book = this.books.find(b => b.id === id);
        if (!book) return;

        this.editingBookId = id;
        document.getElementById('bookModalTitle').textContent = 'Edit Book';
        document.getElementById('bookTitle').value = book.title;
        document.getElementById('bookAuthor').value = book.author;
        document.getElementById('bookISBN').value = book.isbn;
        document.getElementById('bookCategory').value = book.category;
        document.getElementById('bookCopies').value = book.totalCopies;

        this.showModal('bookModal');
    },

    handleMemberSubmit(e) {
        e.preventDefault();
        const name = document.getElementById('memberName').value.trim();
        const studentID = document.getElementById('studentID').value.trim();
        const email = document.getElementById('memberEmail').value.trim();

        // Validation
        const duplicateID = this.members.find(m => m.studentID === studentID && m.id !== this.editingMemberId);
        if (duplicateID) {
            return this.showToast('Member with this Student ID already exists!', 'error');
        }

        if (this.editingMemberId) {
            const index = this.members.findIndex(m => m.id === this.editingMemberId);
            this.members[index] = {
                ...this.members[index],
                name,
                studentID,
                email,
                isActive: this.members[index].isActive !== undefined ? this.members[index].isActive : true
            };
            this.showToast('Member updated successfully', 'success');
        } else {
            const newMember = {
                id: Date.now(),
                name,
                studentID,
                email,
                joinDate: new Date().toISOString().split('T')[0],
                isActive: true
            };
            this.members.push(newMember);
            this.showToast('Member registered successfully', 'success');
        }

        this.editingMemberId = null;
        this.saveData();
        e.target.reset();
        this.hideModal('memberModal');
    },

    editMember(id) {
        const member = this.members.find(m => m.id === id);
        if (!member) return;

        this.editingMemberId = id;
        document.getElementById('memberModalTitle').textContent = 'Edit Member';
        document.getElementById('memberName').value = member.name;
        document.getElementById('studentID').value = member.studentID;
        document.getElementById('memberEmail').value = member.email;

        this.showModal('memberModal');
    },

    handleIssueSubmit(e) {
        e.preventDefault();
        const bookId = parseInt(this.issueBookSelect.value);
        const memberId = parseInt(this.issueMemberSelect.value);
        const dueDate = document.getElementById('dueDate').value;

        if (!bookId || !memberId || !dueDate) {
            return this.showToast('Please select book, member and due date!', 'warning');
        }

        const book = this.books.find(b => b.id === bookId);
        const member = this.members.find(m => m.id === memberId);

        if (!book || !member) return;

        if (book.availableCopies <= 0) {
            return this.showToast('This book is currently out of stock!', 'error');
        }

        const transaction = {
            id: Date.now(),
            bookId: book.id,
            bookTitle: book.title,
            memberId: member.id,
            memberName: member.name,
            issueDate: new Date().toISOString().split('T')[0],
            dueDate: dueDate,
            status: 'Issued',
            fine: 0,
            returnDate: null
        };

        // Update book stock
        book.availableCopies -= 1;

        this.transactions.push(transaction);
        this.saveData();
        e.target.reset();
        this.hideModal('issueModal');
        this.showToast(`Book issued to ${member.name}`, 'success');
    },

    calculateFine(dueDate, returnDate = null) {
        const today = returnDate ? new Date(returnDate) : new Date();
        const due = new Date(dueDate);

        // Reset hours to compare only dates
        today.setHours(0, 0, 0, 0);
        due.setHours(0, 0, 0, 0);

        if (today > due) {
            const diffTime = Math.abs(today - due);
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            return diffDays * 5; // ₹5 per day
        }
        return 0;
    },

    returnBook(transactionId) {
        const index = this.transactions.findIndex(t => t.id === transactionId);
        if (index === -1) return;

        const transaction = this.transactions[index];
        const book = this.books.find(b => b.id === transaction.bookId);

        if (book) {
            book.availableCopies += 1;
        }

        const finalFine = this.calculateFine(transaction.dueDate);

        transaction.status = 'Returned';
        transaction.returnDate = new Date().toISOString().split('T')[0];
        transaction.fine = finalFine;

        this.saveData();
        this.showToast(`Book returned. ${finalFine > 0 ? `Fine: ₹${finalFine}` : 'No fine.'}`, finalFine > 0 ? 'warning' : 'success');
    },

    deleteBook(id) {
        if (confirm('Are you sure you want to deactivate this book? Existing transactions will be preserved.')) {
            const book = this.books.find(b => b.id === id);
            if (book) {
                book.isActive = false;
                this.saveData();
                this.renderAll();
                this.showToast('Book deactivated successfully', 'info');
            }
        }
    },

    deleteMember(id) {
        if (confirm('Are you sure you want to deactivate this member? Existing transactions will be preserved.')) {
            const member = this.members.find(m => m.id === id);
            if (member) {
                member.isActive = false;
                this.saveData();
                this.renderAll();
                this.showToast('Member deactivated successfully', 'info');
            }
        }
    },

    // Rendering
    renderAll() {
        this.renderStats();
        this.renderBooks();
        this.renderMembers();
        this.renderTransactions();
        this.renderRecentTransactions();
    },

    renderStats() {
        this.statTotalBooks.textContent = this.books.filter(b => b.isActive !== false).length;
        this.statTotalMembers.textContent = this.members.filter(m => m.isActive !== false).length;

        // Sum of all issued copies
        const issuedCount = this.books.reduce((acc, book) => acc + (book.totalCopies - book.availableCopies), 0);
        this.statBooksIssued.textContent = issuedCount;

        const today = new Date().toISOString().split('T')[0];
        const overdueCount = this.transactions.filter(t => t.status === 'Issued' && t.dueDate < today).length;
        this.statOverdue.textContent = overdueCount;

        // Update Notification Bell Badge
        if (this.notificationBadge) {
            if (overdueCount > 0) {
                this.notificationBadge.style.display = 'flex';
                this.notificationBadge.textContent = overdueCount;
            } else {
                this.notificationBadge.style.display = 'none';
            }
        }
    },

    renderBooks() {
        if (!this.booksTableBody) return;
        const filteredBooks = this.books.filter(b => b.isActive !== false);

        this.booksTableBody.innerHTML = filteredBooks.length ? filteredBooks.map(book => `
            <tr>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${book.isbn}</td>
                <td><span class="badge badge-info">${book.category}</span></td>
                <td>
                    <span class="badge ${book.availableCopies > 0 ? 'badge-success' : 'badge-danger'}">
                        ${book.availableCopies} / ${book.totalCopies}
                    </span>
                </td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-action btn-edit" onclick="app.editBook(${book.id})">Edit</button>
                        <button class="btn-action btn-delete" onclick="app.deleteBook(${book.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `).join('') : '<tr><td colspan="6" style="text-align:center">No books found</td></tr>';
    },

    renderMembers() {
        if (!this.membersTableBody) return;
        const filteredMembers = this.members.filter(m => m.isActive !== false);
        const today = new Date().toISOString().split('T')[0];

        this.membersTableBody.innerHTML = filteredMembers.length ? filteredMembers.map(member => {
            const memberTransactions = this.transactions.filter(t => t.memberId === member.id);
            const activeBorrowed = memberTransactions.filter(t => t.status === 'Issued').length;
            const overdueTransactions = memberTransactions.filter(t => t.status === 'Issued' && t.dueDate < today);
            const overdueCount = overdueTransactions.length;

            const totalDue = overdueTransactions.reduce((acc, t) => acc + this.calculateFine(t.dueDate), 0);

            return `
            <tr>
                <td>${member.name}</td>
                <td>${member.studentID}</td>
                <td>${activeBorrowed}</td>
                <td>
                    <span class="badge ${overdueCount > 0 ? 'badge-danger' : 'badge-success'}">
                        ${overdueCount}
                    </span>
                </td>
                <td>
                    <span class="${totalDue > 0 ? 'text-danger font-weight-bold' : ''}">
                        ${totalDue > 0 ? `₹${totalDue}` : '0'}
                    </span>
                </td>
                <td>
                    <div style="display: flex; gap: 0.5rem;">
                        <button class="btn-action btn-edit" onclick="app.editMember(${member.id})">Edit</button>
                        <button class="btn-action btn-delete" onclick="app.deleteMember(${member.id})">Remove</button>
                    </div>
                </td>
            </tr>
        `}).join('') : '<tr><td colspan="6" style="text-align:center">No members found</td></tr>';
    },

    renderTransactions() {
        if (!this.transactionsTableBody) return;
        const today = new Date().toISOString().split('T')[0];

        const filteredTransactions = this.transactions;

        this.transactionsTableBody.innerHTML = filteredTransactions.length ? filteredTransactions.map(t => {
            const isOverdue = t.status === 'Issued' && t.dueDate < today;
            const fine = t.status === 'Returned' ? t.fine : this.calculateFine(t.dueDate);

            let statusBadge = '';
            if (t.status === 'Returned') {
                statusBadge = '<span class="badge badge-success">Returned</span>';
            } else if (isOverdue) {
                statusBadge = '<span class="badge badge-danger">Overdue</span>';
            } else {
                statusBadge = '<span class="badge badge-warning">Issued</span>';
            }

            return `
            <tr>
                <td>${t.bookTitle}</td>
                <td>${t.memberName}</td>
                <td>${t.issueDate}</td>
                <td>${t.dueDate}</td>
                <td>${statusBadge}</td>
                <td><span class="${fine > 0 ? 'text-danger' : ''}">${fine > 0 ? `₹${fine}` : '-'}</span></td>
                <td>
                    ${t.status === 'Issued' ? `<button class="btn btn-secondary btn-sm" onclick="app.returnBook(${t.id})">Return</button>` : `<span class="text-muted">Returned on ${t.returnDate}</span>`}
                </td>
            </tr>
        `}).join('') : '<tr><td colspan="7" style="text-align:center">No circulation records found</td></tr>';
    },

    renderRecentTransactions() {
        if (!this.recentTransactionsBody) return;
        const recent = this.transactions.slice(-5).reverse();
        const today = new Date().toISOString().split('T')[0];

        const filtered = this.recentSearchTerm
            ? recent.filter(t =>
                t.bookTitle.toLowerCase().includes(this.recentSearchTerm) ||
                t.memberName.toLowerCase().includes(this.recentSearchTerm) ||
                t.status.toLowerCase().includes(this.recentSearchTerm)
            )
            : recent;

        this.recentTransactionsBody.innerHTML = filtered.length ? filtered.map(t => {
            const isOverdue = t.status === 'Issued' && t.dueDate < today;
            let statusBadge = '';

            if (t.status === 'Returned') {
                statusBadge = '<span class="badge badge-success">Returned</span>';
            } else if (isOverdue) {
                statusBadge = '<span class="badge badge-danger">Overdue</span>';
            } else {
                statusBadge = '<span class="badge badge-warning">Issued</span>';
            }

            return `
            <tr>
                <td>${t.bookTitle}</td>
                <td>${t.memberName}</td>
                <td>${t.issueDate}</td>
                <td>${statusBadge}</td>
            </tr>
        `}).join('') : '<tr><td colspan="4" style="text-align:center">No matches found</td></tr>';
    },

    populateSelectors() {
        // Only show active books with available stock
        const availableBooks = this.books.filter(b => b.isActive !== false && b.availableCopies > 0);

        if (availableBooks.length === 0) {
            this.issueBookSelect.innerHTML = '<option value="">No books available!</option>';
        } else {
            this.issueBookSelect.innerHTML = '<option value="">Choose a book...</option>' +
                availableBooks.map(b => `<option value="${b.id}">${b.title}</option>`).join('');
        }

        this.issueMemberSelect.innerHTML = '<option value="">Choose a member...</option>' +
            this.members.filter(m => m.isActive !== false).map(m => `<option value="${m.id}">${m.name}</option>`).join('');
    },

    exportTransactionsCSV() {
        if (this.transactions.length === 0) {
            return this.showToast('No circulation records to export', 'warning');
        }

        const headers = ['Book', 'Member', 'Issued', 'Due Date', 'Status', 'Returned On', 'Fine'];
        const rows = this.transactions.map(t => [
            `"${t.bookTitle}"`,
            `"${t.memberName}"`,
            t.issueDate,
            t.dueDate,
            t.status,
            t.returnDate || '-',
            t.fine || 0
        ]);

        const csvContent = [headers, ...rows].map(e => e.join(",")).join("\n");
        const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement("a");
        const url = URL.createObjectURL(blob);

        link.setAttribute("href", url);
        link.setAttribute("download", `library_transactions_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        this.showToast('Transactions exported as CSV', 'success');
    }
};

// Start the app when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
    app.init();
});
