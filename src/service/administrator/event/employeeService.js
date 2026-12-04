
import { api } from "src/boot/axios";

export const employee_information = (nominatedEmployeeId) => {
  return api.get(
    `event/employee/information/${nominatedEmployeeId}`);
};


export const employee_submission = (controlNo, eventId, eventScheduleId) => {
  return api.get(`event/employee/list/forms`, {
    params: {
      control_no: controlNo,
      event_id: eventId,
      event_schedule_id: eventScheduleId,
    },
  });
};

export const employee_view_form_submission = (controlNo, form_name, eventScheduleId) => {
  return api.get(`event/employee/forms`, {
    params: {
      control_no: controlNo,
      form_name: form_name,
      event_schedule_id: eventScheduleId,
    },
  });
};


export const employee_update_form_submission= (nominatedEmployeeId,payload) => {
  return api.put(`event/employee/submission/update/${nominatedEmployeeId}`,payload);
};


export const employee_attendance = (nominatedEmployeeId) => {
  return api.get(`event/employee/attendance/data/${nominatedEmployeeId}`);
};

export const employee_view_non_attendance = (employeeNonAttendanceId) => {
  return api.get(`erms/incomplete-attendance/view/justification/${employeeNonAttendanceId}`, {
    responseType: "blob",
  });
};

export const employee_form_submission = (scheduleId, params = {}) => {
  return api.get(`event/employee/submission/list/schedule/${scheduleId}`, {
    params,
  });
};


export const employee_documents_submission = (eventId,scheduleId,controlNO, page = 1, perPage = 10) => {
  return api.get(`event/employee/documents/event/${eventId}/schedule/${scheduleId}/${controlNO}`,{
       params: { page, per_page: perPage },
  });
};


export const employee_view_documents_submission = (documentId) => {
  return api.get(`event/employee/documents/file/${documentId}`, { responseType: "blob" });
};


export const  event_participant_certificate = (params = {}) => {
  return api.get(`event/employee/submission/event/participants`,{ params });
};

export const preview_image_signed = (formRecordId, slug) =>
  api.get(`erms/${slug}/image/${formRecordId}`, { responseType: "blob" });



export const  employee_assessment = (params = {}) => {
  return api.get(`event/employee/list/assessment`,{ params });
};


// assessment

// submit
export const assessment_submit = (assessmentId, payload) =>
  api.post(`erms/assessment/${assessmentId}/submit`, payload);

// answer assessment
export const assessment_get_employee = (assessmentId) =>
  api.get(`erms/assessment/${assessmentId}`);

// view result
export const assessment_result = (assessmentId, nominatedEmployeeId) =>
  api.get(`erms/assessment/${assessmentId}/result`, {
    params: { nominated_employee_id: nominatedEmployeeId },
  });