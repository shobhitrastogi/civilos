const sampleVehicles = [
  { id: "1", name: "Sedan", make: "Toyota", year: 2024 },
  { id: "2", name: "Pickup", make: "Ford", year: 2023 },
  { id: "3", name: "EV", make: "Tesla", year: 2025 },
];

export default function VehicleList() {
  return (
    <div className="mt-6 space-y-4">
      {sampleVehicles.map((vehicle) => (
        <div
          key={vehicle.id}
          className="rounded-3xl border border-slate-200 bg-slate-50 p-4 shadow-sm"
        >
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-lg font-semibold text-slate-900">{vehicle.name}</p>
              <p className="text-sm text-slate-600">
                {vehicle.make} • {vehicle.year}
              </p>
            </div>
            <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-indigo-700">
              id: {vehicle.id}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
