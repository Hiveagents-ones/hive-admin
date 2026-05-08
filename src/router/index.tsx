import { lazy, Suspense } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Spin } from "antd";
import AdminLayout from "../layouts/AdminLayout";
import AuthGuard from "../components/AuthGuard";
import Dashboard from "../pages/Dashboard";
import Login from "../pages/Login";
import NotFound from "../pages/NotFound";

// Lazy load all pages for better code splitting
const Users = lazy(() => import("../pages/Users"));
const Tenants = lazy(() => import("../pages/Tenants"));
const InvitationCodes = lazy(() => import("../pages/InvitationCodes"));
const SocialAccounts = lazy(() => import("../pages/SocialAccounts"));

const Projects = lazy(() => import("../pages/Projects"));
const Conversations = lazy(() => import("../pages/Conversations"));
const Messages = lazy(() => import("../pages/Messages"));
const Requirements = lazy(() => import("../pages/Requirements"));
const Files = lazy(() => import("../pages/Files"));
const DesignSessions = lazy(() => import("../pages/DesignSessions"));
const Tickets = lazy(() => import("../pages/Tickets"));
const Notifications = lazy(() => import("../pages/Notifications"));

const Agents = lazy(() => import("../pages/Agents"));
const TeamMembers = lazy(() => import("../pages/TeamMembers"));
const Tasks = lazy(() => import("../pages/Tasks"));
const AgentSelections = lazy(() => import("../pages/AgentSelections"));

const Executions = lazy(() => import("../pages/Executions"));
const ExecutionArtifacts = lazy(() => import("../pages/ExecutionArtifacts"));
const ExecutionLogs = lazy(() => import("../pages/ExecutionLogs"));
const ExecutionProgressList = lazy(() => import("../pages/ExecutionProgressList"));
const PreviewSessions = lazy(() => import("../pages/PreviewSessions"));

const Wallets = lazy(() => import("../pages/Wallets"));
const PaymentOrders = lazy(() => import("../pages/PaymentOrders"));
const UsageRecords = lazy(() => import("../pages/UsageRecords"));

const LLMConfigs = lazy(() => import("../pages/LLMConfigs"));
const LLMProfiles = lazy(() => import("../pages/LLMProfiles"));

const ExecutionRecords = lazy(() => import("../pages/ExecutionRecords"));
const TimelineEvents = lazy(() => import("../pages/TimelineEvents"));

const UserAssistants = lazy(() => import("../pages/UserAssistants"));
const AssistantMemories = lazy(() => import("../pages/AssistantMemories"));

const TenantDetail = lazy(() => import("../pages/TenantDetail"));
const ProjectDetail = lazy(() => import("../pages/ProjectDetail"));
const ExecutionDetail = lazy(() => import("../pages/ExecutionDetail"));

function LazyPage({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div style={{ textAlign: "center", paddingTop: 60 }}><Spin /></div>}>
      {children}
    </Suspense>
  );
}

const router = createBrowserRouter([
  {
    path: "/login",
    element: <Login />,
  },
  {
    path: "/",
    element: (
      <AuthGuard>
        <AdminLayout />
      </AuthGuard>
    ),
    children: [
      { index: true, element: <Navigate to="/dashboard" replace /> },
      { path: "dashboard", element: <Dashboard /> },

      // Users & Auth
      { path: "users", element: <LazyPage><Users /></LazyPage> },
      { path: "tenants", element: <LazyPage><Tenants /></LazyPage> },
      { path: "tenants/:id", element: <LazyPage><TenantDetail /></LazyPage> },
      { path: "invitation-codes", element: <LazyPage><InvitationCodes /></LazyPage> },
      { path: "social-accounts", element: <LazyPage><SocialAccounts /></LazyPage> },

      // Project Center
      { path: "projects", element: <LazyPage><Projects /></LazyPage> },
      { path: "projects/:id", element: <LazyPage><ProjectDetail /></LazyPage> },
      { path: "conversations", element: <LazyPage><Conversations /></LazyPage> },
      { path: "messages", element: <LazyPage><Messages /></LazyPage> },
      { path: "requirements", element: <LazyPage><Requirements /></LazyPage> },
      { path: "files", element: <LazyPage><Files /></LazyPage> },
      { path: "design-sessions", element: <LazyPage><DesignSessions /></LazyPage> },
      { path: "tickets", element: <LazyPage><Tickets /></LazyPage> },
      { path: "notifications", element: <LazyPage><Notifications /></LazyPage> },

      // Agent Center
      { path: "agents", element: <LazyPage><Agents /></LazyPage> },
      { path: "team-members", element: <LazyPage><TeamMembers /></LazyPage> },
      { path: "tasks", element: <LazyPage><Tasks /></LazyPage> },
      { path: "agent-selections", element: <LazyPage><AgentSelections /></LazyPage> },

      // Execution Engine
      { path: "executions", element: <LazyPage><Executions /></LazyPage> },
      { path: "executions/:id", element: <LazyPage><ExecutionDetail /></LazyPage> },
      { path: "execution-artifacts", element: <LazyPage><ExecutionArtifacts /></LazyPage> },
      { path: "execution-logs", element: <LazyPage><ExecutionLogs /></LazyPage> },
      { path: "execution-progress", element: <LazyPage><ExecutionProgressList /></LazyPage> },
      { path: "preview-sessions", element: <LazyPage><PreviewSessions /></LazyPage> },

      // Finance
      { path: "wallets", element: <LazyPage><Wallets /></LazyPage> },
      { path: "payment-orders", element: <LazyPage><PaymentOrders /></LazyPage> },
      { path: "usage-records", element: <LazyPage><UsageRecords /></LazyPage> },

      // LLM Config
      { path: "llm-profiles", element: <LazyPage><LLMProfiles /></LazyPage> },
      { path: "llm-configs", element: <LazyPage><LLMConfigs /></LazyPage> },

      // Observability
      { path: "execution-records", element: <LazyPage><ExecutionRecords /></LazyPage> },
      { path: "timeline-events", element: <LazyPage><TimelineEvents /></LazyPage> },

      // AI Assistant
      { path: "user-assistants", element: <LazyPage><UserAssistants /></LazyPage> },
      { path: "assistant-memories", element: <LazyPage><AssistantMemories /></LazyPage> },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
