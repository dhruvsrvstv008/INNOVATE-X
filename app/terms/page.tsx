import ContentPage from '@/components/ContentPage';

export default function TermsPage() {
  return (
    <ContentPage
      eyebrow="LEGAL & COMPETITION POLICIES"
      title="Rules that keep INNOVATE X fair and transparent."
      description="Official policy framework for participants, evaluators, and organizers. Final legal wording is configurable by the organizing institution before public launch."
      ctaHref="/register"
      ctaLabel="Proceed to Registration"
      items={[
        {
          id: 'terms',
          tag: 'Policy 01',
          title: 'Terms & Conditions',
          body: 'By registering for INNOVATE X, participants agree to abide by the competition schedule, code of conduct, and organizer decisions. Misrepresentation or misconduct may lead to disqualification.',
        },
        {
          id: 'privacy',
          tag: 'Policy 02',
          title: 'Privacy Policy',
          body: 'Participant data (name, academic details, contact information, and submission files) is stored securely with Row Level Security and accessed strictly by authorized team members, assigned evaluators, and admins.',
        },
        {
          id: 'eligibility',
          tag: 'Policy 03',
          title: 'Eligibility Rules',
          body: 'Participants must be enrolled college students meeting organizer-defined age, degree, and team-size limits. Team size is configurable via the Admin Dashboard.',
        },
        {
          id: 'submission-rules',
          tag: 'Policy 04',
          title: 'Submission Rules',
          body: 'All submissions must be original work completed by the registered team. Presentation decks must be uploaded in PDF, PPT, or PPTX format within the configured file-size limit before the Stage 1 deadline.',
        },
        {
          id: 'ip-policy',
          tag: 'Policy 05',
          title: 'Intellectual Property Policy',
          body: 'Participating teams retain intellectual property ownership of their submitted ideas and prototypes unless a separate written agreement is executed.',
        },
        {
          id: 'evaluation-policy',
          tag: 'Policy 06',
          title: 'Evaluation Policy',
          body: 'Submissions are scored on a 100-point rubric (Problem 15, Innovation 25, Feasibility 20, Impact 20, Scalability 10, Presentation 10). Average scores, transparent tie-breaking, and admin approval govern the Top 100 shortlist.',
        },
      ]}
    />
  );
}
