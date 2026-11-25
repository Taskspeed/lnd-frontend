// src/stores/administrator/certification/certificateTemplateStore.js
import { defineStore } from "pinia";
import { markRaw } from "vue";

import {
  certificate_template_list,
  certificate_template_file,
  certificate_template_store,
  certificate_template_update_design,
  certificate_template_delete,
  certificate_template_toggle,
} from "src/service/certification/certificateTemplateService";
import { extractError } from "src/utils/extractError";

let nextId = 1;

// Buuin ang multipart payload mula sa draft + design
function buildTemplateFormData(draft, designConfig) {
  const fd = new FormData();
  fd.append("template_name", draft.name);
  fd.append("description", draft.description);
  fd.append("orientation", draft.orientation);
  fd.append("page_size", draft.pageSize);
  fd.append("canvas_width", draft.canvasWidth);
  fd.append("canvas_height", draft.canvasHeight);
  fd.append("background_type", draft.backgroundType);
  fd.append("file", draft.file);
  fd.append("design_config", JSON.stringify(designConfig));
  return fd;
}

export const useCertificateTemplateStore = defineStore("certificateTemplate", {
  state: () => ({
    templates: [],
    loading: false,
    error: null,

    // Galing sa design store
    saving: false,
    lastSavedAt: null,

    // File na pinili sa Library, ipapasa sa Upload page
    pendingFile: null,

    // DRAFT: galing sa Upload page, hindi pa naka-save sa backend.
    draft: null,
  }),

  actions: {
    clearError() {
      this.error = null;
    },

    setPendingFile(file) {
      this.pendingFile = file ? markRaw(file) : null;
    },

    clearPendingFile() {
      this.pendingFile = null;
    },

    // ---------------------------------------------------------------
    // Draft (hindi pa save)
    // ---------------------------------------------------------------
    setDraft(payload) {
      this.discardDraft();
      this.draft = {
        name: payload.name,
        description: payload.description || "",
        orientation: payload.orientation,
        pageSize: payload.pageSize,
        canvasWidth: payload.canvasWidth,
        canvasHeight: payload.canvasHeight,
        backgroundType: payload.backgroundType, // image | pdf
        fileUrl: payload.fileUrl, // blob URL
        file: markRaw(payload.file),
        designConfig: { elements: [] },
      };
    },

    discardDraft() {
      if (this.draft?.fileUrl?.startsWith("blob:")) {
        URL.revokeObjectURL(this.draft.fileUrl);
      }
      this.draft = null;
    },

    commitDraft(designConfig, serverId = null) {
      const d = this.draft;
      if (!d) return null;

      const template = {
        templateId: serverId ?? nextId++,
        name: d.name,
        description: d.description,
        orientation: d.orientation,
        pageSize: d.pageSize,
        canvasWidth: d.canvasWidth,
        canvasHeight: d.canvasHeight,
        backgroundType: d.backgroundType,
        fileUrl: d.fileUrl, // ang template na ang may-ari ng blob URL
        isActive: true,
        inUse: false,
        createdBy: "",
        createdAt: new Date().toISOString(),
        designConfig: JSON.parse(JSON.stringify(designConfig)),
      };

      this.templates.unshift(template);
      this.draft = null;
      return template;
    },

    updateDesign(id, designConfig) {
      const t = this.getTemplate(id);
      if (!t) return;
      t.designConfig = JSON.parse(JSON.stringify(designConfig));
    },

    // ---------------------------------------------------------------
    // Save design (galing sa design store)
    // ---------------------------------------------------------------
    /**
     * @param {{canvasWidth:number, canvasHeight:number, elements:Array}} designConfig
     * @param {number|string|null} templateId  null = bagong template (galing sa draft)
     */
    async saveDesign(designConfig, templateId = null) {
      if (this.saving) {
        return { success: false, message: "Saving is already in progress." };
      }

      this.saving = true;

      try {
        // ---------- BAGONG TEMPLATE ----------
        if (templateId === null) {
          if (!this.draft) return { success: false, message: "No template to save." };

          const res = await certificate_template_store(
            buildTemplateFormData(this.draft, designConfig)
          );

          const serverId = res.data?.data?.certificate_template_id ?? null;
          const template = this.commitDraft(designConfig, serverId);

          this.lastSavedAt = new Date();
          return {
            success: true,
            message: res.data?.message || "Template saved.",
            template,
          };
        }

        // ---------- EXISTING TEMPLATE ----------
        const res = await certificate_template_update_design(templateId, designConfig);

        this.updateDesign(templateId, designConfig);
        this.lastSavedAt = new Date();

        return { success: true, message: res.data?.message || "Design saved." };
      } catch (e) {
        return { success: false, message: extractError(e) };
      } finally {
        this.saving = false;
      }
    },

    // ---------------------------------------------------------------
    // Library (galing sa API)
    // ---------------------------------------------------------------
    async fetchTemplates() {
      this.error = null;
      this.loading = true;

      try {
        const res = await certificate_template_list();

        // Itabi ang mga blob URL na na-load na para hindi ma-reload
        const oldUrls = new Map(this.templates.map((t) => [t.templateId, t.fileUrl]));

        this.templates = (res.data?.data || []).map((t) => ({
          templateId: t.certificate_template_id,
          name: t.template_name,
          description: t.description || "",
          orientation: t.orientation,
          pageSize: t.page_size,
          canvasWidth: t.canvas_width,
          canvasHeight: t.canvas_height,
          backgroundType: t.background_type,
          fileUrl: oldUrls.get(t.certificate_template_id) ?? null, // ilo-load on demand
          isActive: !!t.is_active,
          inUse: false,
          createdAt: t.created_at,
          designConfig: t.design_config || { elements: [] },
        }));
      } catch (e) {
        this.error = extractError(e);
      } finally {
        this.loading = false;
      }
    },

    // Kunin ang mismong file mula sa backend at gawing blob URL
    async loadFile(template) {
      if (template.fileUrl) return template.fileUrl;

      const res = await certificate_template_file(template.templateId);

      template.fileUrl = URL.createObjectURL(res.data);
      return template.fileUrl;
    },

    getTemplate(id) {
      if (id === "new") return this.draft;
      return this.templates.find((t) => t.templateId === Number(id)) || null;
    },



    async toggleActive(id, isActive) {
      const t = this.getTemplate(id);
      if (!t) return { success: false, message: "Template not found." };

      t.isActive = isActive;
      return {
        success: true,
        message: isActive ? "Template activated." : "Template deactivated.",
      };
    },

    async deleteTemplate(id) {
      const t = this.getTemplate(id);
      if (!t) return { success: false, message: "Template not found." };

      if (t.inUse) {
        return {
          success: false,
          message: "Template is already used for issued certificates.",
        };
      }

      try {
        const res = await certificate_template_delete(t.templateId);

        this.templates = this.templates.filter((x) => x.templateId !== t.templateId);

        // I-revoke lang ang blob URL kapag wala nang ibang template na gumagamit nito
        const stillUsed = this.templates.some((x) => x.fileUrl === t.fileUrl);
        if (!stillUsed && t.fileUrl?.startsWith("blob:")) URL.revokeObjectURL(t.fileUrl);

        return { success: true, message: res.data?.message || "Template deleted." };
      } catch (e) {
        // Hindi buburahin sa local list kung nag-fail ang backend
        return { success: false, message: extractError(e) };
      }
    },

    async toggleActive(id, isActive) {
      const t = this.getTemplate(id);
      if (!t) return { success: false, message: "Template not found." };

      try {
        const res = await certificate_template_toggle(t.templateId, isActive);

        // Saka lang magbabago ang UI kapag nag-success ang backend
        t.isActive = isActive;

        return {
          success: true,
          message:
            res.data?.message ||
            (isActive ? "Template activated." : "Template deactivated."),
        };
      } catch (e) {
        return { success: false, message: extractError(e) };
      }
},
  },
});