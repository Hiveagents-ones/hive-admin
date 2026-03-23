import { useEffect, useState } from "react";
import { Table, Tag, Input } from "antd";
import type { TablePaginationConfig } from "antd";
import dayjs from "dayjs";
import { getMessages, type AdminMessage } from "../utils/api";

const typeColors: Record<string, string> = {
  user: "blue",
  assistant: "green",
};

export default function Messages() {
  const [data, setData] = useState<AdminMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [conversationFilter, setConversationFilter] = useState("");

  const fetchData = (p = page, convId = conversationFilter) => {
    setLoading(true);
    const params: Record<string, unknown> = { page: p };
    if (convId) {
      params.conversation = convId;
    }
    getMessages(params)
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

  const handleFilter = (value: string) => {
    setConversationFilter(value);
    setPage(1);
    fetchData(1, value);
  };

  const columns = [
    { title: "ID", dataIndex: "id", width: 60 },
    { title: "会话 ID", dataIndex: "conversation_id", width: 90 },
    {
      title: "类型",
      dataIndex: "type",
      width: 90,
      render: (v: string) => <Tag color={typeColors[v] ?? "default"}>{v}</Tag>,
    },
    {
      title: "内容预览",
      dataIndex: "content_preview",
      ellipsis: true,
    },
    {
      title: "Tool Use ID",
      dataIndex: "tool_use_id",
      width: 160,
      ellipsis: true,
      render: (v: string) => v || "-",
    },
    {
      title: "创建时间",
      dataIndex: "created_at",
      width: 160,
      render: (v: string) => dayjs(v).format("YYYY-MM-DD HH:mm"),
    },
  ];

  return (
    <>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 16 }}>
        <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600, color: "#222" }}>消息列表</h2>
        <Input.Search
          placeholder="按会话 ID 筛选"
          allowClear
          onSearch={handleFilter}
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
        scroll={{ x: 760 }}
      />
    </>
  );
}
