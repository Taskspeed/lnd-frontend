// router/routes.js
const routes = [
  {
    path: "",
    component: () => import("layouts/AuthLayout.vue"),
    children: [
      {
        path: "",
        name: "login",
        component: () => import("pages/LoginPage2.vue"),
        meta: { requiresAuth: false },
      },
    ],
  },

  {
    path: "/admin",
    component: () => import("layouts/MainLayout.vue"),
    meta: { requiresAuth: true },
    children: [
      {
        path: "dashboard",
        name: "dashboard",
        component: () => import("pages/administrator/DashboardPage.vue"),
        //  component: () => import("pages/DashboardPageOld.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
      path: "events/requests",
      name: "event-requests",
      component: () => import("pages/administrator/event/EventListRequestPage.vue"),
      meta: { requiresAuth: true, roles: ["hr_admin"] },
    },
          {
      path: "events/requests/details",
      name: "event-requests/details",
      component: () => import("pages/administrator/event/EventRequestDetialsPage.vue"),
      meta: { requiresAuth: true, roles: ["hr_admin"] },
    },
      {
        path: "events",
        name: "events",
        component: () => import("pages/administrator/event/EventListPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "create-events",
        name: "create events",
        component: () =>
          import("pages/administrator/event/EventCreatePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "view-events",
        name: "view events",
        component: () => import("pages/administrator/event/EventViewPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "/events/:eventId/schedules/:scheduleId/nominated",
        name: "event-nominated-employee",
        component: () =>
          import("pages/administrator/event/EventNominatedEmployeePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },

      {
        path: "list_of_submission",
        name: "list_of_submission",
        component: () =>
          import(
            "pages/administrator/employee/submission/ListEventParticipantsPage.vue"
          ),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "/event/:eventId/schedules/:scheduleId/participants",
        name: "event-participant-submission",
        component: () =>
          import(
            "pages/administrator/employee/submission/ViewEmployeeSubmissionPage.vue"
          ),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },

      {
        path: "certification",
        name: "certification",
        component: () =>
          import("pages/administrator/certification/CertificateListPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },

      
      {
          path: 'certification/employee/:control_no',
     name: 'employee-profile',
        component: () =>
          import("pages/administrator/certification/EmployeeCertificateHistoryPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "library",
        name: "library",
        component: () => import("pages/LibraryPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "title",
        name: "title",
        component: () => import("pages/library/event/TitlePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "mode",
        name: "mode",
        component: () => import("pages/library/event/ModePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "venue",
        name: "venue",
        component: () => import("pages/library/event/VenuePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "category",
        name: "category",
        component: () => import("pages/library/event/CategoryPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "type",
        name: "type",
        component: () => import("pages/library/event/TypePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "speakers/:speaker_id",
        name: "speaker-view",
        component: () =>
          import("pages/administrator/event/SpeakerViewPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },

      {
        path: "speaker",
        name: "speaker",
        component: () => import("pages/library/event/SpeakerPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
         {
        path: "certificate",
        name: "certificate",
        component: () => import("pages/library/event/CertificatePage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
            {
        path: "certificate/upload",
        name: "certificate-template-upload",
        component: () => import("pages/library/event/CertificateUploadPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "certificate/:id/designer",
        name: "certificate-template-designer",
        component: () => import("pages/library/event/CertificateDesignerPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
   
      {
        path: "reports",
        name: "reports",
        component: () => import("pages/administrator/ReportsPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "users",
        name: "users",
        component: () => import("pages/UserPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      {
        path: "bpm-admin",
        name: "bpm-admin",
        component: () => import("pages/administrator/BpmPage.vue"),
        meta: { requiresAuth: true, roles: ["hr_admin"] },
      },
      
      {
        path: "",
        redirect: "dashboard",
      },

      // office_admin
      {
        path: "office/events",
        name: "office-events",
        component: () => import("pages/office/event/EventListPage.vue"),
        props: { officeView: true },
        meta: { requiresAuth: true, roles: ["office_admin"] },
      },
            {
        path: "office/events/requests",
        name: "office-event-requests",
              props: { officeView: true },
        meta: { requiresAuth: true, roles: ["office_admin"] },
        component: () => import("pages/office/event/EventRequestPage.vue"),
      },
               {
        path: "office/events/requests/create",
        name: "office-event-requests/create",
              props: { officeView: true },
        meta: { requiresAuth: true, roles: ["office_admin"] },
        component: () => import("pages/office/event/EventCreateRequestPage.vue"),
      },

                {
        path: "office/events/requests/details",
        name: "office-event-requests-details",
              props: { officeView: true },
        meta: { requiresAuth: true, roles: ["office_admin"] },
        component: () => import("pages/office/event/EventRequestDetailsPage.vue"),
      },
      //   {
      //   path: "office/events2",
      //   name: "office-events2",
      //   component: () => import("pages/CreateEventPage.vue"),
      //   props: { officeView: true },
      //   meta: { requiresAuth: true, roles: ["office_admin"] },
      // },
      {
        path: "office/dashboard",
        name: "office-dashboard",
        component: () => import("pages/office/DashboardPage.vue"),
        props: { officeView: true },
        meta: { requiresAuth: true, roles: ["office_admin"] },
      },

      {
        path: "office/events/:scheduleId",
        name: "office-event-view",
        component: () => import("pages/office/event/EventViewPage.vue"),
      },

      {
        path: "bpm",
        name: "bpm",
        component: () => import("pages/office/BpmPage.vue"),
      },

      {
        path: "profile",
        name: "profile",
        component: () => import("pages/ProfilePage.vue"),
      },
    ],
  },
  {
    path: "/:catchAll(.*)*",
    component: () => import("pages/ErrorNotFound.vue"),
    meta: { requiresAuth: false },
  },
];

export default routes;
