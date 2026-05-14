import { type FC, type SVGProps } from "react";

/** Shared icon type compatible with every lucide-react icon */
export type IconComponent = FC<
  SVGProps<SVGSVGElement> & {
    size?: number | string;
    strokeWidth?: number | string;
    className?: string;
  }
>;

/** Generic API response wrapper */
export interface ApiResponse<T> {
  data?: T;
  message?: string;
  token?: string;
}

/** User roles */
export type UserRole = "admin" | "teacher" | "student";

export interface AppUser {
  _id: string;
  name: string;
  email: string;
  role: UserRole;
  subject?: string;
  isActive?: boolean;
  createdAt?: string;
  courses?: (Course | string)[];
}

export interface Course {
  _id: string;
  id?: string;
  title: string;
  description?: string;
  instructor?: string;
  category?: string;
  status?: string;
}

export interface Module {
  _id: string;
  id?: string;
  title: string;
  duration?: string;
  description?: string;
  courseId?: string;
  video?: string;
}

export interface Video {
  _id: string;
  title?: string;
  url?: string;
  moduleId?: string;
  courseId?: string;
}

export interface AdminProfile {
  name: string;
  email: string;
  role?: UserRole;
}
