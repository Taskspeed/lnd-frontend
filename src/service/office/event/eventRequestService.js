import { api } from "src/boot/axios";


//  event  request store
export const office_event_request_store = (payload) => {
  return api.post(`office/event/request/store`, payload, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

// list of office event request
export const office_event_request_list = () => {
  return api.get(`office/event/request/list`);
};

// show single event request details
export const office_event_request_show = (eventRequestedId) => {
  return api.get(`event/request/show/${eventRequestedId}`);
};

// view event request document
export const office_event_request_view_document = (eventRequestedId, documentType) => {
  return api.get(`event/request/${eventRequestedId}/document/${documentType}`, {
    responseType: "blob",
  });
};

// nominate employees for an event request
export const office_event_request_nominate_employee = (payload) => {
  return api.post(`office/event/request/nominate-employee`, payload);
};

