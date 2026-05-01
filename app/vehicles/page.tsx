'use client'
import { useEffect, useState, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

type Vehicle = {
  id: string; rego: string; country: string; created_at: string
}

export default function VehiclesPage() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([])
  const [rego, setRego] = useState('')
  const [country, setCountry] = useState('AU')
  const [adding, setAdding] = useState(false)
  const [error, setError] = useState('')
  const router = useRouter()
  const supabase = createClient()

  // Fetch initial vehicles list
  const fetchVehicles = useCallback(async () => {
    const res = await fetch('/api/vehicles')
    if (res.ok) setVehicles(await res.json())
  }, [])

  useEffect(() => {
    fetchVehicles()

    // Subscribe to real-time changes via Supabase Realtime (WebSockets)
    const channel = supabase
      .channel('vehicles-changes')
      .on('postgres_changes',
        { event: '*', schema: 'public', table: 'vehicles' },
        () => fetchVehicles()   // re-fetch on any change
      )
      .subscribe()

    return () => { supabase.removeChannel(channel) }
  }, [fetchVehicles, supabase])

  async function addVehicle() {
    if (!rego.trim()) {
      setError('Registration is required')
      return
    }
    setAdding(true)
    setError('')

    const res = await fetch('/api/vehicles', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rego, country }),
    })

    if (!res.ok) {
      const d = await res.json()
      setError(d.error || 'Failed to add vehicle')
    } else {
      setRego('')
      await fetchVehicles()
    }

    setAdding(false)
  }

  async function deleteVehicle(id: string | undefined) {
    if (!id) {
      setError('Unable to delete vehicle: missing id')
      return
    }

    const res = await fetch(`/api/vehicles/${encodeURIComponent(id)}`, { method: 'DELETE' })
    if (res.ok) {
      setVehicles((current) => current.filter((vehicle) => vehicle.id !== id))
    } else {
      const d = await res.json()
      setError(d.error || 'Failed to delete vehicle')
    }
  }

  async function logout() {
    await supabase.auth.signOut()
    router.push('/login')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto py-12 px-4">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-2xl font-medium text-black">My Vehicles</h1>
          <button onClick={logout}
            className="text-sm text-black hover:text-gray-700 border border-gray-200 rounded-lg px-3 py-1.5">
            Log out
          </button>
        </div>

        {/* Add vehicle form */}
        <div className="bg-white border border-gray-200 rounded-lg p-6 mb-6">
          <h2 className="text-base font-medium mb-4 text-black">Add vehicle</h2>
          {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
          <div className="flex gap-3">
            <input
              value={rego} onChange={e => setRego(e.target.value.toUpperCase())}
              placeholder="Registration (e.g. ABC123)"
              className="flex-1 border border-gray-200 rounded-lg px-3 py-2 text-sm text-black"
              onKeyDown={e => e.key === 'Enter' && addVehicle()}
            />
            <select value={country} onChange={e => setCountry(e.target.value)}
              className="border border-gray-200 rounded-lg px-3 py-2 text-sm text-black">
              <option value="AU">AU</option>
              <option value="NZ">NZ</option>
            </select>
            <button onClick={addVehicle} disabled={adding}
              className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-indigo-700 disabled:opacity-50">
              {adding ? 'Adding...' : 'Add'}
            </button>
          </div>
        </div>

        {/* Vehicle list */}
        <div className="space-y-2">
          {vehicles.length === 0 && (
            <p className="text-gray-400 text-sm text-center py-8">No vehicles yet</p>
          )}
          {vehicles.map(v => (
            <div key={v.id ?? v.rego}
              className="bg-white border border-gray-200 rounded-lg px-4 py-3 flex items-center justify-between text-black">
              <div>
                <span className="font-medium text-sm">{v.rego}</span>
                <span className="ml-3 text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded">
                  {v.country}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-400">
                  {new Date(v.created_at).toLocaleDateString()}
                </span>
                <button
                  onClick={() => deleteVehicle(v.id)}
                  disabled={!v.id}
                  className="text-xs text-red-400 hover:text-red-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}