import { Book, User, IssuedBook, Fine, Booking, ContactMessage } from './types';

function generateId(): string {
  return Date.now().toString(36) + Math.random().toString(36).substr(2, 9);
}

const KEYS = {
  books: 'lib_books',
  users: 'lib_users',
  issued: 'lib_issued',
  fines: 'lib_fines',
  bookings: 'lib_bookings',
  messages: 'lib_messages',
  initialized: 'lib_initialized',
};

function get<T>(key: string): T[] {
  const data = localStorage.getItem(key);
  return data ? JSON.parse(data) : [];
}

function set<T>(key: string, data: T[]): void {
  localStorage.setItem(key, JSON.stringify(data));
}

// Seed data
function initializeData(): void {
  if (localStorage.getItem(KEYS.initialized)) return;

  const adminUser: User = {
    id: 'admin1',
    name: 'Admin',
    email: 'admin@library.com',
    password: 'admin123',
    role: 'admin',
    registeredDate: '2024-01-01',
    active: true,
  };

  const sampleUsers: User[] = [
    adminUser,
    { id: 'user1', name: 'Aarav Sharma', email: 'aarav@email.com', password: 'pass123', role: 'user', registeredDate: '2024-02-15', active: true },
    { id: 'user2', name: 'Priya Patel', email: 'priya@email.com', password: 'pass123', role: 'user', registeredDate: '2024-03-10', active: true },
    { id: 'user3', name: 'Rohan Gupta', email: 'rohan@email.com', password: 'pass123', role: 'user', registeredDate: '2024-04-05', active: true },
  ];

  const sampleBooks: Book[] = [
    { id: 'b1', title: 'Introduction to Algorithms', author: 'Thomas H. Cormen', isbn: '978-0262033848', category: 'Computer Science', quantity: 5, available: 3, addedDate: '2024-01-10' },
    { id: 'b2', title: 'Clean Code', author: 'Robert C. Martin', isbn: '978-0132350884', category: 'Computer Science', quantity: 3, available: 2, addedDate: '2024-01-10' },
    { id: 'b3', title: 'The Great Gatsby', author: 'F. Scott Fitzgerald', isbn: '978-0743273565', category: 'Fiction', quantity: 4, available: 4, addedDate: '2024-01-15' },
    { id: 'b4', title: 'To Kill a Mockingbird', author: 'Harper Lee', isbn: '978-0061120084', category: 'Fiction', quantity: 3, available: 3, addedDate: '2024-01-15' },
    { id: 'b5', title: 'A Brief History of Time', author: 'Stephen Hawking', isbn: '978-0553380163', category: 'Science', quantity: 2, available: 1, addedDate: '2024-02-01' },
    { id: 'b6', title: 'Sapiens', author: 'Yuval Noah Harari', isbn: '978-0062316097', category: 'History', quantity: 4, available: 3, addedDate: '2024-02-01' },
    { id: 'b7', title: 'The Art of War', author: 'Sun Tzu', isbn: '978-1599869773', category: 'Philosophy', quantity: 2, available: 2, addedDate: '2024-02-10' },
    { id: 'b8', title: 'Design Patterns', author: 'Gang of Four', isbn: '978-0201633610', category: 'Computer Science', quantity: 3, available: 3, addedDate: '2024-02-10' },
    { id: 'b9', title: 'Pride and Prejudice', author: 'Jane Austen', isbn: '978-0141439518', category: 'Fiction', quantity: 5, available: 5, addedDate: '2024-03-01' },
    { id: 'b10', title: 'The Lean Startup', author: 'Eric Ries', isbn: '978-0307887894', category: 'Business', quantity: 3, available: 2, addedDate: '2024-03-01' },
    { id: 'b11', title: '1984', author: 'George Orwell', isbn: '978-0451524935', category: 'Fiction', quantity: 4, available: 4, addedDate: '2024-03-15' },
    { id: 'b12', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', isbn: '978-0374533557', category: 'Psychology', quantity: 2, available: 2, addedDate: '2024-03-15' },
  ];

  const today = new Date();
  const pastDate1 = new Date(today); pastDate1.setDate(today.getDate() - 20);
  const pastDate2 = new Date(today); pastDate2.setDate(today.getDate() - 10);
  const dueDate1 = new Date(pastDate1); dueDate1.setDate(pastDate1.getDate() + 14);
  const dueDate2 = new Date(pastDate2); dueDate2.setDate(pastDate2.getDate() + 14);

  const sampleIssued: IssuedBook[] = [
    { id: 'iss1', bookId: 'b1', userId: 'user1', issueDate: pastDate1.toISOString().split('T')[0], dueDate: dueDate1.toISOString().split('T')[0], returnDate: null, returned: false },
    { id: 'iss2', bookId: 'b2', userId: 'user2', issueDate: pastDate2.toISOString().split('T')[0], dueDate: dueDate2.toISOString().split('T')[0], returnDate: null, returned: false },
    { id: 'iss3', bookId: 'b5', userId: 'user1', issueDate: pastDate2.toISOString().split('T')[0], dueDate: dueDate2.toISOString().split('T')[0], returnDate: null, returned: false },
    { id: 'iss4', bookId: 'b6', userId: 'user3', issueDate: pastDate1.toISOString().split('T')[0], dueDate: dueDate1.toISOString().split('T')[0], returnDate: null, returned: false },
    { id: 'iss5', bookId: 'b10', userId: 'user2', issueDate: pastDate2.toISOString().split('T')[0], dueDate: dueDate2.toISOString().split('T')[0], returnDate: null, returned: false },
    { id: 'iss6', bookId: 'b1', userId: 'user3', issueDate: pastDate1.toISOString().split('T')[0], dueDate: dueDate1.toISOString().split('T')[0], returnDate: null, returned: false },
  ];

  const sampleMessages: ContactMessage[] = [
    { id: 'msg1', userId: 'user1', name: 'Aarav Sharma', email: 'aarav@email.com', subject: 'Library Hours', message: 'What are the library opening hours on weekends?', date: '2024-04-01', read: false },
    { id: 'msg2', userId: 'user2', name: 'Priya Patel', email: 'priya@email.com', subject: 'Book Suggestion', message: 'Can you add more books on Machine Learning?', date: '2024-04-05', read: true },
  ];

  set(KEYS.users, sampleUsers);
  set(KEYS.books, sampleBooks);
  set(KEYS.issued, sampleIssued);
  set(KEYS.fines, []);
  set(KEYS.bookings, []);
  set(KEYS.messages, sampleMessages);
  localStorage.setItem(KEYS.initialized, 'true');
}

initializeData();

// ---- BOOKS ----
export const bookStore = {
  getAll: (): Book[] => get<Book>(KEYS.books),
  getById: (id: string): Book | undefined => get<Book>(KEYS.books).find(b => b.id === id),
  add: (book: Omit<Book, 'id' | 'addedDate' | 'available'>): Book => {
    const books = get<Book>(KEYS.books);
    const newBook: Book = { ...book, id: generateId(), addedDate: new Date().toISOString().split('T')[0], available: book.quantity };
    books.push(newBook);
    set(KEYS.books, books);
    return newBook;
  },
  update: (id: string, updates: Partial<Book>): Book | null => {
    const books = get<Book>(KEYS.books);
    const idx = books.findIndex(b => b.id === id);
    if (idx === -1) return null;
    books[idx] = { ...books[idx], ...updates };
    set(KEYS.books, books);
    return books[idx];
  },
  delete: (id: string): boolean => {
    const books = get<Book>(KEYS.books);
    const filtered = books.filter(b => b.id !== id);
    set(KEYS.books, filtered);
    return filtered.length < books.length;
  },
  getCategories: (): string[] => {
    const books = get<Book>(KEYS.books);
    return [...new Set(books.map(b => b.category))];
  },
};

// ---- USERS ----
export const userStore = {
  getAll: (): User[] => get<User>(KEYS.users),
  getById: (id: string): User | undefined => get<User>(KEYS.users).find(u => u.id === id),
  login: (email: string, password: string): User | null => {
    const users = get<User>(KEYS.users);
    return users.find(u => u.email === email && u.password === password && u.active) || null;
  },
  register: (name: string, email: string, password: string): User | string => {
    const users = get<User>(KEYS.users);
    if (users.find(u => u.email === email)) return 'Email already registered';
    const newUser: User = { id: generateId(), name, email, password, role: 'user', registeredDate: new Date().toISOString().split('T')[0], active: true };
    users.push(newUser);
    set(KEYS.users, users);
    return newUser;
  },
  update: (id: string, updates: Partial<User>): User | null => {
    const users = get<User>(KEYS.users);
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    set(KEYS.users, users);
    return users[idx];
  },
  toggleActive: (id: string): boolean => {
    const users = get<User>(KEYS.users);
    const idx = users.findIndex(u => u.id === id);
    if (idx === -1) return false;
    users[idx].active = !users[idx].active;
    set(KEYS.users, users);
    return true;
  },
};

// ---- ISSUED BOOKS ----
export const issuedStore = {
  getAll: (): IssuedBook[] => get<IssuedBook>(KEYS.issued),
  getByUser: (userId: string): IssuedBook[] => get<IssuedBook>(KEYS.issued).filter(i => i.userId === userId),
  getActiveByBook: (bookId: string): IssuedBook[] => get<IssuedBook>(KEYS.issued).filter(i => i.bookId === bookId && !i.returned),
  issue: (bookId: string, userId: string): IssuedBook | string => {
    const books = get<Book>(KEYS.books);
    const book = books.find(b => b.id === bookId);
    if (!book) return 'Book not found';
    if (book.available <= 0) return 'No copies available';
    
    const issued = get<IssuedBook>(KEYS.issued);
    const alreadyIssued = issued.find(i => i.bookId === bookId && i.userId === userId && !i.returned);
    if (alreadyIssued) return 'You already have this book issued';

    const issueDate = new Date();
    const dueDate = new Date();
    dueDate.setDate(issueDate.getDate() + 14);

    const newIssue: IssuedBook = {
      id: generateId(),
      bookId, userId,
      issueDate: issueDate.toISOString().split('T')[0],
      dueDate: dueDate.toISOString().split('T')[0],
      returnDate: null,
      returned: false,
    };

    issued.push(newIssue);
    set(KEYS.issued, issued);

    book.available -= 1;
    set(KEYS.books, books);

    return newIssue;
  },
  returnBook: (issueId: string): { fine: number } | string => {
    const issued = get<IssuedBook>(KEYS.issued);
    const idx = issued.findIndex(i => i.id === issueId);
    if (idx === -1) return 'Issue record not found';
    if (issued[idx].returned) return 'Already returned';

    const returnDate = new Date();
    issued[idx].returned = true;
    issued[idx].returnDate = returnDate.toISOString().split('T')[0];
    set(KEYS.issued, issued);

    // Update book availability
    const books = get<Book>(KEYS.books);
    const bookIdx = books.findIndex(b => b.id === issued[idx].bookId);
    if (bookIdx !== -1) {
      books[bookIdx].available += 1;
      set(KEYS.books, books);

      // Check for advance bookings
      const bookings = get<Booking>(KEYS.bookings);
      const pendingBooking = bookings.find(bk => bk.bookId === issued[idx].bookId && bk.status === 'pending');
      if (pendingBooking) {
        pendingBooking.notified = true;
        set(KEYS.bookings, bookings);
      }
    }

    // Calculate fine
    const dueDate = new Date(issued[idx].dueDate);
    let fineAmount = 0;
    if (returnDate > dueDate) {
      const diffDays = Math.ceil((returnDate.getTime() - dueDate.getTime()) / (1000 * 60 * 60 * 24));
      fineAmount = diffDays * 5;

      const fines = get<Fine>(KEYS.fines);
      fines.push({
        id: generateId(),
        userId: issued[idx].userId,
        issuedBookId: issueId,
        amount: fineAmount,
        paid: false,
        generatedDate: returnDate.toISOString().split('T')[0],
        paidDate: null,
      });
      set(KEYS.fines, fines);
    }

    return { fine: fineAmount };
  },
};

// ---- FINES ----
export const fineStore = {
  getAll: (): Fine[] => get<Fine>(KEYS.fines),
  getByUser: (userId: string): Fine[] => get<Fine>(KEYS.fines).filter(f => f.userId === userId),
  markPaid: (fineId: string): boolean => {
    const fines = get<Fine>(KEYS.fines);
    const idx = fines.findIndex(f => f.id === fineId);
    if (idx === -1) return false;
    fines[idx].paid = true;
    fines[idx].paidDate = new Date().toISOString().split('T')[0];
    set(KEYS.fines, fines);
    return true;
  },
};

// ---- BOOKINGS ----
export const bookingStore = {
  getAll: (): Booking[] => get<Booking>(KEYS.bookings),
  getByUser: (userId: string): Booking[] => get<Booking>(KEYS.bookings).filter(b => b.userId === userId),
  create: (bookId: string, userId: string): Booking | string => {
    const bookings = get<Booking>(KEYS.bookings);
    const existing = bookings.find(b => b.bookId === bookId && b.userId === userId && b.status === 'pending');
    if (existing) return 'You already have a pending booking for this book';

    const newBooking: Booking = {
      id: generateId(),
      bookId, userId,
      bookingDate: new Date().toISOString().split('T')[0],
      status: 'pending',
      notified: false,
    };
    bookings.push(newBooking);
    set(KEYS.bookings, bookings);
    return newBooking;
  },
  cancel: (bookingId: string): boolean => {
    const bookings = get<Booking>(KEYS.bookings);
    const idx = bookings.findIndex(b => b.id === bookingId);
    if (idx === -1) return false;
    bookings[idx].status = 'cancelled';
    set(KEYS.bookings, bookings);
    return true;
  },
  fulfill: (bookingId: string): boolean => {
    const bookings = get<Booking>(KEYS.bookings);
    const idx = bookings.findIndex(b => b.id === bookingId);
    if (idx === -1) return false;
    bookings[idx].status = 'fulfilled';
    set(KEYS.bookings, bookings);
    return true;
  },
};

// ---- CONTACT MESSAGES ----
export const messageStore = {
  getAll: (): ContactMessage[] => get<ContactMessage>(KEYS.messages),
  add: (msg: Omit<ContactMessage, 'id' | 'date' | 'read'>): ContactMessage => {
    const messages = get<ContactMessage>(KEYS.messages);
    const newMsg: ContactMessage = { ...msg, id: generateId(), date: new Date().toISOString().split('T')[0], read: false };
    messages.push(newMsg);
    set(KEYS.messages, messages);
    return newMsg;
  },
  markRead: (msgId: string): boolean => {
    const messages = get<ContactMessage>(KEYS.messages);
    const idx = messages.findIndex(m => m.id === msgId);
    if (idx === -1) return false;
    messages[idx].read = true;
    set(KEYS.messages, messages);
    return true;
  },
};
