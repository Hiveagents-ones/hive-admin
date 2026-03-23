import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getExecutionRecords, type AdminExecutionRecord } from "../utils/api";

const statusColors: Record<string, string> = {
  running: "blue",
  completed: "green",
  failed: "red",
};

export default function ExecutionRecords() {
  const [data, setData] = useState<AdminExecutionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getExecutionRecords({ page: p, search: s })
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
      title: "项目",
      dataIndex: "project_name",
      width: 160,
      render: (v: string | null, record: AdminExecutionRecord) =>
        v && record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : "-",
    },
    { title: "Agent", dataIndex: "agent_name", width: 140 },
    { title: "节点 ID", dataIndex: "node_id", width: 120, ellipsis: true },
    {
      title: "状态",
      dataIndex: "status",
      width: 90,
      render: (v: string) => <Tag color={statusColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "耗时",
      dataIndex: "duration_ms",
      width: 100,
      render: (v: number | null) => (v != null ? `${v.toLocaleString()} ms` : "-"),
    },
    { title: "LLM 调用", dataIndex: "llm_calls", width: 90, render: (v: number) => v.toLocaleString() },
    { title: "总 Tokens", dataIndex: "total_tokens", width: 110, render: (v: number) => v.toLocaleString() },
    {
      title: "费用 (USD)",
      dataIndex: "total_cost_usd",
      width: 120,
      render: (v: string) => `$${parseFloat(v).toFixed(6)}`,
    },
    {
      title: "开始时间",
      dataIndex: "start_time",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
    {
      title: "结束时间",
      dataIndex: "end_time",
      width: 160,
      render: (v: string | null) => (v ? dayjs(v).format("YYYY-MM-DD HH:mm") : "-"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>执行记录</h2>
        <Input.Search
          placeholder="搜索 Agent 名称"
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
