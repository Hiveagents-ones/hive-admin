import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Descriptions, Tag, Tabs, Spin, Breadcrumb } from "antd";
import type { ColumnsType } from "antd/es/table";
import dayjs from "dayjs";
import RelatedTable from "../components/RelatedTable";
import {
  getExecution,
  getExecutionLogs,
  getExecutionArtifacts,
  getAgentSelections,
  type AdminExecution,
  type AdminExecutionLog,
  type AdminExecutionArtifact,
  type AdminAgentSelection,
} from "../utils/api";

const statusColors: Record<string, string> = {
  pending: "default",
  running: "processing",
  completed: "success",
  failed: "error",
  cancelled: "warning",
};

const acceptanceColors: Record<string, string> = {
  pending: "default",
  accepted: "success",
  rejected: "error",
};

const levelColors: Record<string, string> = {
  debug: "default",
  info: "blue",
  warning: "orange",
  error: "red",
};

const artifactTypeColors: Record<string, string> = {
  code: "blue",
  config: "orange",
  document: "green",
  test: "purple",
  style: "magenta",
  asset: "cyan",
};

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function ExecutionDetail() {
  const { id } = useParams<{ id: string }>();
  const [execution, setExecution] = useState<AdminExecution | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getExecution(id)
      .then(({ data }) => setExecution(data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return <div style={{ textAlign: "center", paddingTop: 80 }}><Spin /></div>;
  }

  if (!execution) {
    return <div style={{ color: "#999" }}>加载失败</div>;
  }

  const passRate = execution.total_requirements > 0
    ? `${execution.passed_requirements}/${execution.total_requirements} (${Math.round((execution.passed_requirements / execution.total_requirements) * 100)}%)`
    : "-";

  const logColumns: ColumnsType<AdminExecutionLog> = [
    {
      title: "级别",
      dataIndex: "level",
      width: 80,
      render: (v: string) => <Tag color={levelColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "消息", dataIndex: "message_preview", ellipsis: true },
    {
      title: "Agent",
      dataIndex: "agent_name",
      width: 130,
      render: (v: string | null) => v ?? "-",
    },
    { title: "来源", dataIndex: "source", width: 110, ellipsis: true },
    {
      title: "时间",
      dataIndex: "timestamp",
      width: 140,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  const artifactColumns: ColumnsType<AdminExecutionArtifact> = [
    { title: "文件路径", dataIndex: "file_path", ellipsis: true },
    { title: "文件名", dataIndex: "file_name", width: 150, ellipsis: true },
    {
      title: "类型",
      dataIndex: "artifact_type",
      width: 90,
      render: (v: string) => <Tag color={artifactTypeColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "语言", dataIndex: "language", width: 90 },
    {
      title: "大小",
      dataIndex: "size_bytes",
      width: 90,
      render: (v: number) => formatSize(v),
    },
    {
      title: "Agent",
      dataIndex: "agent_name",
      width: 130,
      render: (v: string | null) => v ?? "-",
    },
  ];

  const selectionColumns: ColumnsType<AdminAgentSelection> = [
    { title: "Agent", dataIndex: "agent_name", ellipsis: true },
    {
      title: "综合得分",
      dataIndex: "total_score",
      width: 90,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: "S_base",
      dataIndex: "s_base_score",
      width: 80,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: "需求匹配",
      dataIndex: "requirement_fit_score",
      width: 90,
      render: (v: number) => v.toFixed(2),
    },
    {
      title: "选中",
      dataIndex: "is_selected",
      width: 80,
      render: (v: boolean) => <Tag color={v ? "green" : "default"}>{v ? "Selected" : "Candidate"}</Tag>,
    },
    { title: "分配角色", dataIndex: "role_assigned", width: 110, ellipsis: true },
    { title: "顺序", dataIndex: "selection_order", width: 60 },
  ];

  return (
    <>
      <Breadcrumb
        style={{ marginBottom: 16 }}
        items={[
          { title: <Link to="/executions">执行轮次</Link> },
          { title: `Round #${execution.round_number}` },
        ]}
      />

      <h2 style={{ margin: 0, marginBottom: 16, fontSize: 18, fontWeight: 600, color: "#222" }}>
        Round #{execution.round_number}
      </h2>

      <Descriptions bordered size="small" column={{ xs: 1, sm: 2, lg: 3 }}>
        <Descriptions.Item label="轮次号">#{execution.round_number}</Descriptions.Item>
        <Descriptions.Item label="状态">
          <Tag color={statusColors[execution.status]}>{execution.status}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="阶段">
          <Tag>{execution.execution_phase}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="项目">
          {execution.project_id
            ? <Link to={`/projects/${execution.project_id}`}>{execution.project_name}</Link>
            : (execution.project_name ?? "-")}
        </Descriptions.Item>
        <Descriptions.Item label="Token 总数">{execution.total_tokens.toLocaleString()}</Descriptions.Item>
        <Descriptions.Item label="总花费">${parseFloat(execution.total_cost_usd).toFixed(4)}</Descriptions.Item>
        <Descriptions.Item label="需求通过率">{passRate}</Descriptions.Item>
        <Descriptions.Item label="验收状态">
          <Tag color={acceptanceColors[execution.user_acceptance]}>{execution.user_acceptance}</Tag>
        </Descriptions.Item>
        {execution.error_message && (
          <Descriptions.Item label="错误信息" span={3}>
            <span style={{ color: "#ff4d4f" }}>{execution.error_message}</span>
          </Descriptions.Item>
        )}
        <Descriptions.Item label="开始时间">
          {execution.started_at ? dayjs(execution.started_at).format("YYYY-MM-DD HH:mm:ss") : "-"}
        </Descriptions.Item>
        <Descriptions.Item label="完成时间">
          {execution.completed_at ? dayjs(execution.completed_at).format("YYYY-MM-DD HH:mm:ss") : "-"}
        </Descriptions.Item>
      </Descriptions>

      <Tabs
        style={{ marginTop: 24 }}
        items={[
          {
            key: "logs",
            label: "日志",
            children: (
              <RelatedTable<AdminExecutionLog>
                fetchFn={getExecutionLogs}
                filterKey="execution_round"
                filterValue={id!}
                columns={logColumns}
                searchPlaceholder="搜索日志内容"
              />
            ),
          },
          {
            key: "artifacts",
            label: "产物",
            children: (
              <RelatedTable<AdminExecutionArtifact>
                fetchFn={getExecutionArtifacts}
                filterKey="execution_round"
                filterValue={id!}
                columns={artifactColumns}
                searchPlaceholder="搜索文件名"
              />
            ),
          },
          {
            key: "selections",
            label: "选型",
            children: (
              <RelatedTable<AdminAgentSelection>
                fetchFn={getAgentSelections}
                filterKey="execution_round"
                filterValue={id!}
                columns={selectionColumns}
              />
            ),
          },
        ]}
      />
    </>
  );
}
