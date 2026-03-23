/**
 * MongoDB connection. Set MONGODB_URI (e.g. mongodb://localhost:27017/reconsense) to enable.
 * When not set, in-memory store is used only.
 */
import { MongoClient } from 'mongodb'

const uri = process.env.MONGODB_URI || ''
let client = null
let db = null

export async function connectMongo() {
  if (!uri) return null
  if (db) return db
  client = new MongoClient(uri)
  await client.connect()
  db = client.db()
  console.log('MongoDB connected')
  return db
}

export function getDb() {
  return db
}

export async function closeMongo() {
  if (client) {
    await client.close()
    client = null
    db = null
  }
}
