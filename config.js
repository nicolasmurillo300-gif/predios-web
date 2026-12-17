/* =============================================================
   Predios Inmobiliarios — Configuración compartida (config.js)
   Centraliza las credenciales públicas de Supabase para no
   repetirlas en index.html, inmuebles.html y admin.html.
   (La anon key es pública por diseño: la protección real son
    las políticas RLS en Supabase, no ocultar esta clave.)
   ============================================================= */

const SUPABASE_URL = 'https://bgrxondzlqslvyhgeyhe.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJncnhvbmR6bHFzbHZ5aGdleWhlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzU0MDAwMjMsImV4cCI6MjA5MDk3NjAyM30.DomPbjnWiw0uwin1yaQnkpsYNX9AqIoOTx_MeKIIlxI';

// Cliente compartido (requiere que supabase-js ya esté cargado).
const sbClient = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
