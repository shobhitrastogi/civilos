import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// GET /api/vehicles — list current user's vehicles
export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // RLS ensures only this user's rows are returned
  const { data, error } = await supabase
    .from('vehicles')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data)
}

// POST /api/vehicles — create a new vehicle
export async function POST(request: Request) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { rego, country } = await request.json()

  // Validate inputs
  if (!rego || typeof rego !== 'string' || rego.trim() === '') {
    return NextResponse.json({ error: 'rego is required' }, { status: 400 })
  }
  if (!['AU', 'NZ'].includes(country)) {
    return NextResponse.json({ error: 'country must be AU or NZ' }, { status: 400 })
  }

  const { data, error } = await supabase
    .from('vehicles')
    .insert({ rego: rego.trim().toUpperCase(), country, owner_id: user.id })
    .select()
    .single()

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  return NextResponse.json(data, { status: 201 })
}