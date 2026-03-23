import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Table, Tag, Input, Select, Space } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getExecutionLogs, type AdminExecutionLog } from "../utils/api";

const levelColors: Record<string, string> = {
  debug: "default",
  info: "blue",
  warning: "orange",
  error: "red",
};

const levelOptions = [
  { label: "全部", value: "" },
  { label: "Debug", value: "debug" },
  { label: "Info", value: "info" },
  { label: "Warning", value: "warning" },
  { label: "Error", value: "error" },
];

export default function ExecutionLogs() {
  const [data, setData] = useState<AdminExecutionLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [levelFilter, setLevelFilter] = useState("");

  const fetchData = (p = page, s = search, level = levelFilter) => {
    setLoading(true);
    const params: Record<string, unknown> = { page: p, search: s };
    if (level) params.level = level;
    getExecutionLogs(params)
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

  const handleLevelChange = (value: string) => {
    setLevelFilter(value);
    setPage(1);
    fetchData(1, search, value);
  };

  const columns = [
    {
      title: "执行轮次",
      dataIndex: "execution_round_id",
      width: 110,
      render: (v: string) => <Link to={`/executions/${v}`}>{v.slice(0, 8)}...</Link>,
    },
    {
      title: "级别",
      dataIndex: "level",
      width: 90,
      render: (v: string) => (
        <Tag color={levelColors[v] ?? "default"}>{v}</Tag>
      ),
    },
    { title: "消息", dataIndex: "message_preview", ellipsis: true },
    {
      title: "Agent",
      dataIndex: "agent_name",
      width: 140,
      render: (v: string | null) => v ?? "-",
    },
    { title: "来源", dataIndex: "source", width: 120, ellipsis: true },
    {
      title: "时间",
      dataIndex: "timestamp",
      width: 150,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>执行日志</h2>
        <Space>
          <Select
            value={levelFilter}
            onChange={handleLevelChange}
            options={levelOptions}
            style={{ width: 120 }}
            placeholder="日志级别"
          />
          <Input.Search
            placeholder="搜索消息内容"
            allowClear
            onSearch={handleSearch}
            style={{ width: 260 }}
          />
        </Space>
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
