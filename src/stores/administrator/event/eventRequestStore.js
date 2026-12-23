import { defineStore } from "pinia";

import {
  event_request_list,
  event_request_view,
  event_request_view_document,
  event_request_confirmation,
  event_request_disapprove,
} from "src/service/administrator/event/eventService";

export const useAdminEventRequestStore = defineStore("adminEventRequest", {
  state: () => ({
    eventRequests: [],
    selectedEventRequest: null,
    loading: false,
    viewLoading: false,
    confirming: false,
    disapproving: false,
    error: null,
  }),

  actions: {
    async fetchEventRequests() {
      this.loading = true;
      this.error = null;

      try {
        const response = await event_request_list();

        if (response.data.success) {
          const payload = response.data.data;
          // Supports both plain array and Laravel paginator responses
          this.eventRequests = Array.isArray(payload) ? payload : payload?.data || [];

          return {
            success: true,
            message: response.data.message || "Event requests fetched successfully",
            data: this.eventRequests,
          };
        } else {
          this.error = response.data.message;
          return { success: false, message: response.data.message };
        }
      } catch (err) {
        const message =
          err.response?.data?.message || "Failed to fetch event requests";
        this.error = message;
        return { success: false, message };
      } finally {
        this.loading = false;
      }
    },

    async fetchEventRequestById(eventRequestId) {
      this.viewLoading = true;
      this.error = null;
      this.selectedEventRequest = null;

      try {
        const response = await event_request_view(eventRequestId);

        if (response.data.success) {
          this.selectedEventRequest = response.data.data;

          return {
            success: true,
            message: response.data.message || "Event request fetched successfully",
            data: this.selectedEventRequest,
          };
        } else {
          this.error = response.data.message;
          return { success: false, message: response.data.message };
        }
      } catch (err) {
        const message =
          err.response?.data?.message || "Failed to fetch event request";
        this.error = message;
        return { success: false, message };
      } finally {
        this.viewLoading = false;
      }
    },

    async confirmEventRequest(eventRequestId, payload) {
      this.confirming = true;
      this.error = null;

      try {
        const response = await event_request_confirmation(
          eventRequestId,
          payload
        );

        if (response.data?.success) {
          return {
            success: true,
            message:
              response.data.message || "Event request approved successfully",
            data: response.data.data,
          };
        } else {
          const message =
            response.data?.message || "Failed to approve event request";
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
          "Failed to approve event request";
        this.error = message;
        return { success: false, message, errors };
      } finally {
        this.confirming = false;
      }
    },

    async disapproveEventRequest(eventRequestId, remarks) {
      this.disapproving = true;
      this.error = null;

      try {
        const response = await event_request_disapprove(eventRequestId, {
          remarks,
        });

        if (response.data?.success) {
          return {
            success: true,
            message:
              response.data.message || "Event request disapproved successfully",
            data: response.data.data,
          };
        } else {
          const message =
            response.data?.message || "Failed to disapprove event request";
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
          "Failed to disapprove event request";
        this.error = message;
        return { success: false, message, errors };
      } finally {
        this.disapproving = false;
      }
    },

    async viewEventRequestDocument(eventRequestId, documentType) {
      try {
        const response = await event_request_view_document(
          eventRequestId,
          documentType
        );
        const contentType =
          response.headers?.["content-type"] || "application/octet-stream";

        // If backend returned a JSON error payload inside a blob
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
  },
});
