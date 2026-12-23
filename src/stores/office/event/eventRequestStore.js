import { defineStore } from "pinia";

import {
  office_event_request_store,
  office_event_request_list,
  office_event_request_show,
  office_event_request_view_document,
  office_event_request_nominate_employee,
} from "src/service/office/event/eventRequestService";

export const useOfficeEventRequestStore = defineStore("officeEventRequest", {
  state: () => ({
    officRequesteEvents: [],
    selectedEventRequest: null,
    loading: false,
    viewLoading: false,
    submitting: false,
    nominating: false,
    error: null,
    pagination: { page: 1, rowsPerPage: 10, rowsNumber: 0 },
  }),

  actions: {
    async fetchOfficeEventRequests() {
      this.loading = true;
      this.error = null;

      try {
        const response = await office_event_request_list();

        if (response.data?.success) {
          const payload = response.data.data;
          const list = Array.isArray(payload)
            ? payload
            : Array.isArray(payload?.data)
              ? payload.data
              : [];

          this.officRequesteEvents = list;
          this.pagination.rowsNumber = payload?.total ?? list.length;

          return {
            success: true,
            message: response.data.message || "Event request list fetched",
            data: list,
          };
        } else {
          const message =
            response.data?.message || "Failed to fetch event requests";
          this.error = message;
          return { success: false, message };
        }
      } catch (err) {
        const message =
          err.response?.data?.message || "Failed to fetch event requests";
        this.error = message;
        console.error("Error fetching event requests:", err);
        return { success: false, message };
      } finally {
        this.loading = false;
      }
    },

    async fetchOfficeEventRequestById(eventRequestId) {
      this.viewLoading = true;
      this.error = null;
      this.selectedEventRequest = null;

      try {
        const response = await office_event_request_show(eventRequestId);

        if (response.data?.success) {
          this.selectedEventRequest = response.data.data;
          return {
            success: true,
            message: response.data.message || "Event request details fetched",
            data: this.selectedEventRequest,
          };
        } else {
          const message =
            response.data?.message || "Failed to fetch event request details";
          this.error = message;
          return { success: false, message };
        }
      } catch (err) {
        const message =
          err.response?.data?.message || "Failed to fetch event request details";
        this.error = message;
        return { success: false, message };
      } finally {
        this.viewLoading = false;
      }
    },

    async viewOfficeEventRequestDocument(eventRequestId, documentType) {
      try {
        const response = await office_event_request_view_document(
          eventRequestId,
          documentType
        );
        const contentType =
          response.headers?.["content-type"] || "application/octet-stream";

        if (contentType.includes("application/json")) {
          const text = await response.data.text();
          const parsed = JSON.parse(text);
          return {
            success: false,
            message: parsed.message || "Document not found",
          };
        }

        const blob = new Blob([response.data], { type: contentType });
        const url = URL.createObjectURL(blob);
        window.open(url, "_blank", "noopener,noreferrer");
        setTimeout(() => URL.revokeObjectURL(url), 60000);

        return { success: true };
      } catch (err) {
        let message = "Failed to load document";
        if (err.response?.data instanceof Blob) {
          try {
            const text = await err.response.data.text();
            const parsed = JSON.parse(text);
            message = parsed.message || message;
          } catch {
            // keep default message
          }
        } else if (err.response?.data?.message) {
          message = err.response.data.message;
        }
        return { success: false, message };
      }
    },

    async storeOfficeEventRequest(payload) {
      this.submitting = true;
      this.error = null;

      try {
        const response = await office_event_request_store(payload);

        if (response.data?.success) {
          return {
            success: true,
            message:
              response.data.message || "Event request submitted successfully",
            data: response.data.data,
          };
        } else {
          const message =
            response.data?.message || "Failed to submit event request";
          this.error = message;
          return {
            success: false,
            message,
            errors: response.data?.errors || null,
          };
        }
      } catch (err) {
        const errors = err.response?.data?.errors || null;
        const firstValidationError = errors
          ? Object.values(errors).flat()[0]
          : null;
        const message =
          firstValidationError ||
          err.response?.data?.message ||
          "Failed to submit event request";
        this.error = message;
        console.error("Error submitting event request:", err);
        return { success: false, message, errors };
      } finally {
        this.submitting = false;
      }
    },

    async nominateOfficeEventRequestEmployees(payload) {
      this.nominating = true;
      this.error = null;

      try {
        const response = await office_event_request_nominate_employee(payload);

        if (response.data?.success !== false) {
          return {
            success: true,
            message:
              response.data?.message || "Employees nominated successfully",
            data: response.data?.data,
          };
        } else {
          const message =
            response.data?.message || "Failed to nominate employees";
          this.error = message;
          return {
            success: false,
            message,
            errors: response.data?.errors || null,
          };
        }
      } catch (err) {
        const errors = err.response?.data?.errors || null;
        const firstValidationError = errors
          ? Object.values(errors).flat()[0]
          : null;
        const message =
          firstValidationError ||
          err.response?.data?.message ||
          "Failed to nominate employees";
        this.error = message;
        console.error("Error nominating employees:", err);
        return { success: false, message, errors };
      } finally {
        this.nominating = false;
      }
    },
  },
});
