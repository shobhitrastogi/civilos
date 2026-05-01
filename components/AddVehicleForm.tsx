"use client";

import { useState } from "react";

export default function AddVehicleForm() {
  const [name, setName] = useState("");
  const [make, setMake] = useState("");
  const [year, setYear] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setStatus(null);

    const response = await fetch("/api/vehicles", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ name, make, year: Number(year) }),
    });

    if (response.ok) {
      setStatus("Vehicle added successfully.");
      setName("");
      setMake("");
      setYear("");
    } else {
      setStatus("Unable to add vehicle. Please try again.");
    }
  };

  return (
    <form className="mt-6 space-y-4" onSubmit={handleSubmit}>
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-slate-700">
          Vehicle name
        </label>
        <input
          id="name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="mt-1 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          placeholder="e.g. Camry"
          required
        />
      </div>

      <div>
        <label htmlFor="make" className="block text-sm font-medium text-slate-700">
          Make
        </label>
        <input
          id="make"
          value={make}
          onChange={(event) => setMake(event.target.value)}
          className="mt-1 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          placeholder="e.g. Honda"
          required
        />
      </div>

      <div>
        <label htmlFor="year" className="block text-sm font-medium text-slate-700">
          Year
        </label>
        <input
          id="year"
          value={year}
          onChange={(event) => setYear(event.target.value)}
          className="mt-1 block w-full rounded-2xl border border-slate-300 bg-white px-4 py-3 text-slate-900 shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-indigo-500"
          placeholder="e.g. 2025"
          required
        />
      </div>

      <button
        type="submit"
        className="inline-flex w-full justify-center rounded-2xl bg-indigo-600 px-4 py-3 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        Add vehicle
      </button>

      {status ? <p className="text-sm text-slate-600">{status}</p> : null}
    </form>
  );
}
