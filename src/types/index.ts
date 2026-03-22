export const COURSES = [
  'Análise de Sistemas',
  'Direito',
  'Medicina',
  'Administração',
  'Psicologia',
  'Engenharia Civil',
  'Enfermagem',
  'Pedagogia',
  'Marketing',
  'Arquitetura',
] as const;

export type Course = typeof COURSES[number];

export interface Student {
  id: string;
  name: string;
  email: string;
  age: number;
  semester: number;
  course: Course;
}

export type StudentPayload = Omit<Student, 'id'>;

export interface AuthUser {
  token: string;
}
