interface Option {
  label: string;
  value: number;
}

export const timeSlotOptions: Option[] = [
  { label: "08:00 - 10:00", value: 1 },
  { label: "10:00 - 12:00", value: 2 },
  { label: "12:00 - 14:00", value: 3 },
  { label: "14:00 - 16:00", value: 4 },
  { label: "16:00 - 18:00", value: 5 },
  { label: "18:00 - 20:00", value: 6 },
  { label: "19:00 - 21:00", value: 7 },
];

export const carrierOptions: Option[] = [
  { label: "シロネコ便", value: 1 },
  { label: "ペリカン急便", value: 2 },
  { label: "カモメエクスプレス", value: 3 },
  { label: "ラビット宅配", value: 4 },
  { label: "ツバメ航空陸送", value: 5 },
];

export function timeSlotLabel(code: number | null | undefined): string {
  return timeSlotOptions.find((o) => o.value === code)?.label ?? "";
}

export function carrierLabel(code: number | null | undefined): string {
  return carrierOptions.find((o) => o.value === code)?.label ?? "";
}
