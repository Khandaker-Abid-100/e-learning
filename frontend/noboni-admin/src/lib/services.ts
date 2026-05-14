import api from "./api";
import type {
  AppUser,
  Course,
  Module,
  Video,
  ApiResponse,
} from "./types";

type ListResponse<T> = ApiResponse<T[]>;

// ── USERS ──────────────────────────────────────────────────────
export const getAllUsers = async (): Promise<ListResponse<AppUser>> => {
  const res = await api.get<ListResponse<AppUser>>("/admin/users");
  return res.data;
};

export const createTeacher = async (payload: {
  name: string;
  email: string;
  password: string;
  subject?: string;
}): Promise<ApiResponse<AppUser>> => {
  const res = await api.post<ApiResponse<AppUser>>("/admin/create-teacher", payload);
  return res.data;
};

export const getStudentCourses = async (
  studentId: string
): Promise<ListResponse<Course>> => {
  const res = await api.get<ListResponse<Course>>(
    `/admin/students/${studentId}/courses`
  );
  return res.data;
};

// ── TEACHER STUDENT MANAGEMENT ────────────────────────────────
export const createStudent = async (payload: {
  name: string;
  email: string;
  password: string;
}): Promise<ApiResponse<AppUser>> => {
  const res = await api.post<ApiResponse<AppUser>>("/teacher/students", payload);
  return res.data;
};

export const getMyStudents = async (): Promise<ListResponse<AppUser>> => {
  const res = await api.get<ListResponse<AppUser>>("/teacher/students");
  return res.data;
};

export const getSingleStudent = async (
  studentId: string
): Promise<ApiResponse<AppUser>> => {
  const res = await api.get<ApiResponse<AppUser>>(
    `/teacher/students/${studentId}`
  );
  return res.data;
};

export const assignCourse = async (
  studentId: string,
  courseId: string
): Promise<ApiResponse<AppUser>> => {
  const res = await api.post<ApiResponse<AppUser>>(
    `/teacher/students/${studentId}/assign-course`,
    { courseId }
  );
  return res.data;
};

export const assignMultipleCourses = async (
  studentId: string,
  courseIds: string[]
): Promise<ApiResponse<AppUser>> => {
  const res = await api.post<ApiResponse<AppUser>>(
    `/teacher/students/${studentId}/assign-courses`,
    { courseIds }
  );
  return res.data;
};

export const removeCourseFromStudent = async (
  studentId: string,
  courseId: string
): Promise<ApiResponse<null>> => {
  const res = await api.delete<ApiResponse<null>>(
    `/teacher/students/${studentId}/remove-course/${courseId}`
  );
  return res.data;
};

// ── COURSES ───────────────────────────────────────────────────
export const getAllCourses = async (): Promise<ListResponse<Course>> => {
  const res = await api.get<ListResponse<Course>>("/courses");
  return res.data;
};

export const getCourseById = async (id: string): Promise<ApiResponse<Course>> => {
  const res = await api.get<ApiResponse<Course>>(`/courses/${id}`);
  return res.data;
};

export const createCourse = async (payload: {
  title: string;
  description?: string;
  instructor?: string;
  category?: string;
  status?: string;
}): Promise<ApiResponse<Course>> => {
  const res = await api.post<ApiResponse<Course>>("/courses", payload);
  return res.data;
};

export const updateCourse = async (
  id: string,
  payload: Partial<Pick<Course, "title" | "description" | "instructor" | "category" | "status">>
): Promise<ApiResponse<Course>> => {
  const res = await api.put<ApiResponse<Course>>(`/courses/${id}`, payload);
  return res.data;
};

export const deleteCourse = async (id: string): Promise<ApiResponse<null>> => {
  const res = await api.delete<ApiResponse<null>>(`/courses/${id}`);
  return res.data;
};

// ── MODULES ──────────────────────────────────────────────────
export const getModulesByCourse = async (
  courseId: string
): Promise<ListResponse<Module>> => {
  const res = await api.get<ListResponse<Module>>(
    `/modules/course/${courseId}`
  );
  return res.data;
};

export const getModuleById = async (id: string): Promise<ApiResponse<Module>> => {
  const res = await api.get<ApiResponse<Module>>(`/modules/${id}`);
  return res.data;
};

export const createModule = async (payload: {
  title: string;
  duration?: string;
  description?: string;
  courseId: string;
}): Promise<ApiResponse<Module>> => {
  const res = await api.post<ApiResponse<Module>>("/modules", payload);
  return res.data;
};

export const updateModule = async (
  id: string,
  payload: Partial<Pick<Module, "title" | "duration" | "description">>
): Promise<ApiResponse<Module>> => {
  const res = await api.put<ApiResponse<Module>>(`/modules/${id}`, payload);
  return res.data;
};

export const deleteModule = async (id: string): Promise<ApiResponse<null>> => {
  const res = await api.delete<ApiResponse<null>>(`/modules/${id}`);
  return res.data;
};

// ── VIDEOS ────────────────────────────────────────────────────
export const uploadVideo = async (
  formData: FormData
): Promise<ApiResponse<Video>> => {
  const res = await api.post<ApiResponse<Video>>("/videos/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const getVideosByModule = async (
  moduleId: string
): Promise<ListResponse<Video>> => {
  const res = await api.get<ListResponse<Video>>(`/videos/module/${moduleId}`);
  return res.data;
};

export const getVideosByCourse = async (
  courseId: string
): Promise<ListResponse<Video>> => {
  const res = await api.get<ListResponse<Video>>(`/videos/course/${courseId}`);
  return res.data;
};

export const getVideoById = async (id: string): Promise<ApiResponse<Video>> => {
  const res = await api.get<ApiResponse<Video>>(`/videos/${id}`);
  return res.data;
};

export const deleteVideo = async (id: string): Promise<ApiResponse<null>> => {
  const res = await api.delete<ApiResponse<null>>(`/videos/${id}`);
  return res.data;
};
