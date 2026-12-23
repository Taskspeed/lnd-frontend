import { api } from "src/boot/axios";

export const suggested_employees = (office, titleName, sg = null) => {
  const params = { title: titleName };
  if (sg) params.sg = sg; // optional, hindi isasama kung null

  return api.get(
    `hr/employee/list/suggested/training/${encodeURIComponent(office)}`,
    { params }
  );
};

// nominated employee
export const nominated_employee = (eventId, scheduleId, page = 1, perPage = 10, office = null, status = null) => {
  return api.get(`event/nominated-employee/${eventId}/${scheduleId}`, {
    params: {
      page,
      per_page: perPage,
      // kapag null/empty, hindi isasama ng axios sa URL
      office: office,
      status:status
    },
  });
};

// for approval 
export const nomination_approval = (nominatedEmployeeId,payload) => {
  return api.put(
    `event/employee/nomination/approval/${nominatedEmployeeId}`,payload);
};

// event details for submission
export const event_details = (eventId, scheduleId,) => {
  return api.get(`event/employee/submission/event/${eventId}/schedule/${scheduleId}`, {
  
  });
};

// event list request
export const event_request_list = () => {
  return api.get(`event/request/list`, {
  
  });
};

// event list request
export const event_request_view = (eventRequestedId) => {
  return api.get(`event/request/show/${eventRequestedId}`, {
  
  });
};

// view event request document
export const event_request_view_document = (eventRequestedId, documentType) => {
  return api.get(`event/request/${eventRequestedId}/document/${documentType}`, {
    responseType: "blob",
  });
};

// confirm / approve event request
export const event_request_confirmation = (eventRequestedId, payload) => {
  return api.post(`event/request/approve/${eventRequestedId}`, payload);
};

// disapprove event request
export const event_request_disapprove = (eventRequestedId, payload) => {
  return api.post(`event/request/disapprove/${eventRequestedId}`, payload);
};