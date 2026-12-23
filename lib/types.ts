export type UserRole = 'student' | 'evaluator' | 'admin';

export type SubmissionStatus =
  | 'Draft'
  | 'Submitted'
  | 'Under Review'
  | 'Under Evaluation'
  | 'Shortlisted'
  | 'Not Shortlisted';

export type EvaluationStatus = 'draft' | 'final';

export interface Profile {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  college: string;
  course: string;
  year_of_study: string;
  phone: string;
  bio: string;
  is_active: boolean;
  profile_completed: boolean;
  created_at: string;
  updated_at: string;
}

export interface Team {
  id: string;
  name: string;
  college: string;
  leader_id: string;
  team_code: string;
  max_members: number;
  created_at: string;
  updated_at: string;
  members?: TeamMember[];
}

export interface TeamMember {
  id: string;
  team_id: string;
  user_id?: string | null;
  full_name: string;
  email: string;
  phone: string;
  college: string;
  course: string;
  year_of_study: string;
  role_in_team: 'leader' | 'member';
  created_at: string;
}

export interface SubmissionFile {
  id: string;
  submission_id: string;
  uploaded_by: string;
  file_category: 'presentation_deck' | 'supporting_document' | 'project_image';
  file_name: string;
  file_path: string;
  mime_type: string;
  file_size_bytes: number;
  created_at: string;
}

export interface Submission {
  id: string;
  application_id: string;
  team_id: string;
  submitted_by: string;
  project_title: string;
  domain: string;
  team_name: string;
  college_name: string;
  problem_description: string;
  problem_background: string;
  target_audience: string;
  why_it_matters: string;
  solution_description: string;
  innovation_uniqueness: string;
  technical_approach: string;
  feasibility: string;
  expected_impact: string;
  scalability: string;
  leader_contact_email: string;
  leader_contact_phone: string;
  originality_declared: boolean;
  terms_accepted: boolean;
  status: SubmissionStatus;
  current_step: number;
  submitted_at: string | null;
  admin_notes: string;
  created_at: string;
  updated_at: string;
  files?: SubmissionFile[];
}

export interface EvaluatorProfile {
  id: string;
  profile_id?: string | null;
  display_name: string;
  designation: string;
  organization: string;
  expertise: string[];
  bio: string;
  is_sample_profile: boolean;
  max_assignments: number;
  is_active: boolean;
}

export interface EvaluatorAssignment {
  id: string;
  evaluator_id: string;
  submission_id: string;
  conflict_declared: boolean;
  status: 'assigned' | 'in_progress' | 'completed' | 'recused';
  created_at: string;
  submission?: Submission;
  evaluation?: Evaluation;
}

export interface Evaluation {
  id: string;
  assignment_id: string;
  evaluator_id: string;
  submission_id: string;
  problem_identification: number; // max 15
  innovation_originality: number; // max 25
  feasibility: number; // max 20
  potential_impact: number; // max 20
  scalability: number; // max 10
  presentation_quality: number; // max 10
  total_score: number; // max 100
  comments: string;
  feedback_for_student: string;
  status: EvaluationStatus;
  submitted_at: string | null;
  updated_at: string;
}

export interface ShortlistEntry {
  id: string;
  submission_id: string;
  rank_position: number;
  average_score: number;
  evaluation_count: number;
  tie_breaker_note: string;
  is_manual_override: boolean;
  approval_status: 'pending' | 'approved' | 'rejected' | 'published';
  published_at: string | null;
  submission?: Submission;
}

export interface Announcement {
  id: string;
  title: string;
  body: string;
  audience: 'all' | 'students' | 'evaluators' | 'shortlisted';
  is_pinned: boolean;
  published_at: string;
}

export interface AppNotification {
  id: string;
  user_id: string;
  title: string;
  message: string;
  category:
    | 'registration'
    | 'submission'
    | 'status_update'
    | 'evaluation'
    | 'shortlist'
    | 'event'
    | 'announcement'
    | 'general';
  link_url: string;
  is_read: boolean;
  created_at: string;
}

export interface EventInfo {
  id: string;
  title: string;
  city: string;
  venue_name: string;
  venue_address: string;
  day_1_date: string;
  day_2_date: string;
  expo_info: string;
  presentation_guidelines: string;
  is_published: boolean;
}

export interface EventScheduleItem {
  id: string;
  event_id: string;
  day_number: 1 | 2;
  time_slot: string;
  title: string;
  description: string;
  location: string;
  sort_order: number;
}

export interface StallAllocation {
  id: string;
  event_id: string;
  team_id: string;
  team_name?: string;
  stall_number: string;
  zone: string;
  presentation_slot: string;
  presentation_room: string;
  notes: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  status: 'new' | 'in_progress' | 'resolved';
  created_at: string;
}

export const INNOVATION_DOMAINS = [
  'Artificial Intelligence',
  'Healthcare',
  'Education',
  'FinTech',
  'Sustainability',
  'Cybersecurity',
  'Agriculture',
  'Smart Cities',
  'Robotics & IoT',
  'Social Innovation',
  'Other',
] as const;

export const EVALUATION_RUBRIC = [
  { key: 'problem_identification', label: 'Problem Identification', max: 15, description: 'Clarity, relevance, and depth of the identified real-world problem.' },
  { key: 'innovation_originality', label: 'Innovation & Originality', max: 25, description: 'Novelty of the approach and differentiation from existing solutions.' },
  { key: 'feasibility', label: 'Feasibility', max: 20, description: 'Technical, operational, and practical viability of implementation.' },
  { key: 'potential_impact', label: 'Potential Impact', max: 20, description: 'Measurable benefit to target users, society, or industry.' },
  { key: 'scalability', label: 'Scalability', max: 10, description: 'Ability to scale across regions, users, or use cases.' },
  { key: 'presentation_quality', label: 'Presentation Quality', max: 10, description: 'Structure, clarity, and completeness of the presentation deck.' },
] as const;
