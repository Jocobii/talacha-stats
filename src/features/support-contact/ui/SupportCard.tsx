import { LifeBuoy } from "lucide-react";
import { Card, Stack, Typography } from "@/shared/ui";
import type { SupportView } from "../types";
import { SupportChecklist } from "./SupportChecklist";
import { SupportFallback } from "./SupportFallback";
import { SupportForm } from "./SupportForm";

type SupportCardProps = {
	view: SupportView;
};

/**
 * Tarjeta de soporte. Componente tonto (§7.3): recibe el ViewModel ya armado
 * por `mapSupportView` y solo compone las piezas.
 */
export function SupportCard({ view }: SupportCardProps) {
	return (
		<Card>
			<Card.Header icon={LifeBuoy} title="Escríbenos" />
			<Card.Body>
				<Stack gap="lg">
					<SupportChecklist items={view.checklist} />
					<SupportForm
						initialTopic={view.initialTopic}
						fromPath={view.fromPath}
						topicOptions={view.topicOptions}
					/>
					<Typography variant="caption" tone="ink-3" as="p">
						{view.responseTime}
					</Typography>
				</Stack>
			</Card.Body>
			<Card.Footer>
				<SupportFallback email={view.email} mailtoHref={view.mailtoHref} />
			</Card.Footer>
		</Card>
	);
}
