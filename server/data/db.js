const { v4: uuidv4 } = require('uuid');
const bcrypt = require('bcryptjs');

// ─── In-Memory Data Store ─────────────────────────────────────────────────────
// (Replace with MongoDB/PostgreSQL in production)
const db = {
  users: [],
  connections: [],
  posts: [],
  messages: [],
  ready: false   // flag: true once seed data is loaded
};

// ─── Seed Demo Data ───────────────────────────────────────────────────────────
async function seedData() {
  const hashedPassword = await bcrypt.hash('password123', 10);

  db.users = [
    {
      id: 'user-001',
      name: 'Naveen Kumar',
      email: 'naveen@example.com',
      password: hashedPassword,
      role: 'alumni',
      graduationYear: 2022,
      department: 'Computer Science',
      company: 'Google',
      jobTitle: 'Software Engineer',
      location: 'Bangalore, India',
      bio: 'Passionate software engineer with expertise in full-stack development. Love helping juniors navigate the tech industry.',
      skills: ['JavaScript', 'React', 'Node.js', 'Python', 'AWS'],
      linkedin: 'https://linkedin.com/in/naveen-kumar',
      github: 'https://github.com/naveen-kumar-sde',
      avatar: 'NK',
      avatarColor: '#6366f1',
      isAvailableForMentoring: true,
      connections: [],
      createdAt: new Date('2024-01-15').toISOString()
    },
    {
      id: 'user-002',
      name: 'Priya Sharma',
      email: 'priya@example.com',
      password: hashedPassword,
      role: 'alumni',
      graduationYear: 2021,
      department: 'Electronics & Communication',
      company: 'Microsoft',
      jobTitle: 'Product Manager',
      location: 'Hyderabad, India',
      bio: 'Product Manager at Microsoft. Passionate about building products that solve real-world problems. Open to mentoring students.',
      skills: ['Product Management', 'Agile', 'Data Analysis', 'UX Research'],
      linkedin: 'https://linkedin.com/in/priya-sharma',
      github: '',
      avatar: 'PS',
      avatarColor: '#ec4899',
      isAvailableForMentoring: true,
      connections: [],
      createdAt: new Date('2024-02-10').toISOString()
    },
    {
      id: 'user-003',
      name: 'Rahul Verma',
      email: 'rahul@example.com',
      password: hashedPassword,
      role: 'alumni',
      graduationYear: 2020,
      department: 'Mechanical Engineering',
      company: 'Tesla',
      jobTitle: 'Senior Engineer',
      location: 'Pune, India',
      bio: 'Working on cutting-edge EV technology at Tesla. Bridging mechanical and software engineering.',
      skills: ['AutoCAD', 'MATLAB', 'Python', 'Electric Vehicles', 'IoT'],
      linkedin: 'https://linkedin.com/in/rahul-verma',
      github: '',
      avatar: 'RV',
      avatarColor: '#10b981',
      isAvailableForMentoring: false,
      connections: [],
      createdAt: new Date('2024-03-01').toISOString()
    },
    {
      id: 'user-004',
      name: 'Anjali Singh',
      email: 'anjali@example.com',
      password: hashedPassword,
      role: 'alumni',
      graduationYear: 2023,
      department: 'Information Technology',
      company: 'Infosys',
      jobTitle: 'Data Scientist',
      location: 'Chennai, India',
      bio: 'Data Scientist specializing in NLP and computer vision. Always eager to discuss machine learning innovations.',
      skills: ['Python', 'TensorFlow', 'SQL', 'Machine Learning', 'NLP'],
      linkedin: 'https://linkedin.com/in/anjali-singh',
      github: '',
      avatar: 'AS',
      avatarColor: '#f59e0b',
      isAvailableForMentoring: true,
      connections: [],
      createdAt: new Date('2024-01-20').toISOString()
    },
    {
      id: 'user-005',
      name: 'Karthik Rajan',
      email: 'karthik@example.com',
      password: hashedPassword,
      role: 'alumni',
      graduationYear: 2019,
      department: 'Computer Science',
      company: 'Amazon',
      jobTitle: 'Tech Lead',
      location: 'Seattle, USA',
      bio: 'Tech Lead at Amazon AWS. 7 years of experience in distributed systems and cloud architecture.',
      skills: ['Java', 'AWS', 'Microservices', 'Kubernetes', 'System Design'],
      linkedin: 'https://linkedin.com/in/karthik-rajan',
      github: '',
      avatar: 'KR',
      avatarColor: '#8b5cf6',
      isAvailableForMentoring: true,
      connections: [],
      createdAt: new Date('2024-02-28').toISOString()
    },
    {
      id: 'user-006',
      name: 'Meena Krishnan',
      email: 'meena@example.com',
      password: hashedPassword,
      role: 'student',
      graduationYear: 2026,
      department: 'Computer Science',
      company: '',
      jobTitle: 'Student',
      location: 'Chennai, India',
      bio: 'Final year CSE student interested in web development and open-source contributions.',
      skills: ['HTML', 'CSS', 'JavaScript', 'React', 'Git'],
      linkedin: '',
      github: '',
      avatar: 'MK',
      avatarColor: '#06b6d4',
      isAvailableForMentoring: false,
      connections: [],
      createdAt: new Date('2024-04-01').toISOString()
    }
  ];

  db.posts = [
    {
      id: 'post-001',
      authorId: 'user-001',
      content: '🎯 Just completed my 2nd year at Google! Key lessons learned:\n\n1. Code reviews are your best friend\n2. Documentation saves lives (future you will thank you)\n3. Soft skills matter as much as technical skills\n4. Never stop learning\n\nHappy to chat with anyone looking to crack top tech companies! Drop a message. #TechLife #Mentoring',
      likes: ['user-002', 'user-004', 'user-006'],
      comments: [
        { id: 'c-001', authorId: 'user-006', content: 'This is so inspiring! Would love to connect and get some guidance.', createdAt: new Date('2024-05-10').toISOString() }
      ],
      tags: ['TechLife', 'Mentoring', 'Google'],
      createdAt: new Date('2024-05-09').toISOString()
    },
    {
      id: 'post-002',
      authorId: 'user-002',
      content: '📢 Exciting news! My team at Microsoft just launched a new AI-powered feature. The journey from idea to production took 6 months of iteration, user research, and countless A/B tests.\n\nFor students aspiring to be PMs: Start with building side projects, understand user problems deeply, and learn basic SQL. These three things will set you apart. #ProductManagement #Microsoft',
      likes: ['user-001', 'user-003', 'user-005'],
      comments: [],
      tags: ['ProductManagement', 'Microsoft', 'AI'],
      createdAt: new Date('2024-05-08').toISOString()
    },
    {
      id: 'post-003',
      authorId: 'user-005',
      content: '🚀 Hosting a FREE System Design workshop this weekend for final year students!\n\nTopics covered:\n• Load Balancers & Caching\n• Database Sharding\n• Microservices Architecture\n• Real-world case studies\n\nComment "INTERESTED" to get the Zoom link! Limited to 50 seats. #SystemDesign #Workshop #AWS',
      likes: ['user-002', 'user-004', 'user-006', 'user-001'],
      comments: [
        { id: 'c-002', authorId: 'user-006', content: 'INTERESTED! This sounds amazing!', createdAt: new Date('2024-05-07').toISOString() }
      ],
      tags: ['SystemDesign', 'Workshop', 'AWS'],
      createdAt: new Date('2024-05-07').toISOString()
    }
  ];

  db.connections = [
    { id: 'conn-001', fromId: 'user-006', toId: 'user-001', status: 'pending', createdAt: new Date().toISOString() }
  ];

  db.ready = true;
  console.log('✅ Seed data loaded — 6 users, 3 posts, 1 connection');
}

// Export db immediately; seeding runs in background.
// Routes that need data will find it ready within milliseconds.
seedData().catch(err => console.error('❌ Seed error:', err));

module.exports = db;
