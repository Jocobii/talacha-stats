import { Inline } from "@/shared/ui/layout";
import type { StoryView } from "../../types";
import { SiteSection } from "../SiteSection";
import { StoryCard } from "./StoryCard";

export type OrgStoriesLabels = { title: string; subtitle: string };

/** Zona de historias (§8.3). Sin historias → la sección no se renderiza. */
export function OrgStoriesSection({
	stories,
	orgDomain,
	labels,
}: {
	stories: StoryView[];
	orgDomain: string;
	labels: OrgStoriesLabels;
}) {
	if (stories.length === 0) return null;

	return (
		<SiteSection eyebrow={labels.subtitle} title={labels.title}>
			<Inline
				gap="sm"
				className="overflow-x-auto no-scrollbar pb-1 snap-x snap-mandatory sm:grid sm:grid-cols-[repeat(auto-fill,minmax(280px,1fr))] sm:items-start sm:overflow-visible"
			>
				{/* StoryView no trae id propio (derivado, no una entidad) — key por
				    contenido para evitar el índice puro. */}
				{stories.map((story) => (
					<StoryCard
						key={`${story.kind}-${story.eyebrow}-${story.headline}`}
						story={story}
						orgDomain={orgDomain}
					/>
				))}
			</Inline>
		</SiteSection>
	);
}
