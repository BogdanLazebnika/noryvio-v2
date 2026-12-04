import type { APIRoute } from 'astro';
import { serviceCatalog } from '../editorial/discovery.mjs';
export const GET: APIRoute = () => new Response(JSON.stringify(serviceCatalog(),null,2),{headers:{'Content-Type':'application/json; charset=utf-8'}});
