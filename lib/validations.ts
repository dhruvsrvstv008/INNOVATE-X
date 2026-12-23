import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().email('Enter a valid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

export const registerSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  college: z.string().min(2, 'College or institution name is required'),
  course: z.string().min(2, 'Course / degree is required'),
  year_of_study: z.string().min(1, 'Select your year of study'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().min(8, 'Enter a valid phone number'),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  eligibility_confirmed: z.literal(true, {
    message: 'You must confirm eligibility to register',
  }),
});

export const forgotPasswordSchema = z.object({
  email: z.string().email('Enter a valid email address'),
});

export const profileSchema = z.object({
  full_name: z.string().min(2, 'Full name is required'),
  college: z.string().min(2, 'College name is required'),
  course: z.string().min(2, 'Course is required'),
  year_of_study: z.string().min(1, 'Year of study is required'),
  phone: z.string().min(8, 'Valid phone number is required'),
  bio: z.string().max(400, 'Bio must be under 400 characters').optional().default(''),
});

export const teamSchema = z.object({
  name: z.string().min(2, 'Team name must be at least 2 characters').max(80),
  college: z.string().min(2, 'College name is required'),
});

export const teamMemberSchema = z.object({
  full_name: z.string().min(2, 'Member name is required'),
  email: z.string().email('Valid email is required'),
  phone: z.string().min(8, 'Valid phone number is required'),
  college: z.string().min(2, 'College name is required'),
  course: z.string().min(2, 'Course is required'),
  year_of_study: z.string().min(1, 'Year of study is required'),
});

export const submissionSchema = z.object({
  project_title: z.string().min(4, 'Project title must be at least 4 characters').max(140),
  domain: z.string().min(2, 'Select an innovation domain'),
  team_name: z.string().min(2, 'Team name is required'),
  college_name: z.string().min(2, 'College name is required'),
  problem_description: z.string().min(30, 'Describe the problem in at least 30 characters'),
  problem_background: z.string().min(20, 'Provide background context (min 20 characters)'),
  target_audience: z.string().min(10, 'Specify the target audience'),
  why_it_matters: z.string().min(20, 'Explain why this problem matters'),
  solution_description: z.string().min(30, 'Describe your proposed solution (min 30 characters)'),
  innovation_uniqueness: z.string().min(20, 'Explain what makes it innovative and unique'),
  technical_approach: z.string().min(20, 'Describe your technical approach'),
  feasibility: z.string().min(20, 'Explain the feasibility of your solution'),
  expected_impact: z.string().min(20, 'Describe the expected impact'),
  scalability: z.string().min(15, 'Explain how the solution can scale'),
  leader_contact_email: z.string().email('Valid contact email is required'),
  leader_contact_phone: z.string().min(8, 'Valid contact phone is required'),
  originality_declared: z.literal(true, {
    message: 'Originality declaration is required',
  }),
  terms_accepted: z.literal(true, {
    message: 'You must accept the submission terms',
  }),
});

export const contactSchema = z.object({
  name: z.string().min(2, 'Name is required'),
  email: z.string().email('Enter a valid email address'),
  subject: z.string().min(2, 'Subject is required'),
  message: z.string().min(15, 'Message must be at least 15 characters'),
});

export const evaluationSchema = z.object({
  problem_identification: z.coerce.number().min(0).max(15),
  innovation_originality: z.coerce.number().min(0).max(25),
  feasibility: z.coerce.number().min(0).max(20),
  potential_impact: z.coerce.number().min(0).max(20),
  scalability: z.coerce.number().min(0).max(10),
  presentation_quality: z.coerce.number().min(0).max(10),
  comments: z.string().min(10, 'Provide evaluator comments (at least 10 characters)'),
  feedback_for_student: z.string().optional().default(''),
});
