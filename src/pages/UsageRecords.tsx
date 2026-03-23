import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getUsageRecords, type AdminUsageRecord } from "../utils/api";

export default function UsageRecords() {
  const [data, setData] = useState<AdminUsageRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getUsageRecords({ page: p, search: s })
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
      render: (v: string | null, record: AdminUsageRecord) =>
        v && record.project_id
          ? <Link to={`/projects/${record.project_id}`}>{v}</Link>
          : "-",
    },
    { title: "Agent", dataIndex: "agent_name", width: 140 },
    { title: "模型", dataIndex: "model_name", width: 180 },
    { title: "输入 Tokens", dataIndex: "input_tokens", width: 110, render: (v: number) => v.toLocaleString() },
    { title: "输出 Tokens", dataIndex: "output_tokens", width: 110, render: (v: number) => v.toLocaleString() },
    { title: "总 Tokens", dataIndex: "total_tokens", width: 110, render: (v: number) => v.toLocaleString() },
    {
      title: "费用 (USD)",
      dataIndex: "cost_usd",
      width: 120,
      render: (v: string) => `$${parseFloat(v).toFixed(6)}`,
    },
    {
      title: "耗时",
      dataIndex: "duration_ms",
      width: 100,
      render: (v: number) => `${v.toLocaleString()} ms`,
    },
    {
      title: "时间",
      dataIndex: "timestamp",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>用量记录</h2>
        <Input.Search
          placeholder="搜索 Agent/模型名称"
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
