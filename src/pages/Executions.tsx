import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input, Tooltip } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getExecutions, type AdminExecution } from "../utils/api";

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

export default function Executions() {
  const [data, setData] = useState<AdminExecution[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getExecutions({ page: p, search: s })
      .then(({ data: res }) => {
        setData(res.results);
        setTotal(res.count);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData(1);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const handleTableChange = (pagination: TablePaginationConfig) => {
    const p = pagination.current ?? 1;
    setPage(p);
    fetchData(p);
  };

  const handleSearch = (value: string) => {
    setSearch(value);
    setPage(1);
    fetchData(1, value);
  };

  const columns = [
    {
      title: "轮次",
      dataIndex: "round_number",
      width: 60,
      render: (v: number, record: AdminExecution) => <Link to={`/executions/${record.id}`}>#{v}</Link>,
    },
    {
      title: "项目",
      dataIndex: "project_name",
      ellipsis: true,
      render: (v: string | null, record: AdminExecution) =>
        v && record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : (v ?? "-"),
    },
    {
      title: "租户",
      dataIndex: "tenant_name",
      width: 120,
      render: (v: string | null, record: AdminExecution) =>
        v && record.tenant_id
          ? <Link to={`/tenants/${record.tenant_id}`}>{v}</Link>
          : "-",
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v]}>{v}</Tag>,
    },
    {
      title: "阶段",
      dataIndex: "execution_phase",
      width: 110,
      render: (v: string) => <Tag>{v}</Tag>,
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
      title: "验收",
      dataIndex: "user_acceptance",
      width: 80,
      render: (v: string) => <Tag color={acceptanceColors[v]}>{v}</Tag>,
    },
    {
      title: "Tokens",
      dataIndex: "total_tokens",
      width: 90,
      render: (v: number) => v.toLocaleString(),
    },
    {
      title: "成本",
      dataIndex: "total_cost_usd",
      width: 90,
      render: (v: string) => `$${parseFloat(v).toFixed(4)}`,
    },
    {
      title: "错误",
      dataIndex: "error_message",
      width: 60,
      render: (v: string) => v ? <Tooltip title={v}><Tag color="error">!</Tag></Tooltip> : "-",
    },
    {
      title: "开始",
      dataIndex: "started_at",
      width: 130,
      render: (v: string | null) => v ? dayjs(v).format("MM-DD HH:mm:ss") : "-",
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>执行轮次</h2>
        <Input.Search
          placeholder="搜索项目名称"
          allowClear
          onSearch={handleSearch}
          style={{ width: 260 }}
        />
      </div>
      <Table
        rowKey="id"
        columns={columns}
        dataSource={data}
        loading={loading}
        pagination={{ current: page, total, pageSize: 20, showSizeChanger: false, showTotal: (t) => `共 ${t} 条` }}
        onChange={handleTableChange}
        size="small"
        scroll={{ x: 1100 }}
      />
    </>
  );
}
