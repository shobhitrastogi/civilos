import { createClient } from '@/lib/supabase/server'
import { NextResponse } from 'next/server'

// DELETE /api/vehicles/:id
export async function DELETE(_request: Request, context: any) {
  const params = await context.params
  const id = params?.id

  if (!id) {
    return NextResponse.json({ error: 'Missing vehicle id' }, { status: 400 })
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  // RLS policy means this DELETE only works if owner_id = auth.uid()
  const { error, count } = await supabase
    .from('vehicles')
    .delete({ count: 'exact' })
    .eq('id', id)

  if (error) return NextResponse.json({ error: error.message }, { status: 500 })
  if (count === 0) return NextResponse.json({ error: 'Not found or not owner' }, { status: 404 })

  return NextResponse.json({ success: true })
}