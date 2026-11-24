// src/stores/administrator/certification/certificateDesignStore.js
import { defineStore } from "pinia";
import { api } from "src/boot/axios";
import { useCertificateTemplateStore } from "./certificateTemplateStore";

function extractError(e) {
  const data = e?.response?.data;

  if (data?.errors) {
    const first = Object.values(data.errors)[0];
    if (Array.isArray(first) && first.length) return first[0];
  }

  return data?.message || e?.message || "Request failed.";
}

export const useCertificateDesignStore = defineStore("certificateDesign", {
  state: () => ({
    saving: false,
    lastSavedAt: null,
  }),

  actions: {
    /**
     * @param {{canvasWidth:number, canvasHeight:number, elements:Array}} designConfig
     * @param {number|string|null} templateId  null = bagong template (galing sa draft)
     */
    async saveDesign(designConfig, templateId = null) {
      if (this.saving) {
        return { success: false, message: "Saving is already in progress." };
      }

      this.saving = true;
      const templateStore = useCertificateTemplateStore();

      try {
        // ---------- BAGONG TEMPLATE ----------
        if (templateId === null) {
          const d = templateStore.draft;
          if (!d) return { success: false, message: "No template to save." };

          const fd = new FormData();
          fd.append("template_name", d.name);
          fd.append("description", d.description);
          fd.append("orientation", d.orientation);
          fd.append("page_size", d.pageSize);
          fd.append("canvas_width", d.canvasWidth);
          fd.append("canvas_height", d.canvasHeight);
          fd.append("background_type", d.backgroundType);
          fd.append("file", d.file);
          fd.append("design_config", JSON.stringify(designConfig));

          const res = await api.post("certificate-templates/store", fd, {
            headers: { "Content-Type": "multipart/form-data" },
          });

          const serverId = res.data?.data?.certificate_template_id ?? null;
          const template = templateStore.commitDraft(designConfig, serverId);

          this.lastSavedAt = new Date();
          return {
            success: true,
            message: res.data?.message || "Template saved.",
            template,
          };
        }

        // ---------- EXISTING TEMPLATE ----------
        // TODO: buksan kapag nagawa na ang PUT endpoint sa backend
        // const res = await api.put(`certificate-templates/${templateId}/design`, {
        //   design_config: designConfig,
        // });

        templateStore.updateDesign(templateId, designConfig);
        this.lastSavedAt = new Date();

        return { success: true, message: "Design saved." };
      } catch (e) {
        return { success: false, message: extractError(e) };
      } finally {
        this.saving = false;
      }
    },
  },
});