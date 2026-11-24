import { defineStore } from "pinia";
import {
  certificate_list,
  certificate_preview,
  certificate_release,
  certificate_send,
  employee_get_employee_profile,
  employee_get_training,
} from "src/service/certification/certificateService";

const emptyTrainingEvents = () => ({
  current_page: 1,
  data: [],
  per_page: 5,
  total: 0,
  last_page: 1,
});

export const useCertificationStore = defineStore("certification", {
  state: () => ({
    loading: false,
    error: null,
    list: [],
    pagination: { page: 1, per_page: 10, total: 0, last_page: 1 },

    loadingCertificates: false,
    certificateList: [],
    certificatePagination: { page: 1, per_page: 10, total: 0, last_page: 1 },

    // Employee profile page
    employee: null,
    trainingStats: { total_events: 0, by_type: {} },
    trainingEvents: emptyTrainingEvents(),
    trainingLoading: false,
    trainingError: null,
  }),

  actions: {
    async fetchCertificate(nominatedEmployeeId,templateId = null) {
      this.loading = true;
      this.error = null;

      try {
    const response = await certificate_preview(nominatedEmployeeId, templateId);
        return { success: true, blob: response.data };
      } catch (err) {
        let message = "Failed to fetch certificate";

        // naka-blob pa rin ang error body dahil sa responseType
        if (err.response?.data instanceof Blob) {
          try {
            const text = await err.response.data.text();
            const parsed = JSON.parse(text);
            message = parsed.message || message;
          } catch (_) {
            // hindi JSON, gamitin ang default message
          }
        }

        this.error = message;
        return { success: false, message };
      } finally {
        this.loading = false;
      }
    },

  async sendCertificate(nominatedEmployeeId, templateId) {

      this.loading = true;
      this.error = null;

      try {
     const response = await certificate_send(nominatedEmployeeId, templateId);

        return { success: true, message: response.data.message };
      } catch (err) {
        const message = err.response?.data?.message || "Failed to send certificate";
        this.error = message;
        return { success: false, message };
      } finally {
        this.loading = false;
      }
    },

    async fetchEmployeeReleaseCertificate(params = {}) {
      this.loading = true;
      this.error = null;

      try {
        const response = await certificate_release(params);

        if (response.data.success) {
          const paginator = response.data.data;

          this.list = Array.isArray(paginator?.data) ? paginator.data : [];
          this.pagination = {
            page: paginator?.current_page ?? 1,
            per_page: paginator?.per_page ?? 10,
            total: paginator?.total ?? 0,
            last_page: paginator?.last_page ?? 1,
          };

          return {
            success: true,
            message: response.data.message || "Employee fetched successfully",
            data: paginator,
          };
        }

        this.error = response.data.message;
        return { success: false, message: response.data.message };
      } catch (err) {
        const message = err.response?.data?.message || "Failed to fetch employee";
        this.error = message;
        return { success: false, message };
      } finally {
        this.loading = false;
      }
    },

    async fetchEmployeeListCertificate(controlNo, params = {}) {
      this.loadingCertificates = true;
      this.error = null;

      try {
        const response = await certificate_list(controlNo, params);

        if (response.data.success) {
          const paginator = response.data.data;

          this.certificateList = Array.isArray(paginator?.data) ? paginator.data : [];
          this.certificatePagination = {
            page: paginator?.current_page ?? 1,
            per_page: paginator?.per_page ?? 10,
            total: paginator?.total ?? 0,
            last_page: paginator?.last_page ?? 1,
          };

          return {
            success: true,
            message: response.data.message || "Certificates fetched successfully",
            data: paginator,
          };
        }

        this.error = response.data.message;
        return { success: false, message: response.data.message };
      } catch (err) {
        const message = err.response?.data?.message || "Failed to fetch certificates";
        this.error = message;
        return { success: false, message };
      } finally {
        this.loadingCertificates = false;
      }
    },

    // ---------------- EMPLOYEE PROFILE PAGE ----------------
    async viewEmployee(controlNo) {
      this.loading = true;
      this.error = null;
      this.employee = null; // para hindi lumitaw ang data ng dating employee

      try {
        const response = await employee_get_employee_profile(controlNo);
        this.employee = response.data.data || null;
        return { success: true };
      } catch (err) {
        this.error = err.response?.data?.message || "Failed to load employee.";
        return { success: false, message: this.error };
      } finally {
        this.loading = false;
      }
    },

    async fetchEmployeeTraining(controlNo, page = 1, perPage = 5) {
      this.trainingLoading = true;
      this.trainingError = null;

      try {
        const response = await employee_get_training(controlNo, {
          page,
          per_page: perPage,
        });
        const data = response.data.data || {};

        this.trainingStats = data.stats || { total_events: 0, by_type: {} };
        this.trainingEvents = data.events || emptyTrainingEvents();

        return { success: true };
      } catch (err) {
        this.trainingError = err.response?.data?.message || "Failed to load training history.";
        return { success: false, message: this.trainingError };
      } finally {
        this.trainingLoading = false;
      }
    },

    clearEmployeeProfile() {
      this.employee = null;
      this.error = null;
      this.trainingError = null;
      this.trainingStats = { total_events: 0, by_type: {} };
      this.trainingEvents = emptyTrainingEvents();
    },
  },
});