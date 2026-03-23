import { useEffect, useState } from "react";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getTimelineEvents, type AdminTimelineEvent } from "../utils/api";

const eventTypeColors: Record<string, string> = {
  agent_start: "blue",
  agent_end: "green",
  llm_call: "purple",
  tool_call: "orange",
  error: "red",
  message: "default",
};

export default function TimelineEvents() {
  const [data, setData] = useState<AdminTimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");

  const fetchData = (p = page, s = search) => {
    setLoading(true);
    getTimelineEvents({ page: p, search: s })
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
      title: "事件类型",
      dataIndex: "event_type",
      width: 140,
      render: (v: string) => <Tag color={eventTypeColors[v] ?? "default"}>{v}</Tag>,
    },
    { title: "Agent ID", dataIndex: "agentscope_agent_id", width: 180, ellipsis: true },
    { title: "节点 ID", dataIndex: "node_id", width: 140, ellipsis: true },
    { title: "消息预览", dataIndex: "message_preview", ellipsis: true },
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
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>时间线事件</h2>
        <Input.Search
          placeholder="搜索事件类型/消息"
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
