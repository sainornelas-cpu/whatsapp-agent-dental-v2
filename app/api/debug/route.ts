import { NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

/**
 * Endpoint de diagnóstico para ver logs del webhook
 * GET /api/debug - Muestra los logs recientes
 */
export async function GET() {
  try {
    const { data: logs, error } = await supabaseServer
      .from('webhook_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      logs: logs || [],
      count: logs?.length || 0,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
