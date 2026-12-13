"use client";

import {
	MAX_VENUE_AMENITIES,
	VENUE_AMENITY_IDS,
	VENUE_AMENITY_LABELS,
	type VenueAmenityId,
} from "@/shared/venue-amenities/amenities";
import { Field, inputCls, type FormState } from "./VenueFormFields";
import { PRICE_PER_HOUR_LIMITS, parsePricePerHour } from "./venue-form-body";

type RentalForm = Pick<FormState, "isRentable" | "pricePerHour" | "amenities">;

type Props = {
	form: RentalForm;
	onChange: <K extends keyof RentalForm>(key: K, value: RentalForm[K]) => void;
};

/** Sección "Renta pública" del modal de cancha (F5). Solo se monta con `site.venue_rentals`. */
export function VenueRentalFields({ form, onChange }: Props) {
	return (
		<section className="border border-line rounded-xl p-3.5 bg-surface-2/40 flex flex-col gap-3">
			<label className="flex items-start gap-3 cursor-pointer">
				<input
					type="checkbox"
					role="switch"
					checked={form.isRentable}
					onChange={(e) => onChange("isRentable", e.target.checked)}
					className="mt-0.5 w-4 h-4 accent-brand"
				/>
				<span>
					<span className="block text-[13px] font-semibold text-ink">Se renta</span>
					<span className="block text-[11.5px] text-ink-3 mt-0.5">
						Aparece en tu sitio público con botón para rentar por WhatsApp.
					</span>
				</span>
			</label>
			{form.isRentable && (
				<>
					<PriceField value={form.pricePerHour} onChange={(v) => onChange("pricePerHour", v)} />
					<AmenityChips value={form.amenities} onChange={(v) => onChange("amenities", v)} />
				</>
			)}
		</section>
	);
}

function PriceField({ value, onChange }: { value: string; onChange: (v: string) => void }) {
	const isInvalid = parsePricePerHour(value) === undefined;
	return (
		<Field label="Precio por hora" optional sub="MXN">
			<div className="flex items-center gap-2">
				<span className="text-[13.5px] text-ink-2">$</span>
				<input
					inputMode="numeric"
					value={value}
					onChange={(e) => onChange(e.target.value)}
					aria-invalid={isInvalid}
					className={inputCls}
					placeholder="600"
				/>
				<span className="text-[12px] text-ink-3 shrink-0">/ hora</span>
			</div>
			<p className={`text-[11px] mt-1 ${isInvalid ? "text-red-400" : "text-ink-3"}`}>
				{isInvalid
					? `Escribe un número entero de ${PRICE_PER_HOUR_LIMITS.min} a ${PRICE_PER_HOUR_LIMITS.max}.`
					: "Pon el precio más bajo: se mostrará como «Desde $X/h». Sin precio, el botón dirá «Preguntar precio»."}
			</p>
		</Field>
	);
}

function AmenityChips({
	value,
	onChange,
}: {
	value: VenueAmenityId[];
	onChange: (v: VenueAmenityId[]) => void;
}) {
	const isFull = value.length >= MAX_VENUE_AMENITIES;
	const toggle = (id: VenueAmenityId) =>
		onChange(value.includes(id) ? value.filter((a) => a !== id) : [...value, id]);

	return (
		<Field label="Amenidades" optional>
			<div className="flex flex-wrap gap-1.5">
				{VENUE_AMENITY_IDS.map((id) => {
					const isOn = value.includes(id);
					return (
						<button
							key={id}
							type="button"
							aria-pressed={isOn}
							disabled={!isOn && isFull}
							onClick={() => toggle(id)}
							className={`h-8 px-3 rounded-lg border text-[12.5px] font-medium transition disabled:opacity-40 ${isOn ? "bg-brand/15 border-brand/50 text-brand-ink" : "bg-surface-2 border-line text-ink-2 hover:text-ink"}`}
						>
							{VENUE_AMENITY_LABELS[id]}
						</button>
					);
				})}
			</div>
		</Field>
	);
}
