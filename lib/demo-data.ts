import type {
  Announcement,
  AppNotification,
  Evaluation,
  EvaluatorProfile,
  EventInfo,
  EventScheduleItem,
  ShortlistEntry,
  StallAllocation,
  Submission,
  Team,
} from '@/lib/types';

export const DEFAULT_DEADLINE_ISO = '2027-02-20T23:59:59+05:30';

export const SAMPLE_EVALUATORS: EvaluatorProfile[] = [
  { name: 'Aarav Mehta', area: 'Artificial Intelligence' },
  { name: 'Rhea Kapoor', area: 'Product Innovation' },
  { name: 'Kabir Malhotra', area: 'Entrepreneurship' },
  { name: 'Ananya Sharma', area: 'Data Science' },
  { name: 'Vihaan Khanna', area: 'Cybersecurity' },
  { name: 'Meera Nair', area: 'Sustainability' },
  { name: 'Arjun Bhatia', area: 'Software Engineering' },
  { name: 'Ishita Rao', area: 'Healthcare Technology' },
  { name: 'Advait Menon', area: 'FinTech' },
  { name: 'Sana Qureshi', area: 'Social Innovation' },
  { name: 'Reyansh Sethi', area: 'Cloud Computing' },
  { name: 'Aditi Verma', area: 'EdTech' },
  { name: 'Karan Desai', area: 'Robotics' },
  { name: 'Nisha Reddy', area: 'Business Strategy' },
  { name: 'Devansh Gupta', area: 'IoT' },
  { name: 'Tara Mukherjee', area: 'UX and Design' },
  { name: 'Neil Fernandes', area: 'Deep Technology' },
  { name: 'Simran Gill', area: 'Green Technology' },
  { name: 'Rudra Chawla', area: 'Startup Mentorship' },
  { name: 'Myra Iyer', area: 'Digital Transformation' },
].map(({ name, area }, idx) => ({
  id: `sample-eval-${idx + 1}`,
  display_name: name,
  designation: `${area} Specialist (Sample Profile)`,
  organization: 'Unconfirmed Sample Panel',
  expertise: [area, 'Innovation Review'],
  bio: 'Illustrative sample evaluator profile for prototype demonstration. Organizers will replace or confirm judge details before launch.',
  is_sample_profile: true,
  max_assignments: 25,
  is_active: true,
}));

export const SAMPLE_EVENT: EventInfo = {
  id: '00000000-0000-0000-0000-000000000001',
  title: 'INNOVATE X Grand Finale & Innovation Expo',
  city: 'Gurugram',
  venue_name: 'To be confirmed by organizers',
  venue_address: 'Gurugram, Haryana, India (Configurable in Admin Portal)',
  day_1_date: 'Day 1 — Date configurable by Admin',
  day_2_date: 'Day 2 — Date configurable by Admin',
  expo_info:
    'Top 100 shortlisted student teams showcase working prototypes, system architectures, and pitch decks at dedicated exhibition stalls.',
  presentation_guidelines:
    'Finalist teams receive a dedicated exhibition stall and a scheduled jury presentation slot. Exact slot timings are published after shortlist confirmation.',
  is_published: true,
};

export const SAMPLE_SCHEDULES: EventScheduleItem[] = [
  {
    id: 'sched-1',
    event_id: SAMPLE_EVENT.id,
    day_number: 1,
    time_slot: '09:00 AM – 10:30 AM',
    title: 'Registration and Welcome',
    description: 'Participant check-in, team badge issuance, and opening orientation.',
    location: 'Main Registration Desk',
    sort_order: 1,
  },
  {
    id: 'sched-2',
    event_id: SAMPLE_EVENT.id,
    day_number: 1,
    time_slot: '10:30 AM – 01:30 PM',
    title: 'Finalist Presentations & Innovation Expo',
    description: 'Live prototype demonstrations at assigned exhibition stalls and stage pitches.',
    location: 'Expo Hall & Pitch Rooms',
    sort_order: 2,
  },
  {
    id: 'sched-3',
    event_id: SAMPLE_EVENT.id,
    day_number: 1,
    time_slot: '02:30 PM – 05:00 PM',
    title: 'Jury Evaluation & Industry Networking',
    description: 'On-site jury walkthroughs, Q&A rounds, and industry networking.',
    location: 'Exhibition Stalls',
    sort_order: 3,
  },
  {
    id: 'sched-4',
    event_id: SAMPLE_EVENT.id,
    day_number: 2,
    time_slot: '10:00 AM – 12:00 PM',
    title: 'Cultural Program & Guest Addresses',
    description: 'Student cultural showcase and guest addresses (speakers configurable by organizers).',
    location: 'Main Auditorium',
    sort_order: 1,
  },
  {
    id: 'sched-5',
    event_id: SAMPLE_EVENT.id,
    day_number: 2,
    time_slot: '02:00 PM – 04:00 PM',
    title: 'Final Results & Prize Distribution',
    description: 'Announcement of top winners (₹1,00,000 / ₹50,000 / ₹30,000) and certificate distribution.',
    location: 'Main Auditorium',
    sort_order: 2,
  },
  {
    id: 'sched-6',
    event_id: SAMPLE_EVENT.id,
    day_number: 2,
    time_slot: '04:00 PM – 05:00 PM',
    title: 'Closing Ceremony',
    description: 'Closing remarks and group photographs.',
    location: 'Main Auditorium',
    sort_order: 3,
  },
];

export const SAMPLE_TEAM: Team = {
  id: 'demo-team-1',
  name: 'AgriNova',
  college: 'Sample Engineering Institute',
  leader_id: 'demo-student-1',
  team_code: 'IXAGRI01',
  max_members: 4,
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  members: [
    {
      id: 'tm-1',
      team_id: 'demo-team-1',
      full_name: 'Demo Team Leader',
      email: 'leader@example.edu',
      phone: '+91 90000 00001',
      college: 'Sample Engineering Institute',
      course: 'B.Tech Computer Science',
      year_of_study: '3rd Year',
      role_in_team: 'leader',
      created_at: new Date().toISOString(),
    },
    {
      id: 'tm-2',
      team_id: 'demo-team-1',
      full_name: 'Demo Team Member',
      email: 'member@example.edu',
      phone: '+91 90000 00002',
      college: 'Sample Engineering Institute',
      course: 'B.Tech Electronics',
      year_of_study: '3rd Year',
      role_in_team: 'member',
      created_at: new Date().toISOString(),
    },
  ],
};

export const SAMPLE_SUBMISSIONS: Submission[] = [
  {
    id: 'demo-sub-1',
    application_id: 'IX-2027-001',
    team_id: 'demo-team-1',
    submitted_by: 'demo-student-1',
    project_title: 'AI-Powered Crop Health Assistant',
    domain: 'Agriculture',
    team_name: 'AgriNova',
    college_name: 'Sample Engineering Institute',
    problem_description:
      'Smallholder farmers frequently detect fungal and nutrient-deficiency crop diseases too late, resulting in 20–35% preventable yield loss.',
    problem_background:
      'Rural agricultural extension services have limited reach, and existing diagnostics require lab turnaround or high-bandwidth cloud connectivity.',
    target_audience: 'Smallholder farmers and regional agricultural cooperatives.',
    why_it_matters:
      'Early, offline-capable diagnosis preserves farmer income and reduces excessive pesticide usage.',
    solution_description:
      'An offline-first mobile vision assistant using quantized edge models to identify leaf pathology and recommend localized, low-cost interventions.',
    innovation_uniqueness:
      'Combines lightweight on-device inference with regional language voice guidance and SMS fallback.',
    technical_approach:
      'MobileNetV3 quantized TFLite model packaged in a React Native app with local SQLite sync.',
    feasibility:
      'Tested on publicly available PlantVillage datasets; pilot-ready on entry-level Android smartphones.',
    expected_impact:
      'Potential to reduce late-stage crop loss by 15–25% across pilot farming clusters.',
    scalability:
      'Modular crop packs allow rapid expansion across wheat, rice, and horticultural crops.',
    leader_contact_email: 'leader@example.edu',
    leader_contact_phone: '+91 90000 00001',
    originality_declared: true,
    terms_accepted: true,
    status: 'Under Evaluation',
    current_step: 6,
    submitted_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    admin_notes: 'Sample submission for prototype demonstration.',
    created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 5).toISOString(),
    files: [
      {
        id: 'file-1',
        submission_id: 'demo-sub-1',
        uploaded_by: 'demo-student-1',
        file_category: 'presentation_deck',
        file_name: 'AgriNova_Pitch_Deck_Sample.pdf',
        file_path: 'demo/AgriNova_Pitch_Deck_Sample.pdf',
        mime_type: 'application/pdf',
        file_size_bytes: 2450000,
        created_at: new Date(Date.now() - 86400000 * 5).toISOString(),
      },
    ],
  },
  {
    id: 'demo-sub-2',
    application_id: 'IX-2027-002',
    team_id: 'demo-team-2',
    submitted_by: 'demo-student-2',
    project_title: 'Accessible Campus Navigation',
    domain: 'Smart Cities',
    team_name: 'PathFinders',
    college_name: 'Sample Institute of Design & Tech',
    problem_description:
      'Students with visual or mobility impairments face barriers navigating large university campuses due to unmapped ramps, temporary construction, and indoor corridors.',
    problem_background:
      'Standard GPS maps lack indoor accessibility metadata and real-time obstacle updates.',
    target_audience: 'Students, faculty, and visitors with visual or mobility impairments.',
    why_it_matters:
      'Inclusive campus infrastructure ensures equal access to education and independence.',
    solution_description:
      'Crowdsourced accessibility graph with BLE beacon indoor waypoints and haptic/voice turn-by-turn routing.',
    innovation_uniqueness:
      'Real-time barrier reporting coupled with step-free route optimization.',
    technical_approach:
      'Graph-based routing engine with low-energy Bluetooth beacons and accessible mobile UI.',
    feasibility:
      'Low-cost beacons and open campus floorplan integration.',
    expected_impact:
      'Improves daily mobility independence across multi-building campuses.',
    scalability:
      'Adaptable to hospitals, transit hubs, and public campuses.',
    leader_contact_email: 'pathfinders@example.edu',
    leader_contact_phone: '+91 90000 00003',
    originality_declared: true,
    terms_accepted: true,
    status: 'Submitted',
    current_step: 6,
    submitted_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    admin_notes: '',
    created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    files: [],
  },
  {
    id: 'demo-sub-3',
    application_id: 'IX-2027-003',
    team_id: 'demo-team-3',
    submitted_by: 'demo-student-3',
    project_title: 'GridSync Micro-Energy Balancer',
    domain: 'Sustainability',
    team_name: 'VoltCraft',
    college_name: 'Sample Technical University',
    problem_description:
      'Campus solar microgrids experience voltage fluctuations and wasted surplus generation due to uncoordinated battery storage.',
    problem_background:
      'Static charge controllers cannot anticipate peak classroom HVAC loads.',
    target_audience: 'University campuses, rural microgrids, and commercial complexes.',
    why_it_matters:
      'Smart load balancing cuts diesel backup reliance and lowers energy costs.',
    solution_description:
      'Predictive load-scheduling controller that pairs weather forecasts with smart inverter telemetry.',
    innovation_uniqueness:
      'Lightweight edge forecasting without expensive SCADA hardware.',
    technical_approach:
      'ESP32 telemetry nodes + MQTT broker + time-series forecasting.',
    feasibility:
      'Hardware BOM under ₹8,000 per node.',
    expected_impact:
      'Up to 18% better solar self-consumption in pilot simulations.',
    scalability:
      'Plug-and-play Modbus adapter for existing inverters.',
    leader_contact_email: 'voltcraft@example.edu',
    leader_contact_phone: '+91 90000 00004',
    originality_declared: true,
    terms_accepted: true,
    status: 'Shortlisted',
    current_step: 6,
    submitted_at: new Date(Date.now() - 86400000 * 10).toISOString(),
    admin_notes: 'Strong technical feasibility.',
    created_at: new Date(Date.now() - 86400000 * 12).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 1).toISOString(),
    files: [],
  },
];

export const SAMPLE_EVALUATIONS: Evaluation[] = [
  {
    id: 'eval-rec-1',
    assignment_id: 'assign-1',
    evaluator_id: 'sample-eval-1',
    submission_id: 'demo-sub-1',
    problem_identification: 13,
    innovation_originality: 21,
    feasibility: 17,
    potential_impact: 18,
    scalability: 8,
    presentation_quality: 9,
    total_score: 86,
    comments: 'Well-defined rural problem and solid edge-AI architecture.',
    feedback_for_student: 'Consider adding field validation metrics in your final deck.',
    status: 'final',
    submitted_at: new Date(Date.now() - 86400000).toISOString(),
    updated_at: new Date(Date.now() - 86400000).toISOString(),
  },
  {
    id: 'eval-rec-2',
    assignment_id: 'assign-2',
    evaluator_id: 'sample-eval-2',
    submission_id: 'demo-sub-3',
    problem_identification: 14,
    innovation_originality: 22,
    feasibility: 18,
    potential_impact: 17,
    scalability: 9,
    presentation_quality: 8,
    total_score: 88,
    comments: 'Strong hardware-software integration and clear ROI.',
    feedback_for_student: 'Include safety isolation specs for inverter interfacing.',
    status: 'final',
    submitted_at: new Date(Date.now() - 86400000 * 2).toISOString(),
    updated_at: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
];

export const SAMPLE_SHORTLIST: ShortlistEntry[] = [
  {
    id: 'sl-1',
    submission_id: 'demo-sub-3',
    rank_position: 1,
    average_score: 88.0,
    evaluation_count: 3,
    tie_breaker_note: '',
    is_manual_override: false,
    approval_status: 'published',
    published_at: new Date().toISOString(),
    submission: SAMPLE_SUBMISSIONS[2],
  },
  {
    id: 'sl-2',
    submission_id: 'demo-sub-1',
    rank_position: 2,
    average_score: 86.0,
    evaluation_count: 3,
    tie_breaker_note: '',
    is_manual_override: false,
    approval_status: 'approved',
    published_at: null,
    submission: SAMPLE_SUBMISSIONS[0],
  },
];

export const SAMPLE_STALLS: StallAllocation[] = [
  {
    id: 'stall-1',
    event_id: SAMPLE_EVENT.id,
    team_id: 'demo-team-3',
    team_name: 'VoltCraft',
    stall_number: 'A-01',
    zone: 'Sustainability & CleanTech Zone',
    presentation_slot: 'Day 1 · 11:00 AM',
    presentation_room: 'Pitch Hall A',
    notes: 'Power outlet requested for hardware demo.',
  },
];

export const SAMPLE_ANNOUNCEMENTS: Announcement[] = [
  {
    id: 'ann-1',
    title: 'Stage 1 Submission Window Open',
    body: 'Student teams can create drafts, upload their presentation decks (PDF/PPT/PPTX), and refine their proposals before the deadline.',
    audience: 'all',
    is_pinned: true,
    published_at: new Date(Date.now() - 86400000 * 3).toISOString(),
  },
  {
    id: 'ann-2',
    title: 'Configurable Prototype Mode Notice',
    body: 'Event dates, venue details, and evaluator profiles shown in this environment are illustrative defaults until organizers confirm them.',
    audience: 'all',
    is_pinned: false,
    published_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export const SAMPLE_NOTIFICATIONS: AppNotification[] = [
  {
    id: 'notif-1',
    user_id: 'demo-student-1',
    title: 'Welcome to INNOVATE X',
    message: 'Complete your student profile and form your team to start your Stage 1 submission.',
    category: 'registration',
    link_url: '/student',
    is_read: false,
    created_at: new Date(Date.now() - 3600000 * 4).toISOString(),
  },
  {
    id: 'notif-2',
    user_id: 'demo-student-1',
    title: 'Submission Under Evaluation',
    message: 'Your application IX-2027-001 has been assigned to evaluators for Stage 1 scoring.',
    category: 'status_update',
    link_url: '/student',
    is_read: false,
    created_at: new Date(Date.now() - 3600000).toISOString(),
  },
];
