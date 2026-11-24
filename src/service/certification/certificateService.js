
import { api } from "src/boot/axios";

export const certificate_preview = (nominatedEmployeeId, templateId = null) => {
  return api.get(`certification/preview/${nominatedEmployeeId}`, {
    params: templateId ? { template_id: templateId } : {},
    responseType: "blob",
  });
};

export const certificate_send = (nominatedEmployeeId, templateId) => {
  return api.post(`certification/send/${nominatedEmployeeId}`, {
    template_id: templateId,
  });
};

export const certificate_release = (params = {}) => {
    return api.get(`certification/release`,{ params });
};

export const certificate_list = (controlNo,params = {}) => {
    return api.get(`certification/list/certificate/${controlNo}`,{params});
};


export const employee_get_employee_profile = (controlNo) => {
    return api.get(`certification/employee/profile/${controlNo}`);
};

export const employee_get_training = (controlNo, params = {}) => {
    return api.get(`certification/training/${controlNo}`, { params });
};

