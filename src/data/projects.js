// Static projects data — no backend needed
export const projectsData = [
  {
    id: 'abraventure',
    title: 'ABRAVENTURE',
    subtitle: 'Web-Based Integrated Tourism Information & Homestay Management System',
    category: 'Full-Stack Application',
    featured: true,
    tagline: 'A centralized digital ecosystem for the Province of Abra linking tourists, local homestays, and municipal tourism officers.',
    image: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?q=80&w=1200&auto=format&fit=crop',
    technologies: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'Neon DB', 'Tailwind CSS', 'Leaflet Maps', 'Vercel'],
    githubUrl: 'https://github.com/pengdev-works',
    liveUrl: 'https://abraventure.vercel.app/',
    shortDescription:
      'Integrated tourism discovery and homestay booking portal featuring interactive municipality maps and administrative management dashboards for the Province of Abra.',
    overview:
      'ABRAVENTURE is a province-wide digital tourism infrastructure engineered to digitize tourism information, streamline homestay reservations, and empower municipal tourism administrators with real-time analytics across 27 municipalities of Abra (CAR), Philippines.',
    problem:
      'The Province of Abra lacked a unified online tourism registry. Local homestay operators relied on manual booking logs, while prospective tourists struggled to find verified lodging, eco-tourism spots, municipal guidelines, and reliable transport directions.',
    solution:
      'Developed a responsive full-stack platform featuring interactive GIS-enabled Leaflet maps for tourist spots, an automated homestay availability & booking engine, accreditation verification, and multi-tier administrative dashboards for provincial and municipal tourism officers.',
    keyFeatures: [
      'Multi-Tier DOT Administration (Provincial & Municipal officer access levels).',
      'Interactive Leaflet maps highlighting 27 municipalities and 100+ tourist spots.',
      'Homestay directory with real-time room availability, pricing, and reservation inquiry engine.',
      'Accreditation submission & approval workflow for homestays and local tour guides.',
      'Automated visitor statistics reporting and analytics export.',
      'Verified user reviews and eco-tourism activity discovery module.',
    ],
    role: 'Lead Full-Stack Developer',
    roleDetails:
      'Designed the PostgreSQL database schema on Neon, authored RESTful API endpoints in Node.js/Express, implemented JWT multi-role authentication, and built the entire React + Leaflet frontend interface.',
    createdAt: '2026-03-01T00:00:00.000Z',
  },
  {
    id: 'classroom-schedule',
    title: 'Classroom Schedule Management System',
    subtitle: 'Automated Academic Scheduling & Conflict Detection Platform',
    category: 'Management System',
    featured: false,
    tagline: 'An intelligent scheduling system engineered to eliminate room overlaps, teacher double-booking, and section timetable conflicts.',
    image: 'https://images.unsplash.com/photo-1509062522246-3755977927d7?q=80&w=1200&auto=format&fit=crop',
    technologies: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'Tailwind CSS', 'Lucide Icons'],
    githubUrl: 'https://github.com/pengdev-works/Classroom-Schedule',
    liveUrl: 'https://classroom-schedule-ten.vercel.app/',
    shortDescription:
      'Academic resource planning tool with automated time slot conflict detection, instructor workload monitoring, and printable timetables.',
    overview:
      'A comprehensive institutional scheduling software designed for academic departments to manage classrooms, instructors, course subjects, and class sections without scheduling overlaps.',
    problem:
      'Manual schedule generation using spreadsheets frequently resulted in room assignment clashes, instructor over-allocation, and time slot conflicts during semester enrollment preparation.',
    solution:
      'Engineered a matrix scheduling engine in Node.js that validates new section assignments against existing room schedules and instructor availability in real time before persisting to PostgreSQL.',
    keyFeatures: [
      'Real-time schedule conflict engine (detects room, instructor, and section overlaps).',
      'Interactive weekly timetable visual grid with drag-and-drop course placement.',
      'Instructor workload balancing and room utilization metrics.',
      'One-click schedule export to PDF and printable format.',
    ],
    role: 'Full-Stack Developer',
    roleDetails: '',
    createdAt: '2025-10-15T00:00:00.000Z',
  },
  {
    id: 'barangay-system',
    title: 'Barangay Management System',
    subtitle: 'Local Government Resident Record & Clearance Digitization',
    category: 'Management System',
    featured: false,
    tagline: 'A secure digital record portal simplifying resident profiling, document requests, and community blotter tracking.',
    image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1200&auto=format&fit=crop',
    technologies: ['React', 'Node.js', 'Express.js', 'MySQL', 'Tailwind CSS', 'Vercel'],
    githubUrl: 'https://github.com/pengdev-works/Barangay-Management-System',
    liveUrl: 'https://barangay-management-system-navy.vercel.app/',
    shortDescription:
      'Community record management system for issuing certificates, managing resident databases, and monitoring household statistics.',
    overview:
      'Designed for barangay government offices to replace manual paper logbooks with a searchable, role-based database of resident records.',
    problem:
      'Issuing barangay clearances, residency certifications, and indigency certificates required tedious paper searches through physical filing cabinets.',
    solution:
      'Built a centralized MySQL-backed application that searches resident profiles in milliseconds, generates standardized printable PDF certificates with watermarks, and maintains an immutable blotter log.',
    keyFeatures: [
      'Instant resident search with multi-parameter filtering (family name, purok, voter status).',
      'One-click issuance and preview of barangay clearances, certifications, and business permits.',
      'Incident report / blotter management with confidentiality status tracking.',
      'Demographic insights with visual breakdowns of age, gender, and employment stats.',
    ],
    role: 'Full-Stack Developer',
    roleDetails: '',
    createdAt: '2025-06-20T00:00:00.000Z',
  },
  {
    id: 'karinderya-ko',
    title: 'Karinderya Ko',
    subtitle: 'Local Food Ordering & Inventory Platform',
    category: 'Web Application',
    featured: false,
    tagline: 'A lightweight food ordering web application empowering neighborhood food stalls with online menus and order queues.',
    image: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?q=80&w=1200&auto=format&fit=crop',
    technologies: ['React', 'Node.js', 'Express.js', 'PostgreSQL', 'Tailwind CSS'],
    githubUrl: 'https://github.com/pengdev-works/KarinderyaKo',
    liveUrl: 'https://karinderyako.vercel.app/',
    shortDescription:
      'Mobile-first ordering platform for local food vendors featuring daily menu updates, shopping cart, and live order status.',
    overview:
      'A streamlined point-of-sale and customer ordering application designed specifically for Filipino small-scale food stalls (karinderyas).',
    problem:
      'Small food stall operators struggled with daily dish communication, customer queues during lunch hours, and accurate inventory accounting.',
    solution:
      'Engineered a fast, low-bandwidth web app enabling stall owners to post daily menus with dish availability, receive customer orders in advance, and track daily sales.',
    keyFeatures: [
      'Dynamic daily menu manager with dish sold-out toggles.',
      'Client-side shopping cart with real-time bill computation.',
      'Order queue screen for kitchen preparation tracking.',
      'Lightweight, mobile-optimized UI running seamlessly on budget smartphones.',
    ],
    role: 'Frontend & Backend Developer',
    roleDetails: '',
    createdAt: '2024-11-10T00:00:00.000Z',
  },
];
