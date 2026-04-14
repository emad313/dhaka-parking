import { addParking, getParkings, getComments, addComment, approveParking, deleteParking, seedSampleData } from './db'

const realFetch = window.fetch.bind(window)

window.fetch = async (input, init = {}) => {
  const url = typeof input === 'string' ? input : input.url
  const method = (init && init.method) || 'GET'
  const u = new URL(url, window.location.origin)
  if (u.pathname.startsWith('/api/')) {
    if (u.pathname === '/api/seed' && method === 'POST') {
      await seedSampleData()
      return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
    // GET /api/parkings?status=pending
    if (u.pathname === '/api/parkings' && method === 'GET') {
      const status = u.searchParams.get('status')
      const approvedOnly = status !== 'pending'
      const q = await getParkings({ approvedOnly, filters: {} })
      return new Response(JSON.stringify(q), { status: 200, headers: { 'Content-Type': 'application/json' } })
    }
    if (u.pathname === '/api/parkings' && method === 'POST') {
      const body = JSON.parse(init.body)
      await addParking({ ...body })
      return new Response(JSON.stringify({ ok: true }), { status: 201, headers: { 'Content-Type': 'application/json' } })
    }
    const m = u.pathname.match(/^\/api\/parkings\/(\d+)(.*)$/) 
    if (m) {
      const id = Number(m[1])
      const rest = m[2] || ''
      if (rest.startsWith('/comments') && method === 'GET') {
        const cm = await getComments(id)
        return new Response(JSON.stringify(cm), { status: 200, headers: { 'Content-Type': 'application/json' } })
      }
      if (rest.startsWith('/comments') && method === 'POST') {
        const body = JSON.parse(init.body)
        await addComment(id, body.comment)
        return new Response(JSON.stringify({ ok: true }), { status: 201, headers: { 'Content-Type': 'application/json' } })
      }
      if (rest === '/approve' && method === 'POST') {
        await approveParking(id)
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
      }
      if (method === 'DELETE') {
        await deleteParking(id)
        return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Content-Type': 'application/json' } })
      }
    }
    return new Response(JSON.stringify({ error: 'not found' }), { status: 404, headers: { 'Content-Type': 'application/json' } })
  }
  return realFetch(input, init)
}
