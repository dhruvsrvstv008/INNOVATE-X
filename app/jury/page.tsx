import ContentPage from '@/components/ContentPage';
import { SAMPLE_EVALUATORS } from '@/lib/demo-data';

export default function JuryPage() {
  return (
    <ContentPage
      eyebrow="EVALUATOR PANEL · SAMPLE PROFILES"
      title="20 Evaluators. Structured Assessment."
      description="IMPORTANT: The 20 profiles below are sample evaluator placeholders for demonstration. They do not represent confirmed real-world judges. Organizers can configure confirmed evaluators via the Admin Dashboard."
      items={SAMPLE_EVALUATORS.map((ev) => ({
        tag: 'Sample Profile',
        title: `${ev.display_name} — ${ev.designation}`,
        body: `Expertise: ${ev.expertise.join(', ')}. ${ev.bio}`,
      }))}
    />
  );
}
