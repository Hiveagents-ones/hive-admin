import request from "./request";

// ============ 通用分页 ============

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface PageParams {
  page?: number;
  page_size?: number;
  search?: string;
  ordering?: string;
  [key: string]: unknown;
}

// ============ Auth ============

export interface LoginParams {
  username: string;
  password: string;
}

export interface TokenResponse {
  access: string;
  refresh: string;
}

export interface UserInfo {
  id: number;
  username: string;
  email: string;
  is_staff: boolean;
  is_active: boolean;
  must_change_password?: boolean;
}

export function login(data: LoginParams) {
  return request.post<TokenResponse>("/v1/auth/token/", data);
}

export function getAdminMe() {
  return request.get<UserInfo>("/admin/me/");
}

// ============ Dashboard ============

export interface DashboardStats {
  total_users: number;
  total_tenants: number;
  total_projects: number;
  total_agents: number;
  total_executions: number;
  new_users_today: number;
  new_projects_today: number;
  executions_today: number;
  running_executions: number;
  failed_executions: number;
  active_projects: number;
  total_cost_usd: string;
  cost_today_usd: string;
}

export function getDashboardStats() {
  return request.get<DashboardStats>("/admin/dashboard/");
}

// ============ Users ============

export interface AdminUser {
  id: number;
  username: string;
  email: string;
  first_name: string;
  last_name: string;
  is_active: boolean;
  is_staff: boolean;
  date_joined: string;
  last_login: string | null;
  tenant_id: string | null;
  tenant_name: string | null;
  tenant_role: string | null;
}

export interface CreateUserParams {
  username: string;
  email?: string;
  is_staff?: boolean;
  is_active?: boolean;
}

export interface CreateUserResponse extends AdminUser {
  generated_password: string | null;
}

export interface ChangePasswordParams {
  old_password: string;
  new_password: string;
}

export function getUsers(params?: PageParams) {
  return request.get<PaginatedResponse<AdminUser>>("/admin/users/", { params });
}

export function createUser(data: CreateUserParams) {
  return request.post<CreateUserResponse>("/admin/users/", data);
}

export function updateUser(id: number, data: Partial<AdminUser>) {
  return request.patch<AdminUser>(`/admin/users/${id}/`, data);
}

export function deleteUser(id: number) {
  return request.delete(`/admin/users/${id}/`);
}

export function changePassword(data: ChangePasswordParams) {
  return request.post<{ detail: string }>("/admin/change-password/", data);
}

// ============ Tenants ============

export interface AdminTenant {
  id: string;
  name: string;
  slug: string;
  tier: string;
  is_active: boolean;
  max_tokens_per_month: number;
  max_projects: number;
  max_agents_per_project: number;
  wallet_balance: string;
  overdraft_limit: string;
  user_count: number;
  project_count: number;
  created_at: string;
  updated_at: string;
}

export function getTenants(params?: PageParams) {
  return request.get<PaginatedResponse<AdminTenant>>("/admin/tenants/", { params });
}

export function updateTenant(id: string, data: Partial<AdminTenant>) {
  return request.patch<AdminTenant>(`/admin/tenants/${id}/`, data);
}

export function adjustTenantBalance(id: string, amount: string, description: string) {
  return request.post(`/admin/tenants/${id}/adjust_balance/`, { amount, description });
}

// ============ Invitation Codes ============

export interface AdminInvitationCode {
  id: string;
  code: string;
  max_uses: number;
  used_count: number;
  is_active: boolean;
  is_valid: boolean;
  created_at: string;
  expires_at: string | null;
}

export function getInvitationCodes(params?: PageParams) {
  return request.get<PaginatedResponse<AdminInvitationCode>>("/admin/invitation-codes/", { params });
}

export function createInvitationCode(data: Partial<AdminInvitationCode>) {
  return request.post<AdminInvitationCode>("/admin/invitation-codes/", data);
}

export function updateInvitationCode(id: string, data: Partial<AdminInvitationCode>) {
  return request.patch<AdminInvitationCode>(`/admin/invitation-codes/${id}/`, data);
}

export function deleteInvitationCode(id: string) {
  return request.delete(`/admin/invitation-codes/${id}/`);
}

// ============ Social Accounts ============

export interface AdminSocialAccount {
  id: string;
  username: string;
  provider: string;
  provider_uid: string;
  union_id: string | null;
  created_at: string;
  updated_at: string;
}

export function getSocialAccounts(params?: PageParams) {
  return request.get<PaginatedResponse<AdminSocialAccount>>("/admin/social-accounts/", { params });
}

// ============ Projects ============

export interface AdminProject {
  id: number;
  name: string;
  description: string;
  status: string;
  phase: string;
  artifact_type: string;
  member_count: number;
  progress: number;
  total_cost: string;
  credits_usage: number;
  latest_execution_round_id: string | null;
  tenant_name: string | null;
  tenant_id: string | null;
  created_at: string;
  updated_at: string;
}

export function getProjects(params?: PageParams) {
  return request.get<PaginatedResponse<AdminProject>>("/admin/projects/", { params });
}

// ============ Conversations ============

export interface AdminConversation {
  id: number;
  project_name: string | null;
  project_id: number | null;
  title: string;
  source_type: string;
  first_user_message: string;
  message_count: number;
  created_at: string;
  updated_at: string;
}

export function getConversations(params?: PageParams) {
  return request.get<PaginatedResponse<AdminConversation>>("/admin/conversations/", { params });
}

// ============ Messages ============

export interface AdminMessage {
  id: number;
  conversation_id: number;
  type: string;
  content_preview: string;
  tool_use_id: string;
  created_at: string;
}

export function getMessages(params?: PageParams) {
  return request.get<PaginatedResponse<AdminMessage>>("/admin/messages/", { params });
}

// ============ Requirements ============

export interface AdminRequirement {
  id: number;
  conversation_id: number | null;
  content: string;
  type: string;
  status: string;
  role: string;
  delivery_standards_count: number;
  created_at: string;
}

export function getRequirements(params?: PageParams) {
  return request.get<PaginatedResponse<AdminRequirement>>("/admin/requirements/", { params });
}

// ============ Files ============

export interface AdminFile {
  id: number;
  project_id: number | null;
  project_name: string | null;
  name: string;
  file_type: string;
  size: number;
  content_status: string;
  url: string;
  created_at: string;
}

export function getFiles(params?: PageParams) {
  return request.get<PaginatedResponse<AdminFile>>("/admin/files/", { params });
}

// ============ Design Sessions ============

export interface AdminDesignSession {
  id: string;
  project_id: number | null;
  project_name: string | null;
  status: string;
  version: number;
  is_streaming: boolean;
  created_at: string;
  updated_at: string;
}

export function getDesignSessions(params?: PageParams) {
  return request.get<PaginatedResponse<AdminDesignSession>>("/admin/design-sessions/", { params });
}

// ============ Notifications ============

export interface AdminNotification {
  id: string;
  recipient: number;
  recipient_username: string;
  tenant: string | null;
  notification_type: string;
  title: string;
  content: string;
  link: string;
  is_read: boolean;
  read_at: string | null;
  metadata: Record<string, unknown>;
  created_by: number | null;
  created_at: string;
}

export interface SendNotificationParams {
  notification_type: string;
  title: string;
  content?: string;
  link?: string;
  metadata?: Record<string, unknown>;
  user_ids?: number[];
  tenant_id?: string;
  broadcast?: boolean;
}

export function getNotifications(params?: PageParams) {
  return request.get<PaginatedResponse<AdminNotification>>("/admin/notifications/", { params });
}

export function sendNotification(data: SendNotificationParams) {
  return request.post("/admin/notifications/send/", data);
}

export function broadcastNotification(data: SendNotificationParams) {
  return request.post("/admin/notifications/broadcast/", data);
}

export function deleteNotification(id: string) {
  return request.delete(`/admin/notifications/${id}/`);
}

// ============ Tickets ============

export interface AdminTicket {
  id: string;
  username: string;
  description_preview: string;
  status: string;
  file_url: string;
  created_at: string;
}

export function getTickets(params?: PageParams) {
  return request.get<PaginatedResponse<AdminTicket>>("/admin/tickets/", { params });
}

// ============ Agents ============

export interface AdminAgent {
  id: number;
  name: string;
  agent_no: string;
  duty: string;
  source_type: string;
  avatar: string;
  cost_per_min: string;
  tags: string[];
  domains: string[];
  tenant_name: string;
  created_at: string;
  updated_at: string;
}

export function getAgents(params?: PageParams) {
  return request.get<PaginatedResponse<AdminAgent>>("/admin/agents/", { params });
}

// ============ Team Members ============

export interface AdminTeamMember {
  id: number;
  project_name: string;
  project_id: number;
  agent_name: string;
  agent_no: string;
  role: string;
  status: string;
  cost: string;
  progress: number;
  progress_total: number;
  joined_at: string;
}

export function getTeamMembers(params?: PageParams) {
  return request.get<PaginatedResponse<AdminTeamMember>>("/admin/team-members/", { params });
}

// ============ Tasks ============

export interface AdminTask {
  id: number;
  project_name: string;
  project_id: number;
  agent_name: string | null;
  title: string;
  status: string;
  agent_type: string;
  cost: string;
  progress: number;
  progress_total: number;
  created_at: string;
}

export function getTasks(params?: PageParams) {
  return request.get<PaginatedResponse<AdminTask>>("/admin/tasks/", { params });
}

// ============ Agent Selections ============

export interface AdminAgentSelection {
  id: string;
  execution_round_id: string;
  agent_name: string;
  s_base_score: number;
  requirement_fit_score: number;
  total_score: number;
  is_selected: boolean;
  is_cold_start: boolean;
  role_assigned: string;
  selection_order: number;
  created_at: string;
}

export function getAgentSelections(params?: PageParams) {
  return request.get<PaginatedResponse<AdminAgentSelection>>("/admin/agent-selections/", { params });
}

// ============ Executions ============

export interface AdminExecution {
  id: string;
  round_number: number;
  status: string;
  execution_phase: string;
  started_at: string | null;
  completed_at: string | null;
  total_tokens: number;
  total_cost_usd: string;
  total_llm_calls: number;
  current_inner_round: number;
  total_inner_rounds: number;
  total_requirements: number;
  passed_requirements: number;
  failed_requirements: number;
  user_acceptance: string;
  error_message: string;
  summary: string;
  project_name: string | null;
  project_id: number | null;
  tenant_id: string | null;
  tenant_name: string | null;
  created_at: string;
}

export function getExecutions(params?: PageParams) {
  return request.get<PaginatedResponse<AdminExecution>>("/admin/executions/", { params });
}

// ============ Execution Artifacts ============

export interface AdminExecutionArtifact {
  id: string;
  execution_round_id: string;
  artifact_type: string;
  file_path: string;
  file_name: string;
  language: string;
  size_bytes: number;
  agent_name: string | null;
  created_at: string;
}

export function getExecutionArtifacts(params?: PageParams) {
  return request.get<PaginatedResponse<AdminExecutionArtifact>>("/admin/execution-artifacts/", { params });
}

// ============ Execution Logs ============

export interface AdminExecutionLog {
  id: string;
  execution_round_id: string;
  level: string;
  message_preview: string;
  agent_name: string | null;
  source: string;
  timestamp: string;
}

export function getExecutionLogs(params?: PageParams) {
  return request.get<PaginatedResponse<AdminExecutionLog>>("/admin/execution-logs/", { params });
}

// ============ Execution Progress ============

export interface AdminExecutionProgress {
  execution_round_id: string;
  current_phase: string;
  current_agent: string;
  current_task: string;
  progress_percent: number;
  completed_tasks: number;
  total_tasks: number;
  completed_requirements: number;
  total_requirements: number;
  updated_at: string;
}

export function getExecutionProgress(params?: PageParams) {
  return request.get<PaginatedResponse<AdminExecutionProgress>>("/admin/execution-progress/", { params });
}

// ============ Preview Sessions ============

export interface AdminPreviewSession {
  id: string;
  execution_round_id: string;
  status: string;
  preview_type: string;
  container_ip: string | null;
  exposed_port: number;
  preview_hash: string;
  preview_url: string;
  created_at: string;
  started_at: string | null;
  expires_at: string;
}

export function getPreviewSessions(params?: PageParams) {
  return request.get<PaginatedResponse<AdminPreviewSession>>("/admin/preview-sessions/", { params });
}

// ============ Wallets ============

export interface AdminWalletTx {
  id: string;
  transaction_type: string;
  amount: string;
  balance_after: string;
  description: string;
  source: string;
  execution_round_id: string | null;
  tenant_name: string | null;
  tenant_id: string | null;
  created_at: string;
}

export function getWalletTransactions(params?: PageParams) {
  return request.get<PaginatedResponse<AdminWalletTx>>("/admin/wallets/", { params });
}

// ============ Payment Orders ============

export interface AdminPaymentOrder {
  id: string;
  order_no: string;
  tenant_id: string | null;
  tenant_name: string | null;
  username: string;
  amount_cny: string;
  amount_usd: string;
  exchange_rate: string;
  payment_method: string;
  status: string;
  trade_no: string;
  created_at: string;
  paid_at: string | null;
}

export function getPaymentOrders(params?: PageParams) {
  return request.get<PaginatedResponse<AdminPaymentOrder>>("/admin/payment-orders/", { params });
}

// ============ Usage Records ============

export interface AdminUsageRecord {
  id: string;
  project_name: string | null;
  project_id: number | null;
  agent_name: string;
  model_name: string;
  input_tokens: number;
  output_tokens: number;
  total_tokens: number;
  cost_usd: string;
  duration_ms: number;
  timestamp: string;
}

export function getUsageRecords(params?: PageParams) {
  return request.get<PaginatedResponse<AdminUsageRecord>>("/admin/usage-records/", { params });
}

// ============ Execution Records ============

export interface AdminExecutionRecord {
  id: string;
  project_id: number | null;
  project_name: string | null;
  agent_name: string;
  node_id: string;
  status: string;
  duration_ms: number | null;
  llm_calls: number;
  total_tokens: number;
  total_cost_usd: string;
  start_time: string;
  end_time: string | null;
}

export function getExecutionRecords(params?: PageParams) {
  return request.get<PaginatedResponse<AdminExecutionRecord>>("/admin/execution-records/", { params });
}

// ============ Timeline Events ============

export interface AdminTimelineEvent {
  id: string;
  event_type: string;
  agentscope_agent_id: string;
  node_id: string;
  message_preview: string;
  timestamp: string;
}

export function getTimelineEvents(params?: PageParams) {
  return request.get<PaginatedResponse<AdminTimelineEvent>>("/admin/timeline-events/", { params });
}

// ============ User Assistants ============

export interface AdminUserAssistant {
  id: string;
  username: string;
  name: string;
  knowledge_initialized: boolean;
  created_at: string;
  updated_at: string;
}

export function getUserAssistants(params?: PageParams) {
  return request.get<PaginatedResponse<AdminUserAssistant>>("/admin/user-assistants/", { params });
}

// ============ Assistant Memories ============

export interface AdminAssistantMemory {
  id: number;
  user_assistant_id: string;
  session_id: string;
  entry_type: string;
  role: string;
  content_preview: string;
  created_at: string;
}

export function getAssistantMemories(params?: PageParams) {
  return request.get<PaginatedResponse<AdminAssistantMemory>>("/admin/assistant-memories/", { params });
}

// ============ Single Record Getters ============

export function getTenant(id: string) {
  return request.get<AdminTenant>(`/admin/tenants/${id}/`);
}

export function getProject(id: number | string) {
  return request.get<AdminProject>(`/admin/projects/${id}/`);
}

export function getExecution(id: string) {
  return request.get<AdminExecution>(`/admin/executions/${id}/`);
}

// ============ Tenant Aggregation ============

export interface TenantSummary {
  id: string;
  name: string;
  slug: string;
  tier: string;
  is_active: boolean;
  wallet_balance: string;
  overdraft_limit: string;
  max_tokens_per_month: number;
  max_projects: number;
  user_count: number;
  project_count: number;
  execution_count: number;
  total_cost_usd: string;
  created_at: string;
}

export function getTenantSummary(id: string) {
  return request.get<TenantSummary>(`/admin/tenants/${id}/summary/`);
}

export interface CostBreakdownItem {
  project_name: string;
  total_cost: string;
  execution_count: number;
}

export interface ModelCostItem {
  model_name: string;
  total_tokens: number;
  total_cost: string;
}

export interface TenantCostBreakdown {
  by_project: CostBreakdownItem[];
  by_model: ModelCostItem[];
}

export function getTenantCostBreakdown(id: string) {
  return request.get<TenantCostBreakdown>(`/admin/tenants/${id}/cost_breakdown/`);
}

// ============ Project Aggregation ============

export interface ProjectSummary {
  id: number;
  name: string;
  description: string;
  status: string;
  phase: string;
  artifact_type: string;
  tenant_id: string | null;
  tenant_name: string | null;
  member_count: number;
  progress: number;
  total_cost: string;
  requirement_count: number;
  file_count: number;
  execution_count: number;
  conversation_count: number;
  team_member_count: number;
  created_at: string;
  updated_at: string;
}

export function getProjectSummary(id: number | string) {
  return request.get<ProjectSummary>(`/admin/projects/${id}/summary/`);
}

// ============ Dashboard Enhanced ============

export interface DashboardAlert {
  type: "error" | "warning" | "info";
  message: string;
  link?: string;
  count?: number;
}

export interface TrendItem {
  date: string;
  count?: number;
  cost?: string;
}

export interface TopTenant {
  id: string;
  name: string;
  total_cost: string;
  project_count: number;
}

export interface RecentExecution {
  id: string;
  project_name: string;
  status: string;
  started_at: string | null;
  total_cost_usd: string;
}

export interface EnhancedDashboardStats extends DashboardStats {
  alerts: DashboardAlert[];
  trends: {
    daily_executions: TrendItem[];
    daily_cost: TrendItem[];
  };
  top_tenants: TopTenant[];
  recent_executions: RecentExecution[];
}

// ============ LLM Config ============

export interface AdminLLMConfig {
  id: number;
  purpose: string;
  profile: number | null;
  profile_name: string | null;
  provider: string;
  base_url: string;
  model_id: string;
  api_key_set: boolean;
  auth_token_set: boolean;
  extra: Record<string, unknown>;
  is_active: boolean;
  description: string;
  created_at: string;
  updated_at: string;
}

export interface AdminLLMConfigWrite {
  purpose?: string;
  profile?: number | null;
  provider?: string;
  base_url?: string;
  model_id?: string;
  api_key?: string;
  auth_token?: string;
  extra?: Record<string, unknown>;
  is_active?: boolean;
  description?: string;
}

export interface LLMTestResult {
  ok: boolean;
  status: number | null;
  detail: string;
}

export function getLLMConfigs(params?: PageParams) {
  return request.get<PaginatedResponse<AdminLLMConfig>>("/admin/llm-configs/", { params });
}

export function createLLMConfig(data: AdminLLMConfigWrite) {
  return request.post<AdminLLMConfig>("/admin/llm-configs/", data);
}

export function updateLLMConfig(id: number, data: Partial<AdminLLMConfigWrite>) {
  return request.patch<AdminLLMConfig>(`/admin/llm-configs/${id}/`, data);
}

export function deleteLLMConfig(id: number) {
  return request.delete(`/admin/llm-configs/${id}/`);
}

export function testLLMConfig(id: number) {
  return request.post<LLMTestResult>(`/admin/llm-configs/${id}/test/`);
}

// ============ LLM Profile ============

export interface AdminLLMProfile {
  id: number;
  name: string;
  provider: string;
  base_url: string;
  default_model_id: string;
  api_key_set: boolean;
  auth_token_set: boolean;
  extra: Record<string, unknown>;
  description: string;
  config_count: number;
  created_at: string;
  updated_at: string;
}

export interface AdminLLMProfileWrite {
  name: string;
  provider: string;
  base_url: string;
  default_model_id?: string;
  api_key?: string;
  auth_token?: string;
  extra?: Record<string, unknown>;
  description?: string;
}

export function getLLMProfiles(params?: PageParams) {
  return request.get<PaginatedResponse<AdminLLMProfile>>("/admin/llm-profiles/", { params });
}

export function createLLMProfile(data: AdminLLMProfileWrite) {
  return request.post<AdminLLMProfile>("/admin/llm-profiles/", data);
}

export function updateLLMProfile(id: number, data: Partial<AdminLLMProfileWrite>) {
  return request.patch<AdminLLMProfile>(`/admin/llm-profiles/${id}/`, data);
}

export function deleteLLMProfile(id: number) {
  return request.delete(`/admin/llm-profiles/${id}/`);
}

export function testLLMProfile(id: number) {
  return request.post<LLMTestResult>(`/admin/llm-profiles/${id}/test/`);
}
