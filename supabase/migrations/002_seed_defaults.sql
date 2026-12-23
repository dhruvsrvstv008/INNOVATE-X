-- ============================================================================
-- INNOVATE X – Seed Default Configurable Platform Settings & Sample Profiles
-- Note: Sample evaluator profiles are explicitly flagged is_sample_profile = TRUE.
-- Event dates, venue, and organizer details are configurable via Admin Dashboard.
-- ============================================================================

INSERT INTO public.platform_settings (key, value, description) VALUES
  ('team_config', '{"min_size": 1, "max_size": 4}'::jsonb, 'Configurable team size limits'),
  ('submission_config', '{"deadline_iso": "2027-03-31T23:59:59+05:30", "max_file_size_mb": 25, "allowed_extensions": [".pdf", ".ppt", ".pptx"], "submissions_open": true}'::jsonb, 'Submission deadline and file upload constraints'),
  ('competition_info', '{"headline": "Big ideas. Real-world impact.", "stage_1_duration": "2 Months (Online)", "stage_2_location": "Gurugram, Haryana, India", "shortlist_count": 100, "prize_pool_display": "₹1,80,000"}'::jsonb, 'Core competition parameters'),
  ('prizes_config', '[
    {"rank": "First Prize", "amount": "₹1,00,000", "note": "Champion team + certificate & expo recognition"},
    {"rank": "Second Prize", "amount": "₹50,000", "note": "Runner-up team + certificate & expo recognition"},
    {"rank": "Third Prize", "amount": "₹30,000", "note": "Second runner-up team + certificate & expo recognition"}
  ]'::jsonb, 'Configurable prize distribution'),
  ('faqs_config', '[
    {"q": "Who is eligible to participate in INNOVATE X?", "a": "College students meeting the organizer-confirmed eligibility rules. Teams can check the official eligibility guidelines on the About and Legal pages."},
    {"q": "What is the allowed team size?", "a": "Team size is configurable by the organizers (currently 1 to 4 members per team)."},
    {"q": "Can we edit our submission after saving?", "a": "Yes. Teams can save drafts and edit their problem statement, solution, and presentation deck before the submission deadline."},
    {"q": "How are the Top 100 teams selected?", "a": "Submissions are scored by assigned evaluators on a 100-point rubric. Average scores, transparent tie-breaking, and final admin approval determine the Top 100 shortlist."}
  ]'::jsonb, 'Configurable FAQs')
ON CONFLICT (key) DO NOTHING;

-- Default Gurugram Event record (dates & venue marked as configurable)
INSERT INTO public.events (id, title, city, venue_name, venue_address, day_1_date, day_2_date, expo_info, presentation_guidelines)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'INNOVATE X Grand Finale & Innovation Expo',
  'Gurugram',
  'To be confirmed by organizers',
  'Gurugram, Haryana, India (Exact venue configurable via Admin Dashboard)',
  'Day 1 (Date configurable in Admin)',
  'Day 2 (Date configurable in Admin)',
  'Top 100 shortlisted teams showcase prototypes and solutions across dedicated exhibition stalls.',
  'Each finalist team receives a scheduled presentation slot and stall allocation.'
)
ON CONFLICT (id) DO NOTHING;

-- Default Event Schedules (Day 1 & Day 2)
INSERT INTO public.event_schedules (event_id, day_number, time_slot, title, description, location, sort_order)
VALUES
  ('00000000-0000-0000-0000-000000000001', 1, '09:00 AM – 10:30 AM', 'Registration and Welcome', 'Participant check-in, badge distribution, and opening welcome.', 'Main Registration Desk', 1),
  ('00000000-0000-0000-0000-000000000001', 1, '10:30 AM – 01:30 PM', 'Finalist Presentations & Innovation Expo', 'Live prototype demonstrations at assigned exhibition stalls and stage pitches.', 'Expo Hall & Pitch Rooms', 2),
  ('00000000-0000-0000-0000-000000000001', 1, '02:30 PM – 05:00 PM', 'Jury Evaluation & Industry Networking', 'On-site jury walkthroughs, Q&A, and industry networking sessions.', 'Exhibition Stalls', 3),
  ('00000000-0000-0000-0000-000000000001', 2, '10:00 AM – 12:00 PM', 'Cultural Program & Guest Addresses', 'Cultural showcase and keynote addresses (speakers configurable by organizers).', 'Main Auditorium', 1),
  ('00000000-0000-0000-0000-000000000001', 2, '02:00 PM – 04:00 PM', 'Final Results & Prize Distribution', 'Announcement of winners (₹1,00,000 / ₹50,000 / ₹30,000) and certificates.', 'Main Auditorium', 2),
  ('00000000-0000-0000-0000-000000000001', 2, '04:00 PM – 05:00 PM', 'Closing Ceremony', 'Vote of thanks and closing remarks.', 'Main Auditorium', 3)
ON CONFLICT DO NOTHING;

-- 20 Sample Evaluator Profiles (explicitly marked is_sample_profile = TRUE)
INSERT INTO public.evaluators (display_name, designation, organization, expertise, bio, is_sample_profile)
VALUES
  ('Aarav Mehta', 'Artificial Intelligence Specialist (Sample Profile)', 'Sample Panel', ARRAY['Artificial Intelligence'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Rhea Kapoor', 'Product Innovation Specialist (Sample Profile)', 'Sample Panel', ARRAY['Product Innovation'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Kabir Malhotra', 'Entrepreneurship Specialist (Sample Profile)', 'Sample Panel', ARRAY['Entrepreneurship'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Ananya Sharma', 'Data Science Specialist (Sample Profile)', 'Sample Panel', ARRAY['Data Science'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Vihaan Khanna', 'Cybersecurity Specialist (Sample Profile)', 'Sample Panel', ARRAY['Cybersecurity'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Meera Nair', 'Sustainability Specialist (Sample Profile)', 'Sample Panel', ARRAY['Sustainability'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Arjun Bhatia', 'Software Engineering Specialist (Sample Profile)', 'Sample Panel', ARRAY['Software Engineering'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Ishita Rao', 'Healthcare Technology Specialist (Sample Profile)', 'Sample Panel', ARRAY['Healthcare Technology'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Advait Menon', 'FinTech Specialist (Sample Profile)', 'Sample Panel', ARRAY['FinTech'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Sana Qureshi', 'Social Innovation Specialist (Sample Profile)', 'Sample Panel', ARRAY['Social Innovation'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Reyansh Sethi', 'Cloud Computing Specialist (Sample Profile)', 'Sample Panel', ARRAY['Cloud Computing'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Aditi Verma', 'EdTech Specialist (Sample Profile)', 'Sample Panel', ARRAY['EdTech'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Karan Desai', 'Robotics Specialist (Sample Profile)', 'Sample Panel', ARRAY['Robotics'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Nisha Reddy', 'Business Strategy Specialist (Sample Profile)', 'Sample Panel', ARRAY['Business Strategy'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Devansh Gupta', 'IoT Specialist (Sample Profile)', 'Sample Panel', ARRAY['IoT'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Tara Mukherjee', 'UX and Design Specialist (Sample Profile)', 'Sample Panel', ARRAY['UX and Design'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Neil Fernandes', 'Deep Technology Specialist (Sample Profile)', 'Sample Panel', ARRAY['Deep Technology'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Simran Gill', 'Green Technology Specialist (Sample Profile)', 'Sample Panel', ARRAY['Green Technology'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Rudra Chawla', 'Startup Mentorship Specialist (Sample Profile)', 'Sample Panel', ARRAY['Startup Mentorship'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE),
  ('Myra Iyer', 'Digital Transformation Specialist (Sample Profile)', 'Sample Panel', ARRAY['Digital Transformation'], 'Illustrative sample evaluator profile for prototype demonstration.', TRUE);
