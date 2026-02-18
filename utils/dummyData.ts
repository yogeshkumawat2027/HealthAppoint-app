// Dummy user data for testing without backend
// 
// Available test credentials:
// 1. Username: testuser | Password: password123
// 2. Username: john | Password: 123456
// 3. Username: admin | Password: admin
//
export const DUMMY_USERS = [
  {
    id: 'user1',
    username: 'testuser',
    password: 'password123',
    email: 'testuser@example.com',
    fullName: 'Test User',
    phone: '1234567890',
  },
  {
    id: 'user2',
    username: 'john',
    password: '123456',
    email: 'john@example.com',
    fullName: 'John Doe',
    phone: '9876543210',
  },
  {
    id: 'user3',
    username: 'admin',
    password: 'admin',
    email: 'admin@healthappoint.com',
    fullName: 'Admin User',
    phone: '5555555555',
  },
];

// Dummy doctors data
export const DUMMY_DOCTORS = [
  {
    _id: 'doc1',
    fullName: 'Dr. Sarah Johnson',
    specialization: 'Cardiologist',
    appointmentFee: 500,
    slotDuration: 30,
    workingDays: ['Mon', 'Wed', 'Fri'],
    startTime: '09:00',
    endTime: '17:00',
  },
  {
    _id: 'doc2',
    fullName: 'Dr. Michael Chen',
    specialization: 'Pediatrician',
    appointmentFee: 400,
    slotDuration: 30,
    workingDays: ['Tue', 'Thu', 'Sat'],
    startTime: '10:00',
    endTime: '18:00',
  },
  {
    _id: 'doc3',
    fullName: 'Dr. Emily Davis',
    specialization: 'Dermatologist',
    appointmentFee: 600,
    slotDuration: 45,
    workingDays: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
    startTime: '08:00',
    endTime: '16:00',
  },
  {
    _id: 'doc4',
    fullName: 'Dr. Robert Wilson',
    specialization: 'Orthopedic',
    appointmentFee: 700,
    slotDuration: 30,
    workingDays: ['Mon', 'Wed', 'Fri', 'Sat'],
    startTime: '09:00',
    endTime: '17:00',
  },
];

// Use dummy data flag - set to true to use dummy data, false to use backend
// When true: App works offline with predefined users and doctors
// When false: App connects to backend API
export const USE_DUMMY_DATA = true;
