export function assessEvidence(
  value: number | null | undefined,
  unit: string | null | undefined,
  period: string | null | undefined,
) {
  if (value == null || !Number.isFinite(value)) {
    return {
      display: false,
      label: "Value missing",
      nextStep: "Check the original statement for the field.",
    } as const;
  }
  if (!unit) {
    return {
      display: false,
      label: "Unit unverified",
      nextStep: "Confirm the unit and scale in the original statement.",
    } as const;
  }
  if (!period) {
    return {
      display: false,
      label: "Period unverified",
      nextStep: "Confirm which reporting period the value covers.",
    } as const;
  }
  return {
    display: true,
    label: "Snapshot fact",
    nextStep: "Review the source and its limitations before using the fact in a note.",
  } as const;
}
