// src/service/certification/certificateTemplateService.js
import { api } from "src/boot/axios";

export const certificate_template_list = () => {
  return api.get(`certificate-templates`);
};

export const certificate_template_file = (templateId) => {
  return api.get(`certificate-templates/${templateId}/file`, {
    responseType: "blob",
  });
};

export const certificate_template_store = (formData) => {
  return api.post(`certificate-templates/store`, formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};

export const certificate_template_update_design = (templateId, designConfig) => {
  return api.put(`certificate-templates/update/${templateId}/design`, {
    design_config: designConfig,
  });
};

export const certificate_template_delete = (templateId) => {
  return api.delete(`certificate-templates/delete/${templateId}/file`);
};

export const certificate_template_toggle = (templateId, isActive) => {
  return api.put(`certificate-templates/toggle/${templateId}`, {
    is_active: isActive,
  });
};