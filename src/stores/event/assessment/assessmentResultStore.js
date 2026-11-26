// src/stores/administrator/assessment/assessmentResultStore.js
import { defineStore } from "pinia";
import { assessment_list_employee_score, assessment_summary } from "src/service/administrator/event/assessmentService";

import { extractError } from "src/utils/extractError";

// Para hindi ma-overwrite ng lumang response ang bago (hal. habang nagta-type sa search)
let listRequestId = 0;

export const useAssessmentResultStore = defineStore("assessmentResult", {
  state: () => ({
    summary: null,
    info: { title: "", passing_score: null, total_points: null },
    employees: [],
    total: 0,
    loadingSummary: false,
    loadingList: false,
  }),

  actions: {
    reset() {
      listRequestId++; // ibalewala ang response na nakabinbin pa
      this.summary = null;
      this.info = { title: "", passing_score: null, total_points: null };
      this.employees = [];
      this.total = 0;
      this.loadingSummary = false;
      this.loadingList = false;
    },

    async fetchSummary(assessmentId) {
      this.loadingSummary = true;

      try {
        const res = await assessment_summary(assessmentId);
        this.summary = res.data?.data || null;
        return { success: true };
      } catch (e) {
        return { success: false, message: extractError(e) };
      } finally {
        this.loadingSummary = false;
      }
    },

    /**
     * @param {number} assessmentId
     * @param {{page?:number, per_page?:number, search?:string}} params
     */
    async fetchEmployeeScores(assessmentId, params = {}) {
      const requestId = ++listRequestId;
      this.loadingList = true;

      try {
        const res = await assessment_list_employee_score(assessmentId, params);

        if (requestId !== listRequestId) return { success: true, stale: true };

        const data = res.data?.data || {};

        this.info = {
          title: data.title ?? "",
          passing_score: data.passing_score ?? null,
          total_points: data.total_points ?? null,
        };
        this.employees = data.employees?.data || [];
        this.total = data.employees?.total ?? 0;

        return { success: true };
      } catch (e) {
        if (requestId !== listRequestId) return { success: false, stale: true };
        return { success: false, message: extractError(e) };
      } finally {
        if (requestId === listRequestId) this.loadingList = false;
      }
    },
  },
});