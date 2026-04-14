import initSqlJs from 'sql.js'
import wasmUrl from 'sql.js/dist/sql-wasm.wasm?url'

let SQL, db
const STORAGE_KEY = 'dhkp-db-v1'

function toBase64(u8) { let s=''; for (let i=0;i<u8.length;i++) s+=String.fromCharCode(u8[i]); return btoa(s) }
function fromBase64(b64) { const str = atob(b64); const u8 = new Uint8Array(str.length); for (let i=0;i<str.length;i++) u8[i]=str.charCodeAt(i); return u8 }

export async function initDB() {
  if (db) return db
  SQL = await initSqlJs({ locateFile: () => wasmUrl })
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    db = new SQL.Database(fromBase64(saved))
  } else {
    db = new SQL.Database()
    createSchema()
    insertSample()
    persist()
  }
  return db
}

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS parkings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      lat REAL,
      lng REAL,
      type TEXT,
      category TEXT,
      address TEXT,
      description TEXT,
      status TEXT,
      image TEXT,
      created_at TEXT
    );
    CREATE TABLE IF NOT EXISTS comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      parking_id INTEGER,
      comment TEXT,
      created_at TEXT
    );
  `)
}

function persist() { const data = db.export(); localStorage.setItem(STORAGE_KEY, toBase64(data)) }

function rowsToObjects(res) { if (!res || !res[0]) return []; const cols = res[0].columns; const vals = res[0].values; return vals.map(r => { const o = {}; cols.forEach((c,i)=>o[c]=r[i]); return o }) }

export async function getParkings({ approvedOnly=true, filters={}, search='' }={}) {
  await initDB()
  const where = []
  if (approvedOnly) where.push("status='approved'")
  if (filters) {
    if (filters.paid === 'paid') where.push("type='paid'")
    if (filters.paid === 'free') where.push("type='free'")
    if (filters.category === 'open') where.push("category='open'")
    if (filters.category === 'indoor') where.push("category='indoor'")
  }
  if (search) { const s = search.replace(/'/g,"''"); where.push(`(name LIKE '%${s}%' OR address LIKE '%${s}%')`) }
  const q = 'SELECT * FROM parkings' + (where.length ? ' WHERE ' + where.join(' AND ') : '') + ' ORDER BY created_at DESC;'
  const res = db.exec(q)
  return rowsToObjects(res)
}

export async function addParking(p) {
  await initDB()
  const now = new Date().toISOString()
  db.run(`INSERT INTO parkings (name, lat, lng, type, category, address, description, status, image, created_at) VALUES (?,?,?,?,?,?,?,?,?,?);`,
         [p.name, p.lat, p.lng, p.type, p.category, p.address || '', p.description || '', p.status || 'pending', p.image || null, now])
  persist()
  const idRes = db.exec('SELECT last_insert_rowid() as id;')
  const id = idRes && idRes[0] && idRes[0].values[0][0]
  return { id }
}

export async function getComments(parkingId) {
  await initDB()
  const res = db.exec('SELECT * FROM comments WHERE parking_id = '+parkingId+' ORDER BY created_at DESC;')
  return rowsToObjects(res)
}

export async function addComment(parkingId, comment) { await initDB(); const now = new Date().toISOString(); db.run('INSERT INTO comments (parking_id, comment, created_at) VALUES (?,?,?);', [parkingId, comment, now]); persist() }

export async function getPendingParkings() { await initDB(); const res = db.exec("SELECT * FROM parkings WHERE status='pending' ORDER BY created_at DESC"); return rowsToObjects(res) }
export async function approveParking(id) { await initDB(); db.run("UPDATE parkings SET status='approved' WHERE id=?;", [id]); persist() }
export async function deleteParking(id) { await initDB(); db.run("DELETE FROM parkings WHERE id=?;", [id]); db.run('DELETE FROM comments WHERE parking_id=?;', [id]); persist() }

function insertSample() {
  const now = new Date().toISOString()
  const sample = [
    ['Banani Parking', 23.7925, 90.4146, 'paid', 'indoor', 'Banani Road, Dhaka', 'Covered parking inside Banani Mall', 'approved', null],
    ['Gulshan Open Field', 23.7927, 90.4203, 'free', 'open', 'Gulshan 2, Dhaka', 'Open area near the market', 'approved', null],
    ['Dhanmondi Mall Garage', 23.7445, 90.3750, 'paid', 'mall', 'Dhanmondi, Dhaka', 'Covered parking at Dhanmondi Mall', 'approved', null],
    ['Baridhara Diplomatic Parking', 23.7806, 90.4230, 'paid', 'indoor', 'Baridhara Diplomatic Area, Dhaka', 'Secure paid parking near diplomatic zone', 'approved', null],
    ['Uttara Sector 12 Parking', 23.8740, 90.3976, 'free', 'open', 'Sector 12, Uttara, Dhaka', 'Open municipal parking lot', 'approved', null],
    ['Mirpur Stadium Parking', 23.8282, 90.3650, 'paid', 'open', 'Mirpur Stadium Road, Dhaka', 'Event parking near Mirpur Stadium (paid)', 'approved', null],
    ['Motijheel Public Garage', 23.7371, 90.4076, 'paid', 'garage', 'Motijheel Commercial Area, Dhaka', 'Multi-level public garage in Motijheel', 'approved', null],
    ['Farmgate Multilevel Parking', 23.7486, 90.3883, 'paid', 'garage', 'Farmgate, Dhaka', 'Convenient multilevel parking at Farmgate', 'approved', null],
    ['Mohammadpur Market Parking', 23.7578, 90.3595, 'free', 'open', 'Mohammadpur Market, Dhaka', 'Small open lot beside the market', 'approved', null],
    ['Shahbagh University Parking', 23.7391, 90.3854, 'paid', 'indoor', 'Shahbagh, Dhaka', 'University visitor parking (paid)', 'approved', null],
    ['Kawran Bazar Office Parking', 23.7473, 90.3752, 'paid', 'garage', 'Kawran Bazar, Dhaka', 'Parking at nearby office complex', 'approved', null],
    ['Bashundhara City Mall Garage', 23.7629, 90.3959, 'paid', 'mall', 'Panthapath, Dhaka', 'Large indoor mall garage', 'approved', null],
    ['Jamuna Future Park Garage', 23.8468, 90.4256, 'paid', 'mall', 'Kuril, Dhaka', 'Huge parking for Jamuna Future Park', 'approved', null],
    ['Lalmatia Plaza Parking', 23.7433, 90.3668, 'paid', 'indoor', 'Lalmatia, Dhaka', 'Secured plaza parking', 'approved', null],
    ['Malibagh Bus Stand Parking', 23.7604, 90.4232, 'free', 'open', 'Malibagh Bus Stand, Dhaka', 'Bus stand adjacent parking spaces', 'approved', null],
    ['Wari Market Parking', 23.7301, 90.4029, 'free', 'open', 'Wari, Old Dhaka', 'Open market parking near Wari Market', 'approved', null],
    ['Chawk Bazar Old Dhaka Parking', 23.7175, 90.4021, 'paid', 'open', 'Chawk Bazar, Old Dhaka', 'Paid parking near Chawk Bazar', 'approved', null],
    ['Sadarghat Ferry Terminal Parking', 23.7063, 90.4047, 'free', 'open', 'Sadarghat, Dhaka', 'Riverside parking near ferry terminal', 'approved', null],
    ['Kafrul Community Parking', 23.8004, 90.3850, 'free', 'open', 'Kafrul, Dhaka', 'Community parking area', 'approved', null],
    ['Tejgaon Industrial Parking', 23.7618, 90.4121, 'paid', 'garage', 'Tejgaon Industrial Area, Dhaka', 'Industrial area paid parking', 'approved', null],
    ['Rampura Road Parking', 23.7292, 90.4208, 'free', 'open', 'Rampura, Dhaka', 'Street parking near Rampura', 'approved', null],
    ['Notun Bazar Market Parking', 23.7160, 90.4020, 'free', 'open', 'Notun Bazar, Dhaka', 'Small market parking', 'approved', null],
    ['Paltan Plaza Parking', 23.7437, 90.3895, 'paid', 'garage', 'Paltan, Dhaka', 'Paid plaza parking', 'approved', null],
    ['Mouchak Bus Stand Parking', 23.8310, 90.3748, 'free', 'open', 'Mouchak, Mirpur, Dhaka', 'Bus stand parking near Mouchak', 'approved', null],
    ['Kalyanpur Market Parking', 23.7971, 90.3430, 'free', 'open', 'Kalyanpur, Dhaka', 'Open market parking near Kalyanpur', 'approved', null]
  ]
  const stmt = db.prepare('INSERT INTO parkings (name, lat, lng, type, category, address, description, status, image, created_at) VALUES (?,?,?,?,?,?,?,?,?,?);')
  for (const s of sample) { stmt.run([...s, now]) }
  stmt.free()
}

export async function seedSampleData() {
  await initDB()
  const now = new Date().toISOString()
  const sample = [
    ['Banani Parking', 23.7925, 90.4146, 'paid', 'indoor', 'Banani Road, Dhaka', 'Covered parking inside Banani Mall', 'approved', null],
    ['Gulshan Open Field', 23.7927, 90.4203, 'free', 'open', 'Gulshan 2, Dhaka', 'Open area near the market', 'approved', null],
    ['Dhanmondi Mall Garage', 23.7445, 90.3750, 'paid', 'mall', 'Dhanmondi, Dhaka', 'Covered parking at Dhanmondi Mall', 'approved', null],
    ['Baridhara Diplomatic Parking', 23.7806, 90.4230, 'paid', 'indoor', 'Baridhara Diplomatic Area, Dhaka', 'Secure paid parking near diplomatic zone', 'approved', null],
    ['Uttara Sector 12 Parking', 23.8740, 90.3976, 'free', 'open', 'Sector 12, Uttara, Dhaka', 'Open municipal parking lot', 'approved', null],
    ['Mirpur Stadium Parking', 23.8282, 90.3650, 'paid', 'open', 'Mirpur Stadium Road, Dhaka', 'Event parking near Mirpur Stadium (paid)', 'approved', null],
    ['Motijheel Public Garage', 23.7371, 90.4076, 'paid', 'garage', 'Motijheel Commercial Area, Dhaka', 'Multi-level public garage in Motijheel', 'approved', null],
    ['Farmgate Multilevel Parking', 23.7486, 90.3883, 'paid', 'garage', 'Farmgate, Dhaka', 'Convenient multilevel parking at Farmgate', 'approved', null],
    ['Mohammadpur Market Parking', 23.7578, 90.3595, 'free', 'open', 'Mohammadpur Market, Dhaka', 'Small open lot beside the market', 'approved', null],
    ['Shahbagh University Parking', 23.7391, 90.3854, 'paid', 'indoor', 'Shahbagh, Dhaka', 'University visitor parking (paid)', 'approved', null],
    ['Kawran Bazar Office Parking', 23.7473, 90.3752, 'paid', 'garage', 'Kawran Bazar, Dhaka', 'Parking at nearby office complex', 'approved', null],
    ['Bashundhara City Mall Garage', 23.7629, 90.3959, 'paid', 'mall', 'Panthapath, Dhaka', 'Large indoor mall garage', 'approved', null],
    ['Jamuna Future Park Garage', 23.8468, 90.4256, 'paid', 'mall', 'Kuril, Dhaka', 'Huge parking for Jamuna Future Park', 'approved', null],
    ['Lalmatia Plaza Parking', 23.7433, 90.3668, 'paid', 'indoor', 'Lalmatia, Dhaka', 'Secured plaza parking', 'approved', null],
    ['Malibagh Bus Stand Parking', 23.7604, 90.4232, 'free', 'open', 'Malibagh Bus Stand, Dhaka', 'Bus stand adjacent parking spaces', 'approved', null],
    ['Wari Market Parking', 23.7301, 90.4029, 'free', 'open', 'Wari, Old Dhaka', 'Open market parking near Wari Market', 'approved', null],
    ['Chawk Bazar Old Dhaka Parking', 23.7175, 90.4021, 'paid', 'open', 'Chawk Bazar, Old Dhaka', 'Paid parking near Chawk Bazar', 'approved', null],
    ['Sadarghat Ferry Terminal Parking', 23.7063, 90.4047, 'free', 'open', 'Sadarghat, Dhaka', 'Riverside parking near ferry terminal', 'approved', null],
    ['Kafrul Community Parking', 23.8004, 90.3850, 'free', 'open', 'Kafrul, Dhaka', 'Community parking area', 'approved', null],
    ['Tejgaon Industrial Parking', 23.7618, 90.4121, 'paid', 'garage', 'Tejgaon Industrial Area, Dhaka', 'Industrial area paid parking', 'approved', null],
    ['Rampura Road Parking', 23.7292, 90.4208, 'free', 'open', 'Rampura, Dhaka', 'Street parking near Rampura', 'approved', null],
    ['Notun Bazar Market Parking', 23.7160, 90.4020, 'free', 'open', 'Notun Bazar, Dhaka', 'Small market parking', 'approved', null],
    ['Paltan Plaza Parking', 23.7437, 90.3895, 'paid', 'garage', 'Paltan, Dhaka', 'Paid plaza parking', 'approved', null],
    ['Mouchak Bus Stand Parking', 23.8310, 90.3748, 'free', 'open', 'Mouchak, Mirpur, Dhaka', 'Bus stand parking near Mouchak', 'approved', null],
    ['Kalyanpur Market Parking', 23.7971, 90.3430, 'free', 'open', 'Kalyanpur, Dhaka', 'Open market parking near Kalyanpur', 'approved', null]
  ]

  for (const s of sample) {
    const name = s[0];
    const esc = name.replace(/'/g, "''")
    const exists = db.exec(`SELECT id FROM parkings WHERE name='${esc}' LIMIT 1;`)
    if (!exists || !exists[0] || !exists[0].values || exists[0].values.length === 0) {
      const stmt = db.prepare('INSERT INTO parkings (name, lat, lng, type, category, address, description, status, image, created_at) VALUES (?,?,?,?,?,?,?,?,?,?);')
      stmt.run([...s, now])
      stmt.free()
    }
  }
  persist()
}
