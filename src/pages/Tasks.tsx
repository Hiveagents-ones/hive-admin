import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input, Progress } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getTasks, type AdminTask } from "../utils/api";

const statusColors: Record<string, string> = {
  Complete: "green",
  Working: "blue",
  Await: "default",
  Error: "red",
};

export default function Tasks() {
  const [data, setData] = useState<AdminTask[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getTasks({ page: p, search: s })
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
      title: "项目",
      dataIndex: "project_name",
      ellipsis: true,
      render: (v: string, record: AdminTask) =>
        record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : v,
    },
    {
      title: "Agent",
      dataIndex: "agent_name",
      width: 130,
      render: (v: string | null) => v ?? "-",
    },
    { title: "标题", dataIndex: "title", ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "Agent 类型",
      dataIndex: "agent_type",
      width: 110,
      render: (v: string) => <Tag>{v}</Tag>,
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
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>任务管理</h2>
        <Input.Search
          placeholder="搜索标题"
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
