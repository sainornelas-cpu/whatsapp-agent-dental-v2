import { NextRequest, NextResponse } from 'next/server'
import { supabaseServer } from '@/lib/supabase'

/**
 * Endpoint de diagnóstico para ver logs del webhook y variables de entorno
 * GET /api/debug - Muestra los logs recientes y estado de env
 */
export async function GET(request: NextRequest) {
  const url = new URL(request.url)
  const checkEnv = url.searchParams.get('env') === 'true'

  try {
    // Check environment variables if requested
    const envCheck = {
      WHATSAPP_PHONE_NUMBER_ID: process.env.WHATSAPP_PHONE_NUMBER_ID
        ? `EXISTS (${process.env.WHATSAPP_PHONE_NUMBER_ID.substring(0, 6)}...)`
        : 'MISSING - NO CONFIGURADA',
      WHATSAPP_ACCESS_TOKEN: process.env.WHATSAPP_ACCESS_TOKEN
        ? `EXISTS (length: ${process.env.WHATSAPP_ACCESS_TOKEN.length})`
        : 'MISSING - NO CONFIGURADA',
      WHATSAPP_VERIFY_TOKEN: process.env.WHATSAPP_VERIFY_TOKEN
        ? 'EXISTS'
        : 'MISSING - NO CONFIGURADA',
      OPENAI_API_KEY: process.env.OPENAI_API_KEY
        ? 'EXISTS'
        : 'MISSING - NO CONFIGURADA',
    }

    const missing = Object.entries(envCheck)
      .filter(([_, value]) => value.includes('MISSING'))
      .map(([key, _]) => key)

    // Get webhook logs
    const { data: logs, error } = await supabaseServer
      .from('webhook_logs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(20)

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({
      environment: process.env.NODE_ENV || 'unknown',
      envCheck,
      envSummary: {
        total: Object.keys(envCheck).length,
        configured: Object.keys(envCheck).length - missing.length,
        missing: missing.length,
        missingVariables: missing,
      },
      whatsappUrl: process.env.WHATSAPP_PHONE_NUMBER_ID
        ? `https://graph.facebook.com/v18.0/${process.env.WHATSAPP_PHONE_NUMBER_ID}/messages`
        : 'URL NO GENERADA - PHONE_NUMBER_ID MISSING',
      logs: logs || [],
      logCount: logs?.length || 0,
    })
  } catch (error) {
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}
