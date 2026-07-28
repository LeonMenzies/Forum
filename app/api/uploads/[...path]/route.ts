import fs from 'fs'
import path from 'path'
import { NextRequest, NextResponse } from 'next/server'
import { uploadsDir } from '@/lib/db/store'

const CONTENT_TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.avif': 'image/avif',
}

export async function GET(
  _request: NextRequest,
  { params }: { params: { path: string[] } }
) {
  const root = uploadsDir()
  const filePath = path.normalize(path.join(root, ...params.path))

  if (!filePath.startsWith(root + path.sep)) {
    return new NextResponse('Not found', { status: 404 })
  }

  const contentType = CONTENT_TYPES[path.extname(filePath).toLowerCase()]
  if (!contentType) {
    return new NextResponse('Not found', { status: 404 })
  }

  let file: Buffer
  try {
    file = fs.readFileSync(filePath)
  } catch {
    return new NextResponse('Not found', { status: 404 })
  }

  return new NextResponse(new Uint8Array(file), {
    headers: {
      'Content-Type': contentType,
      'Cache-Control': 'public, max-age=31536000, immutable',
    },
  })
}
