// src/stores/administrator/certification/certificateTemplateStore.js
import { defineStore } from "pinia";
import { markRaw } from "vue";
import { api } from "src/boot/axios";

let nextId = 1;

export const useCertificateTemplateStore = defineStore("certificateTemplate", {
  state: () => ({
    templates: [],
    loading: false,
    error: null,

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
    // Library (galing sa API)
    // ---------------------------------------------------------------
    async fetchTemplates() {
      this.error = null;
      this.loading = true;

      try {
        const res = await api.get("certificate-templates");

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
        this.error = e?.response?.data?.message || e.message;
      } finally {
        this.loading = false;
      }
    },

    // Kunin ang mismong file mula sa backend at gawing blob URL
    async loadFile(template) {
      if (template.fileUrl) return template.fileUrl;

      const res = await api.get(`certificate-templates/${template.templateId}/file`, {
        responseType: "blob",
      });

      template.fileUrl = URL.createObjectURL(res.data);
      return template.fileUrl;
    },

    getTemplate(id) {
      if (id === "new") return this.draft;
      return this.templates.find((t) => t.templateId === Number(id)) || null;
    },

    async duplicateTemplate(id) {
      const source = this.getTemplate(id);
      if (!source) return { success: false, message: "Template not found." };

      this.templates.unshift({
        ...JSON.parse(JSON.stringify({ ...source, fileUrl: null })),
        fileUrl: source.fileUrl,
        templateId: nextId++,
        name: `${source.name} (Copy)`,
        inUse: false,
        createdAt: new Date().toISOString(),
      });

      return { success: true, message: "Template duplicated." };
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

      this.templates = this.templates.filter((x) => x.templateId !== t.templateId);

      const stillUsed = this.templates.some((x) => x.fileUrl === t.fileUrl);
      if (!stillUsed && t.fileUrl?.startsWith("blob:")) URL.revokeObjectURL(t.fileUrl);

      return { success: true, message: "Template deleted." };
    },
  },
});