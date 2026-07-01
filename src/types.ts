export interface Book {
  id: string;
  title: string;
  author: string;
  isbn: string;
  category: string;
  quantity: number;
  available: number;
  addedDate: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
  registeredDate: string;
  active: boolean;
}

export interface IssuedBook {
  id: string;
  bookId: string;
  userId: string;
  issueDate: string;
  dueDate: string;
  returnDate: string | null;
  returned: boolean;
}

export interface Fine {
  id: string;
  userId: string;
  issuedBookId: string;
  amount: number;
  paid: boolean;
  generatedDate: string;
  paidDate: string | null;
}

export interface Booking {
  id: string;
  bookId: string;
  userId: string;
  bookingDate: string;
  status: 'pending' | 'fulfilled' | 'cancelled';
  notified: boolean;
}

export interface ContactMessage {
  id: string;
  userId: string | null;
  name: string;
  email: string;
  subject: string;
  message: string;
  date: string;
  read: boolean;
}
