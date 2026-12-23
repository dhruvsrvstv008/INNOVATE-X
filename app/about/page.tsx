import ContentPage from '@/components/ContentPage';

export default function AboutPage() {
  return (
    <ContentPage
      eyebrow="ABOUT INNOVATE X"
      title="Innovation starts with a better question."
      description="INNOVATE X is a two-stage national innovation challenge for college students, built to guide teams from real-world problem identification to live prototype exhibition in Gurugram."
      items={[
        {
          title: 'Vision',
          body: 'Build a credible national platform where college student innovators can test bold ideas, receive structured feedback, and present solutions to industry evaluators.',
        },
        {
          title: 'Mission',
          body: 'Encourage problem-first thinking, technical feasibility, measurable social and economic impact, and transparent evaluation.',
        },
        {
          title: 'Competition Objectives',
          body: 'Bridge academic creativity and real-world problem solving across two structured stages: a 2-month online proposal cycle and a 2-day offline Grand Finale.',
        },
        {
          title: 'Innovation Focus',
          body: 'Artificial Intelligence, Healthcare, Education, FinTech, Sustainability, Cybersecurity, Agriculture, Smart Cities, Robotics & IoT, and Social Innovation.',
        },
        {
          title: 'Eligibility',
          body: 'Open to college students meeting the organizer-configured eligibility criteria. Team size limits and institution verification rules are managed through the Admin Dashboard.',
        },
        {
          title: 'Participation Guidelines',
          body: 'Register individually, form or join a team within the allowed size limit, submit an original problem statement with a PDF/PPT/PPTX deck, and finalize before the deadline.',
        },
      ]}
    />
  );
}
