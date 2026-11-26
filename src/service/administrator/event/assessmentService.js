
import { api } from "src/boot/axios";

export const assessment_get = (assessmentId) =>
  api.get(`event/assessment/${assessmentId}`,);

export const assessment_print = (assessmentId) =>
  api.get(`event/assessment/print/${assessmentId}`, { responseType: "blob" });

export const assessment_summary = (assessmentId) =>
  api.get(`event/assessment/summary/${assessmentId}`,);

export const assessment_list_employee_score = (assessmentId, params = {}) =>
  api.get(`event/assessment/employee/score/${assessmentId}`, { params });