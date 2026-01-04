import type { ObjectId } from "mongodb"

export interface Client {
  _id?: ObjectId
  name: string
  email: string
  accessCode: string // 4-digit code
  createdAt: Date
}

export interface Project {
  _id?: ObjectId
  clientId: ObjectId
  name: string
  description: string
  startDate: Date
  amount: number
  status: "Pending" | "In Progress" | "Completed"
  progress: number // 0-100
  feedback?: string[]
  rating?: number
  testimonial?: string
  updatedAt: Date
}
