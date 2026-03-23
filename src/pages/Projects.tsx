import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input, Progress } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getProjects, type AdminProject } from "../utils/api";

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

export default function Projects() {
  const [data, setData] = useState<AdminProject[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getProjects({ page: p, search: s })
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
    { title: "ID", dataIndex: "id", width: 60 },
    {
      title: "项目名",
      dataIndex: "name",
      ellipsis: true,
      render: (v: string, record: AdminProject) => <Link to={`/projects/${record.id}`}>{v}</Link>,
    },
    {
      title: "租户",
      dataIndex: "tenant_name",
      width: 120,
      render: (v: string | null, record: AdminProject) =>
        v && record.tenant_id
          ? <Link to={`/tenants/${record.tenant_id}`}>{v}</Link>
          : (v ?? "-"),
    },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v]}>{statusLabels[v] ?? v}</Tag>,
    },
    {
      title: "阶段",
      dataIndex: "phase",
      width: 90,
      render: (v: string) => phaseLabels[v] ?? v,
    },
    {
      title: "产物",
      dataIndex: "artifact_type",
      width: 80,
      render: (v: string) => v ? <Tag>{artifactLabels[v] ?? v}</Tag> : "-",
    },
    {
      title: "进度",
      dataIndex: "progress",
      width: 120,
      render: (v: number) => <Progress percent={v} size="small" />,
    },
    { title: "成员", dataIndex: "member_count", width: 60 },
    {
      title: "成本",
      dataIndex: "total_cost",
      width: 80,
      render: (v: string) => `$${parseFloat(v).toFixed(2)}`,
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 110,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>项目列表</h2>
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
      />
    </>
  );
}
