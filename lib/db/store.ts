import fs from 'fs'
import path from 'path'
import { Build, BuildEntry } from '@/types'

// File-backed store for the POC: seed data is materialized into DATA_DIR/db.json
// on first write, so edits and uploads survive restarts (mount DATA_DIR as a volume).
// Falls back to pure seed data when no db.json exists (and always under jest).

export interface DbShape {
  builds: Build[]
  entries: Record<string, BuildEntry[]>
}

export function dataDir(): string {
  return process.env.DATA_DIR ?? path.join(process.cwd(), 'data')
}

export function uploadsDir(): string {
  return path.join(dataDir(), 'uploads')
}

function dbFile(): string {
  return path.join(dataDir(), 'db.json')
}

let seedLoader: (() => DbShape) | null = null

export function registerSeedLoader(loader: () => DbShape) {
  seedLoader = loader
}

export function loadDb(): DbShape {
  if (process.env.NODE_ENV !== 'test') {
    try {
      const raw = fs.readFileSync(dbFile(), 'utf8')
      return JSON.parse(raw) as DbShape
    } catch {
      // no db.json yet — fall through to seeds
    }
  }
  if (!seedLoader) throw new Error('Seed loader not registered')
  return seedLoader()
}

export function saveDb(db: DbShape): void {
  const dir = dataDir()
  fs.mkdirSync(dir, { recursive: true })
  const tmp = dbFile() + '.tmp'
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf8')
  fs.renameSync(tmp, dbFile())
}

export function mutateDb(fn: (db: DbShape) => void): DbShape {
  const db = loadDb()
  fn(db)
  saveDb(db)
  return db
}
