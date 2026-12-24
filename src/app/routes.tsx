import { lazy } from "react";
import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "./components/Layout";
import AdminLayout from "./components/AdminLayout";

const Home = lazy(() => import("./pages/Home"));
const Models = lazy(() => import("./pages/Models"));
const ModelDetail = lazy(() => import("./pages/ModelDetail"));
const About = lazy(() => import("./pages/About"));
const Contact = lazy(() => import("./pages/Contact"));
const Programs = lazy(() => import("./pages/Programs"));
const ProgramDetail = lazy(() => import("./pages/ProgramDetail"));
const Gallery = lazy(() => import("./pages/Gallery"));
const Login = lazy(() => import("./pages/admin/Login"));
const AdminPrograms = lazy(() => import("./pages/admin/AdminPrograms"));
const AdminInstructors = lazy(() => import("./pages/admin/AdminInstructors"));
const AdminGallery = lazy(() => import("./pages/admin/AdminGallery"));
const AdminInquiries = lazy(() => import("./pages/admin/AdminInquiries"));

export const routeConfig = [
  {
    path: "/",
    Component: Layout,
    children: [
      { index: true, Component: Home },
      { path: "models", Component: Models },
      { path: "models/:id", Component: ModelDetail },
      { path: "programs", Component: Programs },
      { path: "programs/:id", Component: ProgramDetail },
      { path: "gallery", Component: Gallery },
      { path: "about", Component: About },
      { path: "contact", Component: Contact },
      { path: "*", Component: () => <div className="p-20 text-center">Page Not Found</div> },
    ],
  },
  {
    path: "/admin/login",
    Component: Login,
  },
  {
    path: "/admin",
    Component: AdminLayout,
    children: [
      { index: true, Component: () => <Navigate to="/admin/programs" replace /> },
      { path: "programs", Component: AdminPrograms },
      { path: "instructors", Component: AdminInstructors },
      { path: "gallery", Component: AdminGallery },
      { path: "inquiries", Component: AdminInquiries },
    ],
  },
];

export const router = createBrowserRouter(routeConfig);
