import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Descriptions, Tag, Tabs, Spin, Breadcrumb, Progress } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import RelatedTable from "../components/RelatedTable";
import {
  getProjectSummary,
  getRequirements,
  getTeamMembers,
  getTasks,
  getFiles,
  getConversations,
  getExecutions,
  getUsageRecords,
  type ProjectSummary,
  type AdminRequirement,
  type AdminTeamMember,
  type AdminTask,
  type AdminFile,
  type AdminConversation,
  type AdminExecution,
  type AdminUsageRecord,
} from "../utils/api";

const statusColors: Record<string, string> = {
  draft: "default",
  in_progress: "processing",
  completed: "success",
  cancelled: "error",
};

const statusLabels: Record<string, string> = {
  draft: "草稿",
  in_progress: "进行中",
  completed: "已完成",
  cancelled: "已取消",
};

const phaseLabels: Record<string, string> = {
  conversation: "需求对话",
  team_building: "团队组建",
  working: "工作中",
  delivery: "交付",
};

const artifactLabels: Record<string, string> = {
  web: "Web应用",
  document: "文档",
  code: "代码",
  design: "设计",
};

const execStatusColors: Record<string, string> = {
  pending: "default",
  running: "processing",
  completed: "success",
  failed: "error",
  cancelled: "warning",
};

const reqStatusColors: Record<string, string> = {
  active: "green",
  cancelled: "red",
};

const teamStatusColors: Record<string, string> = {
  Complete: "green",
  Working: "blue",
  Await: "default",
  Error: "red",
};

const taskStatusColors: Record<string, string> = {
  Complete: "green",
  Working: "blue",
  Await: "default",
  Error: "red",
};

const contentStatusColors: Record<string, string> = {
  pending: "default",
  processing: "processing",
  ready: "success",
  failed: "error",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ProjectDetail() {
  const { id } = useParams<{ id: string }>();
  const [summary, setSummary] = useState<ProjectSummary | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getProjectSummary(id)
      .then(({ data }) => setSummary(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div style={{ textAlign: "center", paddingTop: 80 }}><Spin /></div>;
  }

  if (!summary) {
    return <div style={{ color: "#999" }}>加载失败</div>;
  }

  const requirementColumns: ColumnsType<AdminRequirement> = [
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "内容",
      dataIndex: "content",
      ellipsis: true,
      render: (v: string) => v && v.length > 80 ? v.slice(0, 80) + "..." : (v || "-"),
    },
    {
      title: "类型",
      dataIndex: "type",
      width: 90,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (v: string) => <Tag color={reqStatusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  const teamColumns: ColumnsType<AdminTeamMember> = [
    { title: "Agent", dataIndex: "agent_name", width: 140 },
    { title: "编号", dataIndex: "agent_no", width: 110 },
    { title: "角色", dataIndex: "role", width: 100 },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (v: string) => <Tag color={teamStatusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "成本",
      dataIndex: "cost",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "进度",
      dataIndex: "progress",
      width: 140,
      render: (_: number, record: AdminTeamMember) => {
        const percent = record.progress_total > 0
          ? Math.round((record.progress / record.progress_total) * 100)
          : 0;
        return <Progress percent={percent} size="small" />;
      },
    },
  ];

  const taskColumns: ColumnsType<AdminTask> = [
    { title: "标题", dataIndex: "title", ellipsis: true },
    {
      title: "Agent",
      dataIndex: "agent_name",
      width: 130,
      render: (v: string | null) => v ?? "-",
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 80,
      render: (v: string) => <Tag color={taskStatusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "成本",
      dataIndex: "cost",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "进度",
      dataIndex: "progress",
      width: 140,
      render: (_: number, record: AdminTask) => {
        const percent = record.progress_total > 0
          ? Math.round((record.progress / record.progress_total) * 100)
          : 0;
        return <Progress percent={percent} size="small" />;
      },
    },
  ];

  const fileColumns: ColumnsType<AdminFile> = [
    { title: "文件名", dataIndex: "name", ellipsis: true },
    {
      title: "类型",
      dataIndex: "file_type",
      width: 90,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    {
      title: "大小",
      dataIndex: "size",
      width: 100,
      render: (v: number) => formatSize(v),
    },
    {
      title: "内容状态",
      dataIndex: "content_status",
      width: 90,
      render: (v: string) => <Tag color={contentStatusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  const conversationColumns: ColumnsType<AdminConversation> = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "标题", dataIndex: "title", ellipsis: true },
    {
      title: "来源",
      dataIndex: "source_type",
      width: 90,
      render: (v: string) => <Tag>{v}</Tag>,
    },
    { title: "消息数", dataIndex: "message_count", width: 80 },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  const executionColumns: ColumnsType<AdminExecution> = [
    {
      title: "轮次",
      dataIndex: "round_number",
      width: 60,
      render: (v: number, r: AdminExecution) => <Link to={`/executions/${r.id}`}>#{v}</Link>,
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={execStatusColors[v]}>{v}</Tag>,
    },
    {
      title: "需求",
      key: "requirements",
      width: 90,
      render: (_: unknown, r: AdminExecution) =>
        r.total_requirements > 0
          ? <span>{r.passed_requirements}/{r.total_requirements}</span>
          : "-",
    },
    {
      title: "成本",
      dataIndex: "total_cost_usd",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
    {
      title: "开始",
      dataIndex: "started_at",
      width: 130,
      render: (v: string | null) => v ? dayjs(v).format("MM-DD HH:mm:ss") : "-",
    },
  ];

  const usageColumns: ColumnsType<AdminUsageRecord> = [
    { title: "Agent", dataIndex: "agent_name", width: 140 },
    { title: "模型", dataIndex: "model_name", width: 180, ellipsis: true },
    { title: "总 Tokens", dataIndex: "total_tokens", width: 100, render: (v: number) => v.toLocaleString() },
    {
      title: "费用",
      dataIndex: "cost_usd",
      width: 100,
      render: (v: string) => `$${parseFloat(v).toFixed(6)}`,
    },
    {
      title: "时间",
      dataIndex: "timestamp",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/projects">项目列表</Link> },
          { title: summary.name },
        ]}
      />

      <h2 style={{ margin: 0, marginBottom: 16, fontSize: 18, fontWeight: 600, color: "#222" }}>
        {summary.name}
      </h2>

      <Descriptions bordered size="small" column={{ xs: 1, sm: 2, lg: 3 }}>
        <Descriptions.Item label="名称">{summary.name}</Descriptions.Item>
        <Descriptions.Item label="描述">{summary.description || "-"}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <Tag color={statusColors[summary.status]}>{statusLabels[summary.status] ?? summary.status}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="阶段">{phaseLabels[summary.phase] ?? summary.phase}</Descriptions.Item>
        <Descriptions.Item label="产物类型">
          {summary.artifact_type ? <Tag>{artifactLabels[summary.artifact_type] ?? summary.artifact_type}</Tag> : "-"}
        </Descriptions.Item>
        <Descriptions.Item label="租户">
          {summary.tenant_id
            ? <Link to={`/tenants/${summary.tenant_id}`}>{summary.tenant_name}</Link>
            : "-"}
        </Descriptions.Item>
        <Descriptions.Item label="进度">
          <Progress percent={summary.progress} size="small" style={{ width: 120 }} />
        </Descriptions.Item>
        <Descriptions.Item label="成员数">{summary.member_count}</Descriptions.Item>
        <Descriptions.Item label="总花费">${parseFloat(summary.total_cost).toFixed(4)}</Descriptions.Item>
        <Descriptions.Item label="需求数">{summary.requirement_count}</Descriptions.Item>
        <Descriptions.Item label="文件数">{summary.file_count}</Descriptions.Item>
        <Descriptions.Item label="创建时间">{dayjs(summary.created_at).format("YYYY-MM-DD HH:mm")}</Descriptions.Item>
      </Descriptions>

      <Tabs
        style={{ marginTop: 24 }}
        items={[
          {
            key: "requirements",
            label: "需求",
            children: (
              <RelatedTable<AdminRequirement>
                fetchFn={getRequirements}
                filterKey="conversation__project"
                filterValue={id!}
                columns={requirementColumns}
                searchPlaceholder="搜索需求内容"
              />
            ),
          },
          {
            key: "team",
            label: "团队",
            children: (
              <RelatedTable<AdminTeamMember>
                fetchFn={getTeamMembers}
                filterKey="project"
                filterValue={id!}
                columns={teamColumns}
              />
            ),
          },
          {
            key: "tasks",
            label: "任务",
            children: (
              <RelatedTable<AdminTask>
                fetchFn={getTasks}
                filterKey="project"
                filterValue={id!}
                columns={taskColumns}
                searchPlaceholder="搜索任务标题"
              />
            ),
          },
          {
            key: "files",
            label: "文件",
            children: (
              <RelatedTable<AdminFile>
                fetchFn={getFiles}
                filterKey="project"
                filterValue={id!}
                columns={fileColumns}
                searchPlaceholder="搜索文件名"
              />
            ),
          },
          {
            key: "conversations",
            label: "对话",
            children: (
              <RelatedTable<AdminConversation>
                fetchFn={getConversations}
                filterKey="project"
                filterValue={id!}
                columns={conversationColumns}
              />
            ),
          },
          {
            key: "executions",
            label: "执行",
            children: (
              <RelatedTable<AdminExecution>
                fetchFn={getExecutions}
                filterKey="project"
                filterValue={id!}
                columns={executionColumns}
              />
            ),
          },
          {
            key: "usage",
            label: "用量",
            children: (
              <RelatedTable<AdminUsageRecord>
                fetchFn={getUsageRecords}
                filterKey="project"
                filterValue={id!}
                columns={usageColumns}
              />
            ),
          },
        ]}
      />
    </>
  );
}
